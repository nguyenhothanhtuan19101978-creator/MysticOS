import { hkdfSync, randomBytes } from "node:crypto";
import { CloseResources } from "../auth-contracts/CloseResources.js";
import { shutdownHttpServer } from "../auth-contracts/shutdownHttpServer.js";
import { chmodSync, existsSync, mkdirSync } from "node:fs";
import { dirname, isAbsolute, resolve } from "node:path";
import { createZaloAuthenticationHttpHandler } from "./ZaloAuthenticationHttpHandler.js";
import { SqliteZaloAuthenticationStore } from "./ZaloAuthenticationStore.js";
import {
  parseZaloAllowedOrigins,
  parseZaloAppId,
  parseZaloAuthPort,
  parseZaloRedirectUri,
  parseZaloTrustedProxyAddresses,
  parseFounderStepUpIssuerUrl,
  requireZaloAppSecretKey,
  ZALO_AUTH_BIND_HOST,
} from "./ZaloAuthenticationHostPolicy.js";
import { ZaloOAuthService } from "./ZaloOAuthService.js";
import { restrictWindowsSqliteAcl } from "./SqliteStoragePermissions.js";
import { FounderStepUpProofAdapter } from "./FounderStepUpProofAdapter.js";
import {
  FOUNDER_AUTH_LOGOUT_PATH,
  FOUNDER_AUTH_ZALO_LOGIN_PATH,
} from "../founder-auth-server/FounderAuthenticationHttpHandler.js";
import { SqliteFounderIdentityReadOnlyResolver } from "../founder-auth-server/SqliteFounderIdentityReadOnlyResolver.js";
import type { FounderStepUpIdentityResolver } from "../auth-contracts/FounderStepUpProof.js";
import {
  FOUNDER_STEP_UP_SERVICE_PATH,
  FOUNDER_STEP_UP_SERVICE_TIMESTAMP_HEADER,
  FOUNDER_STEP_UP_SERVICE_NONCE_HEADER,
  FOUNDER_STEP_UP_SERVICE_SIGNATURE_HEADER,
  signFounderStepUpServiceRequest,
} from "../auth-contracts/FounderStepUpServiceRequest.js";

const appId = parseZaloAppId(process.env.MYSTICOS_ZALO_APP_ID);
const appSecretKey = requireZaloAppSecretKey(
  process.env.MYSTICOS_ZALO_APP_SECRET_KEY,
);
const redirectUri = parseZaloRedirectUri(
  process.env.MYSTICOS_ZALO_REDIRECT_URI,
);
const allowedOrigins = parseZaloAllowedOrigins(
  process.env.MYSTICOS_ZALO_AUTH_ALLOWED_ORIGINS,
);
const trustedProxyAddresses = parseZaloTrustedProxyAddresses(
  process.env.MYSTICOS_ZALO_AUTH_TRUSTED_PROXY_ADDRESSES,
);
const port = parseZaloAuthPort(process.env.MYSTICOS_ZALO_AUTH_PORT);

if (
  !trustedProxyAddresses.has("127.0.0.1") &&
  !trustedProxyAddresses.has("::1")
) {
  throw new Error("The local reverse proxy address must be explicitly trusted");
}
const callbackOrigin = new URL(redirectUri).origin;
if (!allowedOrigins.has(callbackOrigin)) {
  throw new Error(
    "MYSTICOS_ZALO_AUTH_ALLOWED_ORIGINS must include the callback origin",
  );
}

const databasePath =
  process.env.MYSTICOS_ZALO_AUTH_DB_PATH?.trim() ||
  resolve(process.cwd(), "data", "zalo-auth", "auth.sqlite");
if (databasePath === ":memory:")
  throw new Error("Zalo auth database must be persistent");
const databaseDirectory = dirname(databasePath);
mkdirSync(databaseDirectory, { recursive: true, mode: 0o700 });
// SQLite may create WAL/SHM sidecars beside the database. Restrict the
// directory as well as the main database so those files cannot be exposed
// through permissive parent-directory access.
chmodSync(databaseDirectory, 0o700);
restrictWindowsSqliteAcl(databaseDirectory, "directory");
const storageKey = Buffer.from(
  hkdfSync(
    "sha256",
    appSecretKey,
    "MysticOS Zalo Auth Store v1",
    "PKCE verifier encryption",
    32,
  ),
);
const store = new SqliteZaloAuthenticationStore(databasePath, storageKey);
const resources = new CloseResources();
resources.add(() => store.close());
process.once("exit", () => {
  try {
    resources.close();
  } catch {
    // Shutdown reports close failures; exit cleanup is best-effort.
  }
});
let identities: (FounderStepUpIdentityResolver & { close(): void }) | undefined;
let stepUp:
  | {
      adapter: FounderStepUpProofAdapter;
      requestProof: (
        secret: string,
        zaloSessionDigest: string,
      ) => Promise<string | null>;
      requestFounderSession: (
        zaloUserId: string,
        founderIdentityId: string,
      ) => Promise<string | null>;
      revokeFounderSession: (sessionToken: string) => Promise<void>;
    }
  | undefined;

