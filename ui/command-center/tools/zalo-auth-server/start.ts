import { hkdfSync } from "node:crypto";
import { isAbsolute } from "node:path";
import { chmodSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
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
import { FounderStepUpProofAdapter } from "./FounderStepUpProofAdapter.js";
import { SqliteFounderIdentityRegistry } from "../founder-auth-server/SqliteFounderIdentityRegistry.js";

const appId = parseZaloAppId(process.env.MYSTICOS_ZALO_APP_ID);
const appSecretKey = requireZaloAppSecretKey(process.env.MYSTICOS_ZALO_APP_SECRET_KEY);
const redirectUri = parseZaloRedirectUri(process.env.MYSTICOS_ZALO_REDIRECT_URI);
const allowedOrigins = parseZaloAllowedOrigins(
  process.env.MYSTICOS_ZALO_AUTH_ALLOWED_ORIGINS,
);
const trustedProxyAddresses = parseZaloTrustedProxyAddresses(
  process.env.MYSTICOS_ZALO_AUTH_TRUSTED_PROXY_ADDRESSES,
);
const port = parseZaloAuthPort(process.env.MYSTICOS_ZALO_AUTH_PORT);

if (!trustedProxyAddresses.has("127.0.0.1") && !trustedProxyAddresses.has("::1")) {
  throw new Error("The local reverse proxy address must be explicitly trusted");
}
const callbackOrigin = new URL(redirectUri).origin;
if (!allowedOrigins.has(callbackOrigin)) {
  throw new Error("MYSTICOS_ZALO_AUTH_ALLOWED_ORIGINS must include the callback origin");
}

const databasePath = process.env.MYSTICOS_ZALO_AUTH_DB_PATH?.trim() || resolve(process.cwd(), "data", "zalo-auth", "auth.sqlite");
if (databasePath === ":memory:") throw new Error("Zalo auth database must be persistent");
mkdirSync(dirname(databasePath), { recursive: true, mode: 0o700 });
const storageKey = Buffer.from(hkdfSync("sha256", appSecretKey, "MysticOS Zalo Auth Store v1", "PKCE verifier encryption", 32));
const store = new SqliteZaloAuthenticationStore(databasePath, storageKey);
const identityRegistryPath = process.env.MYSTICOS_FOUNDER_IDENTITY_REGISTRY_DB_PATH;
if (typeof identityRegistryPath !== "string" || !isAbsolute(identityRegistryPath)) {
  throw new Error("MYSTICOS_FOUNDER_IDENTITY_REGISTRY_DB_PATH must be an absolute path to the provisioned Founder identity registry");
}
const identities = new SqliteFounderIdentityRegistry(identityRegistryPath);
function requireStepUpKey(name: string): Buffer {
  const encoded = process.env[name];
  if (!encoded || !/^[A-Za-z0-9_-]+$/.test(encoded)) {
    throw new Error(`${name} must be configured as base64url-encoded key material`);
  }
  const key = Buffer.from(encoded, "base64url");
  if (key.byteLength < 32 || key.toString("base64url") !== encoded) {
    throw new Error(`${name} must decode to at least 32 bytes of canonical base64url key material`);
  }
  return key;
}
const stepUpSigningKey = requireStepUpKey("MYSTICOS_FOUNDER_STEP_UP_SIGNING_KEY");
const stepUpServiceKey = requireStepUpKey("MYSTICOS_FOUNDER_STEP_UP_SERVICE_KEY");
const stepUpIssuerUrl = parseFounderStepUpIssuerUrl(process.env.MYSTICOS_FOUNDER_STEP_UP_ISSUER_URL);
const stepUpAdapter = new FounderStepUpProofAdapter({
  signingKey: stepUpSigningKey,
  nonces: store,
  identities,
});
chmodSync(databasePath, 0o600);
const oauth = new ZaloOAuthService({ appId, appSecretKey, redirectUri });
const server = createZaloAuthenticationHttpHandler({
  oauth,
  allowedOrigins,
  trustedProxyAddresses,
  callbackOrigin,
  store,
  stepUp: {
    adapter: stepUpAdapter,
    signingKey: stepUpSigningKey,
    serviceKey: stepUpServiceKey,
    issuerUrl: stepUpIssuerUrl,
  },
});

server.listen(port, ZALO_AUTH_BIND_HOST, () => {
  console.info("MysticOS Zalo auth server listening", {
    host: ZALO_AUTH_BIND_HOST,
    port,
    callbackOrigin,
    allowedOriginCount: allowedOrigins.size,
  });
});

function shutdown() {
  server.close((error) => {
    if (error) {
      console.error("MysticOS Zalo auth server shutdown failed");
      process.exitCode = 1;
    }
    store.close();
    identities.close();
  });
}
process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
