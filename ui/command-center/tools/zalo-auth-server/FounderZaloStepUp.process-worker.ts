import { createHash, randomBytes } from "node:crypto";
import { CloseResources } from "../auth-contracts/CloseResources.js";
import { shutdownHttpServer } from "../auth-contracts/shutdownHttpServer.js";
import { createFounderAuthenticationHttpServer } from "../founder-auth-server/FounderAuthenticationHttpHandler.js";
import { FounderCredentialAuthenticator } from "../founder-auth-server/FounderCredentialAuthenticator.js";
import type { FounderCredentialRecord } from "../founder-auth-server/FileFounderCredentialStore.js";
import { FounderStepUpProofIssuer } from "../founder-auth-server/FounderStepUpProofIssuer.js";
import { FounderAuthenticationRateLimiter } from "../founder-auth-server/FounderAuthenticationRateLimiter.js";
import { hashFounderSecret } from "../founder-auth-server/FounderSecretVerifier.js";
import { SqliteFounderIdentityRegistry } from "../founder-auth-server/SqliteFounderIdentityRegistry.js";
import { SqliteFounderIdentityReadOnlyResolver } from "../founder-auth-server/SqliteFounderIdentityReadOnlyResolver.js";
import { SqliteFounderStepUpServiceNonceStore } from "../founder-auth-server/SqliteFounderStepUpServiceNonceStore.js";
import {
  FOUNDER_STEP_UP_SERVICE_PATH,
  FOUNDER_STEP_UP_SERVICE_TIMESTAMP_HEADER,
  FOUNDER_STEP_UP_SERVICE_NONCE_HEADER,
  FOUNDER_STEP_UP_SERVICE_SIGNATURE_HEADER,
  signFounderStepUpServiceRequest,
} from "../auth-contracts/FounderStepUpServiceRequest.js";
import { FounderStepUpProofAdapter } from "./FounderStepUpProofAdapter.js";
import { createZaloAuthenticationHttpHandler } from "./ZaloAuthenticationHttpHandler.js";
import { SqliteZaloAuthenticationStore } from "./ZaloAuthenticationStore.js";
import type { ZaloOAuthService, ZaloUserProfile } from "./ZaloOAuthService.js";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing test worker setting: ${name}`);
  return value;
}

const mode = process.argv[2];
const registryPath = required("MYSTICOS_TEST_REGISTRY_PATH");
const serviceNoncePath = required("MYSTICOS_TEST_SERVICE_NONCE_PATH");
const origin = required("MYSTICOS_TEST_ORIGIN");
const secret = required("MYSTICOS_TEST_FOUNDER_SECRET");
const founderId = required("MYSTICOS_TEST_FOUNDER_ID");
const serviceKey = Buffer.from(
  required("MYSTICOS_TEST_SERVICE_KEY"),
  "base64url",
);
const signingKey = Buffer.from(
  required("MYSTICOS_TEST_SIGNING_KEY"),
  "base64url",
);
let registry:
  | SqliteFounderIdentityRegistry
  | SqliteFounderIdentityReadOnlyResolver
  | undefined;

const profile: ZaloUserProfile = {
  id: "zalo-process-integration-user",
  name: "Process Integration User",
  pictureUrl: null,
  isSensitive: false,
};

let server:
  | ReturnType<typeof createFounderAuthenticationHttpServer>
  | ReturnType<typeof createZaloAuthenticationHttpHandler>
  | null = null;
const resources = new CloseResources();

async function startFounder(): Promise<void> {
  registry = new SqliteFounderIdentityRegistry(registryPath);
  resources.add(() => registry?.close());
  const verifier = await hashFounderSecret(secret);
  const credential: FounderCredentialRecord = {
    schemaVersion: 1,
    founderId,
    verifier,
    deviceFingerprint: "process-integration-test-device",
    createdAt: Date.now(),
  };
  const credentials = { load: async () => credential };
  const authenticator = new FounderCredentialAuthenticator({
    store: credentials,
    rateLimiter: new FounderAuthenticationRateLimiter(),
  });
  const issuer = new FounderStepUpProofIssuer({
    authenticator,
    credentials,
    identities: registry,
    signingKey,
  });
  const nonces = new SqliteFounderStepUpServiceNonceStore(serviceNoncePath);
  resources.add(() => nonces.close());
  server = createFounderAuthenticationHttpServer({
    sessions: {
      login: async () => null,
      loginWithLinkedIdentity: async () => null,
      resolve: async () => null,
      revoke: () => false,
    },
    allowedOrigins: new Set([origin]),
    trustedProxyAddresses: new Set(["127.0.0.1"]),
    stepUpIssuer: issuer,
    stepUpServiceKey: serviceKey,
    stepUpNonces: nonces,
  });
}

async function startZalo(): Promise<void> {
  registry = new SqliteFounderIdentityReadOnlyResolver(registryPath);
  resources.add(() => registry?.close());
  const sessionToken = required("MYSTICOS_TEST_ZALO_SESSION_TOKEN");
  const sessionDigest = createHash("sha256").update(sessionToken).digest("hex");
  const store = new SqliteZaloAuthenticationStore(
    required("MYSTICOS_TEST_ZALO_STORE_PATH"),
    randomBytes(32),
  );
  resources.add(() => store.close());
  store.createSession(sessionDigest, profile, Date.now() + 5 * 60_000);
  const adapter = new FounderStepUpProofAdapter({
    signingKey,
    nonces: store,
    identities: registry,
  });
  const founderUrl = required("MYSTICOS_TEST_FOUNDER_URL");
  const oauth = {
    buildAuthorizationUrl: () => "https://oauth.zaloapp.com/test",
    exchangeAuthorizationCode: async () => profile,
  } as unknown as ZaloOAuthService;
  server = createZaloAuthenticationHttpHandler({
    oauth,
    allowedOrigins: new Set([origin]),
    trustedProxyAddresses: new Set(["127.0.0.1"]),
    callbackOrigin: origin,
    store,
    stepUp: {
      adapter,
      requestProof: async (freshSecret, zaloSessionDigest) => {
        const body = JSON.stringify({ secret: freshSecret, zaloSessionDigest });
        const timestamp = Date.now();
        const nonce = randomBytes(32).toString("hex");
        const signature = signFounderStepUpServiceRequest(
          serviceKey,
          "POST",
          FOUNDER_STEP_UP_SERVICE_PATH,
          timestamp,
          nonce,
          body,
        );
        const response = await fetch(
          founderUrl + FOUNDER_STEP_UP_SERVICE_PATH,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              [FOUNDER_STEP_UP_SERVICE_TIMESTAMP_HEADER]: String(timestamp),
              [FOUNDER_STEP_UP_SERVICE_NONCE_HEADER]: nonce,
              [FOUNDER_STEP_UP_SERVICE_SIGNATURE_HEADER]: signature,
            },
            body,
            signal: AbortSignal.timeout(5_000),
          },
        );
        if (!response.ok) return null;
        const payload = (await response.json()) as { proof?: unknown };
        return typeof payload.proof === "string" ? payload.proof : null;
      },
    },
  });
}

async function main(): Promise<void> {
  if (mode === "founder") await startFounder();
  else if (mode === "zalo") await startZalo();
  else throw new Error("Worker mode must be founder or zalo");

  const activeServer = server;
  if (!activeServer) throw new Error("Worker server was not initialized");

  await new Promise<void>((resolve, reject) => {
    activeServer.once("error", reject);
    activeServer.listen(0, "127.0.0.1", () => {
      const address = activeServer.address();
      if (!address || typeof address === "string") {
        reject(new Error("Worker server did not bind to a TCP address"));
        return;
      }
      process.stdout.write(
        JSON.stringify({ type: "ready", port: address.port }) + "\n",
      );
      resolve();
    });
  });

  let closing = false;
  const shutdown = () => {
    if (closing) return;
    closing = true;
    let shutdownFailed = false;
    shutdownHttpServer(
      activeServer,
      resources,
      (failure) => {
        shutdownFailed = true;
        process.stderr.write(
          failure === "resource-cleanup"
            ? "Worker resource cleanup failed\n"
            : "Worker HTTP server shutdown failed\n",
        );
      },
      5_000,
      () => process.exit(shutdownFailed ? 1 : 0),
    );
  };
  process.once("SIGTERM", shutdown);
  process.once("SIGINT", shutdown);
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (chunk: string) => {
    if (chunk.split(/\r?\n/).includes("shutdown")) shutdown();
  });
}

main().catch((error) => {
  process.stderr.write(
    (error instanceof Error ? error.stack : String(error)) + "\n",
  );
  if (server) {
    shutdownHttpServer(
      server,
      resources,
      (failure) => {
        process.stderr.write(
          failure === "resource-cleanup"
            ? "Worker resource cleanup failed\n"
            : "Worker HTTP server shutdown failed\n",
        );
      },
      0,
      () => process.exit(1),
    );
    return;
  }
  try {
    resources.close();
  } catch {
    process.stderr.write("Worker resource cleanup failed\n");
  }
  process.exit(1);
});