const hasStepUpConfig = Boolean(
  process.env.MYSTICOS_FOUNDER_STEP_UP_SIGNING_KEY ||
  process.env.MYSTICOS_FOUNDER_STEP_UP_SERVICE_KEY ||
  process.env.MYSTICOS_FOUNDER_STEP_UP_ISSUER_URL,
);
if (hasStepUpConfig) {
  const identityRegistryPath =
    process.env.MYSTICOS_FOUNDER_IDENTITY_REGISTRY_DB_PATH;
  if (
    typeof identityRegistryPath !== "string" ||
    !isAbsolute(identityRegistryPath)
  ) {
    throw new Error(
      "MYSTICOS_FOUNDER_IDENTITY_REGISTRY_DB_PATH must be an absolute path to the provisioned Founder identity registry",
    );
  }
  identities = new SqliteFounderIdentityReadOnlyResolver(identityRegistryPath);
  resources.add(() => identities?.close());

  function requireStepUpKey(name: string): Buffer {
    const encoded = process.env[name];
    if (!encoded || !/^[A-Za-z0-9_-]+$/.test(encoded)) {
      throw new Error(
        `${name} must be configured as base64url-encoded key material`,
      );
    }
    const key = Buffer.from(encoded, "base64url");
    if (key.byteLength < 32 || key.toString("base64url") !== encoded) {
      throw new Error(
        `${name} must decode to at least 32 bytes of canonical base64url key material`,
      );
    }
    return key;
  }

  const stepUpSigningKey = requireStepUpKey(
    "MYSTICOS_FOUNDER_STEP_UP_SIGNING_KEY",
  );
  const stepUpServiceKey = requireStepUpKey(
    "MYSTICOS_FOUNDER_STEP_UP_SERVICE_KEY",
  );
  if (stepUpSigningKey.equals(stepUpServiceKey)) {
    throw new Error(
      "Founder step-up signing and service keys must be different secrets",
    );
  }
  const stepUpIssuerUrl = parseFounderStepUpIssuerUrl(
    process.env.MYSTICOS_FOUNDER_STEP_UP_ISSUER_URL,
  );
  const stepUpAdapter = new FounderStepUpProofAdapter({
    signingKey: stepUpSigningKey,
    nonces: store,
    identities,
  });

  async function readBoundedResponse(
    response: Response,
    maxBytes: number,
  ): Promise<string | null> {
    const reader = response.body?.getReader();
    if (!reader) return null;
    const chunks: Buffer[] = [];
    let size = 0;
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      size += part.value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return null;
      }
      chunks.push(Buffer.from(part.value));
    }
    return Buffer.concat(chunks).toString("utf8");
  }

  async function requestFounderStepUp(
    secret: string,
    zaloSessionDigest: string,
  ): Promise<string | null> {
    const requestBody = JSON.stringify({ secret, zaloSessionDigest });
    const timestamp = Date.now();
    const nonce = randomBytes(32).toString("hex");
    const signature = signFounderStepUpServiceRequest(
      stepUpServiceKey,
      "POST",
      FOUNDER_STEP_UP_SERVICE_PATH,
      timestamp,
      nonce,
      requestBody,
    );
    const response = await fetch(stepUpIssuerUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        [FOUNDER_STEP_UP_SERVICE_TIMESTAMP_HEADER]: String(timestamp),
        [FOUNDER_STEP_UP_SERVICE_NONCE_HEADER]: nonce,
        [FOUNDER_STEP_UP_SERVICE_SIGNATURE_HEADER]: signature,
      },
      body: requestBody,
      signal: AbortSignal.timeout(5_000),
      redirect: "error",
    });
    if (
      !response.ok ||
      (response.headers.get("content-type") ?? "").split(";")[0] !==
        "application/json"
    ) {
      return null;
    }
    const declaredLength = response.headers.get("content-length");
    if (
      declaredLength !== null &&
      (!/^[0-9]+$/.test(declaredLength) || Number(declaredLength) > 8192)
    )
      return null;
    const responseText = await readBoundedResponse(response, 8192);
    if (responseText === null) return null;
    try {
      const value: unknown = JSON.parse(responseText);
      if (
        typeof value !== "object" ||
        value === null ||
        Array.isArray(value) ||
        Object.keys(value).join("|") !== "proof" ||
        typeof (value as Record<string, unknown>).proof !== "string" ||
        (value as Record<string, string>).proof.length > 4096
      )
        return null;
      return (value as Record<string, string>).proof;
    } catch {
      return null;
    }
  }

  async function requestFounderSession(
    zaloUserId: string,
    founderIdentityId: string,
  ): Promise<string | null> {
    const requestBody = JSON.stringify({ founderIdentityId, zaloUserId });
    const timestamp = Date.now();
    const nonce = randomBytes(32).toString("hex");
    const signature = signFounderStepUpServiceRequest(
      stepUpServiceKey,
      "POST",
      FOUNDER_AUTH_ZALO_LOGIN_PATH,
      timestamp,
      nonce,
      requestBody,
    );
    const response = await fetch(
      new URL(FOUNDER_AUTH_ZALO_LOGIN_PATH, stepUpIssuerUrl),
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          [FOUNDER_STEP_UP_SERVICE_TIMESTAMP_HEADER]: String(timestamp),
          [FOUNDER_STEP_UP_SERVICE_NONCE_HEADER]: nonce,
          [FOUNDER_STEP_UP_SERVICE_SIGNATURE_HEADER]: signature,
        },
        body: requestBody,
        signal: AbortSignal.timeout(5_000),
        redirect: "error",
      },
    );
    if (
      !response.ok ||
      (response.headers.get("content-type") ?? "").split(";")[0] !==
        "application/json"
    )
      return null;
    const responseText = await readBoundedResponse(response, 8192);
    if (responseText === null) return null;
    try {
      const value: unknown = JSON.parse(responseText);
      if (
        typeof value !== "object" ||
        value === null ||
        Array.isArray(value) ||
        Object.keys(value).join("|") !== "sessionToken" ||
        typeof (value as Record<string, unknown>).sessionToken !== "string" ||
        !/^[a-f0-9]{64}$/.test((value as Record<string, string>).sessionToken)
      )
        return null;
      return (value as Record<string, string>).sessionToken;
    } catch {
      return null;
    }
  }

  async function revokeFounderSession(sessionToken: string): Promise<void> {
    if (!/^[a-f0-9]{64}$/.test(sessionToken)) return;
    const response = await fetch(
      new URL(FOUNDER_AUTH_LOGOUT_PATH, stepUpIssuerUrl),
      {
        method: "POST",
        headers: {
          Origin: callbackOrigin,
          "Sec-Fetch-Site": "same-origin",
          Cookie: `__Host-mysticos_founder_session=${sessionToken}`,
        },
        signal: AbortSignal.timeout(5_000),
        redirect: "error",
      },
    );
    if (
      !response.ok ||
      (response.headers.get("content-type") ?? "").split(";")[0] !==
        "application/json"
    ) {
      throw new Error("Founder session revocation was rejected");
    }
    const responseText = await readBoundedResponse(response, 8192);
    if (responseText === null) {
      throw new Error("Founder session revocation could not be verified");
    }
    let result: unknown;
    try {
      result = JSON.parse(responseText) as unknown;
    } catch {
      throw new Error(
        "Founder session revocation returned an invalid response",
      );
    }
    if (
      typeof result !== "object" ||
      result === null ||
      Array.isArray(result) ||
      Object.keys(result).sort().join("|") !== "authenticated|revoked" ||
      (result as Record<string, unknown>).authenticated !== false ||
      (result as Record<string, unknown>).revoked !== true
    ) {
      throw new Error("Founder session revocation was not confirmed");
    }
  }

  stepUp = {
    adapter: stepUpAdapter,
    requestProof: requestFounderStepUp,
    requestFounderSession,
    revokeFounderSession,
  };
}
chmodSync(databasePath, 0o600);
restrictWindowsSqliteAcl(databasePath, "file");
for (const suffix of ["-wal", "-shm"]) {
  const sidecarPath = databasePath + suffix;
  if (existsSync(sidecarPath)) restrictWindowsSqliteAcl(sidecarPath, "file");
}
const oauth = new ZaloOAuthService({ appId, appSecretKey, redirectUri });
const server = createZaloAuthenticationHttpHandler({
  oauth,
  allowedOrigins,
  trustedProxyAddresses,
  callbackOrigin,
  store,
  // Startup reaches this point only after local config, persistent SQLite schema,
  // OAuth client, and any all-or-nothing optional step-up components initialize.
  // This does not verify provider credentials remotely or activate Zalo governance.
  isReady: () => true,
  ...(stepUp ? { stepUp } : {}),
});

server.headersTimeout = 10_000;
server.requestTimeout = 15_000;
server.keepAliveTimeout = 5_000;
server.maxHeadersCount = 64;
server.maxConnections = 64;

server.listen(port, ZALO_AUTH_BIND_HOST, () => {
  console.info("MysticOS Zalo auth server listening", {
    host: ZALO_AUTH_BIND_HOST,
    port,
    callbackOrigin,
    allowedOriginCount: allowedOrigins.size,
  });
});

let shuttingDown = false;
function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  shutdownHttpServer(server, resources, (failure) => {
    if (failure === "resource-cleanup") {
      console.error("MysticOS Zalo auth resource cleanup failed");
    } else {
      console.error("MysticOS Zalo auth server shutdown failed");
    }
    process.exitCode = 1;
  });
}
process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
