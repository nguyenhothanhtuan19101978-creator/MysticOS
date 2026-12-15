import { isAbsolute } from "node:path";
import { CloseResources } from "../auth-contracts/CloseResources.js";
import { FileFounderCredentialStore } from "./FileFounderCredentialStore.js";
import { SqliteFounderIdentityRegistry } from "./SqliteFounderIdentityRegistry.js";
import { FounderAuthenticationRateLimiter } from "./FounderAuthenticationRateLimiter.js";
import { FounderCredentialAuthenticator } from "./FounderCredentialAuthenticator.js";
import { FounderAuthenticationSessionService } from "./FounderAuthenticationSessionService.js";
import { SqliteFounderAuthenticationSessionStore } from "./SqliteFounderAuthenticationSessionStore.js";
import { FounderStepUpProofIssuer } from "./FounderStepUpProofIssuer.js";
import { SqliteFounderStepUpServiceNonceStore } from "./SqliteFounderStepUpServiceNonceStore.js";
import { createFounderAuthenticationHttpServer } from "./FounderAuthenticationHttpHandler.js";
import {
  FOUNDER_AUTH_BIND_HOST,
  parseFounderAuthAllowedOrigins,
  parseFounderAuthPort,
  parseFounderAuthTrustedProxyAddresses,
} from "./FounderAuthenticationHostPolicy.js";
import { resolveFounderCredentialFilePath } from "./FounderProvisioningPolicy.js";

const host = FOUNDER_AUTH_BIND_HOST;
const port = parseFounderAuthPort(process.env.MYSTICOS_FOUNDER_AUTH_PORT);
const allowedOrigins = parseFounderAuthAllowedOrigins(
  process.env.MYSTICOS_FOUNDER_AUTH_ALLOWED_ORIGINS,
);
const trustedProxyAddresses = parseFounderAuthTrustedProxyAddresses(
  process.env.MYSTICOS_FOUNDER_AUTH_TRUSTED_PROXY_ADDRESSES,
);
const store = new FileFounderCredentialStore({
  filePath: resolveFounderCredentialFilePath(
    process.env.MYSTICOS_FOUNDER_CREDENTIAL_FILE,
  ),
});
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
const identities = new SqliteFounderIdentityRegistry(identityRegistryPath);
const resources = new CloseResources();
resources.add(() => identities.close());
process.once("exit", () => {
  try {
    resources.close();
  } catch {
    // Shutdown reports close failures; exit cleanup is best-effort.
  }
});
const authenticator = new FounderCredentialAuthenticator({
  store,
  rateLimiter: new FounderAuthenticationRateLimiter(),
});
const sessionDatabasePath = process.env.MYSTICOS_FOUNDER_AUTH_SESSION_DB_PATH;
if (
  typeof sessionDatabasePath !== "string" ||
  !isAbsolute(sessionDatabasePath)
) {
  throw new Error(
    "MYSTICOS_FOUNDER_AUTH_SESSION_DB_PATH must be an absolute path to a private persistent SQLite file",
  );
}
const durableSessions = new SqliteFounderAuthenticationSessionStore(
  sessionDatabasePath,
);
const sessions = new FounderAuthenticationSessionService({
  authenticator,
  store,
  identities,
  sessionStore: durableSessions,
});
resources.add(() => sessions.close());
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
const hasStepUpConfig = Boolean(
  process.env.MYSTICOS_FOUNDER_STEP_UP_SIGNING_KEY ||
  process.env.MYSTICOS_FOUNDER_STEP_UP_SERVICE_KEY,
);
let stepUpIssuer: FounderStepUpProofIssuer | undefined;
let stepUpServiceKey: Buffer | undefined;
let stepUpNonces: SqliteFounderStepUpServiceNonceStore | undefined;
if (hasStepUpConfig) {
  if (!trustedProxyAddresses.has("127.0.0.1")) {
    throw new Error(
      "Founder auth trusted proxy addresses must include 127.0.0.1 for the local Zalo service caller",
    );
  }
  const stepUpSigningKey = requireStepUpKey(
    "MYSTICOS_FOUNDER_STEP_UP_SIGNING_KEY",
  );
  stepUpServiceKey = requireStepUpKey("MYSTICOS_FOUNDER_STEP_UP_SERVICE_KEY");
  if (stepUpSigningKey.equals(stepUpServiceKey)) {
    throw new Error(
      "Founder step-up signing and service keys must be different secrets",
    );
  }
  const nonceDatabasePath = process.env.MYSTICOS_FOUNDER_STEP_UP_NONCE_DB_PATH;
  if (!nonceDatabasePath || !isAbsolute(nonceDatabasePath)) {
    throw new Error(
      "MYSTICOS_FOUNDER_STEP_UP_NONCE_DB_PATH must be an absolute path to a private persistent SQLite file",
    );
  }
  stepUpNonces = new SqliteFounderStepUpServiceNonceStore(nonceDatabasePath);
  resources.add(() => stepUpNonces?.close());
  stepUpIssuer = new FounderStepUpProofIssuer({
    authenticator,
    credentials: store,
    identities,
    signingKey: stepUpSigningKey,
  });
}
let credentialStoreReady = false;
try {
  // Metadata-only check: never read or parse the provisioned credential here.
  credentialStoreReady = await store.isProvisioned();
} catch {
  credentialStoreReady = false;
}

const server = createFounderAuthenticationHttpServer({
  sessions,
  allowedOrigins,
  trustedProxyAddresses,
  isReady: () => credentialStoreReady,
  ...(stepUpIssuer && stepUpServiceKey && stepUpNonces
    ? { stepUpIssuer, stepUpServiceKey, stepUpNonces }
    : {}),
});

// The service is reachable only through the configured loopback proxy.
// Bound slow headers, request bodies, keep-alive, and concurrent sockets.
server.headersTimeout = 10_000;
server.requestTimeout = 15_000;
server.keepAliveTimeout = 5_000;
server.maxHeadersCount = 64;
server.maxConnections = 64;

server.listen(port, host, () => {
  console.info("Founder authentication service listening", {
    host,
    port,
    allowedOriginCount: allowedOrigins.size,
    trustedProxyCount: trustedProxyAddresses.size,
  });
});

let shuttingDown = false;
function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  server.close((error) => {
    try {
      resources.close();
    } catch {
      console.error("Founder authentication service resource cleanup failed");
      process.exitCode = 1;
    }
    if (error) {
      console.error("Founder authentication service shutdown failed");
      process.exitCode = 1;
    }
  });
  setTimeout(() => {
    server.closeAllConnections();
  }, 5_000).unref();
}
process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
