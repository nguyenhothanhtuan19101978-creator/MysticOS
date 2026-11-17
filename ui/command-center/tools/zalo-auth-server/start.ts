import { createZaloAuthenticationHttpHandler } from "./ZaloAuthenticationHttpHandler.js";
import {
  parseZaloAllowedOrigins,
  parseZaloAppId,
  parseZaloAuthPort,
  parseZaloRedirectUri,
  parseZaloTrustedProxyAddresses,
  requireZaloAppSecretKey,
  ZALO_AUTH_BIND_HOST,
} from "./ZaloAuthenticationHostPolicy.js";
import { ZaloOAuthService } from "./ZaloOAuthService.js";

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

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

const oauth = new ZaloOAuthService({ appId, appSecretKey, redirectUri });
const server = createZaloAuthenticationHttpHandler({
  oauth,
  allowedOrigins,
  trustedProxyAddresses,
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
  });
}
process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
