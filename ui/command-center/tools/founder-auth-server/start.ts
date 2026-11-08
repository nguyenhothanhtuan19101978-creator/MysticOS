import { isIP } from "node:net";
import { FileFounderCredentialStore } from "./FileFounderCredentialStore.js";
import { FounderAuthenticationRateLimiter } from "./FounderAuthenticationRateLimiter.js";
import { FounderCredentialAuthenticator } from "./FounderCredentialAuthenticator.js";
import { FounderAuthenticationSessionService } from "./FounderAuthenticationSessionService.js";
import { createFounderAuthenticationHttpServer } from "./FounderAuthenticationHttpHandler.js";
import { resolveFounderCredentialFilePath } from "./FounderProvisioningPolicy.js";

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

function loadOrigins(): Set<string> {
  const values = required("MYSTICOS_FOUNDER_AUTH_ALLOWED_ORIGINS")
    .split(",").map((value) => value.trim()).filter(Boolean);
  const origins = new Set<string>();
  for (const value of values) {
    let parsed: URL;
    try { parsed = new URL(value); } catch {
      throw new Error("Founder auth origins must be exact HTTPS origins");
    }
    if (parsed.origin !== value || parsed.protocol !== "https:" ||
        parsed.pathname !== "/" || parsed.search || parsed.hash ||
        parsed.username || parsed.password) {
      throw new Error("Founder auth origins must be exact HTTPS origins without paths");
    }
    origins.add(parsed.origin);
  }
  if (origins.size === 0) throw new Error("At least one Founder auth origin is required");
  return origins;
}

function loadTrustedProxyAddresses(): Set<string> {
  const values = required("MYSTICOS_FOUNDER_AUTH_TRUSTED_PROXY_ADDRESSES")
    .split(",").map((value) => value.trim()).filter(Boolean);
  const addresses = new Set<string>();
  for (const value of values) {
    if (isIP(value) === 0 || value.startsWith("::ffff:")) {
      throw new Error("Trusted proxy addresses must be normalized IP literals");
    }
    addresses.add(value);
  }
  if (addresses.size === 0) throw new Error("At least one trusted proxy address is required");
  return addresses;
}

function loadPort(): number {
  const port = Number(process.env.MYSTICOS_FOUNDER_AUTH_PORT ?? "5176");
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("MYSTICOS_FOUNDER_AUTH_PORT must be a valid TCP port");
  }
  return port;
}

// Deliberately fixed to loopback: public exposure must happen only through a
// separately configured reverse proxy and its exact socket peer IP allowlist.
const host = "127.0.0.1";
const port = loadPort();
const store = new FileFounderCredentialStore({
  filePath: resolveFounderCredentialFilePath(
    process.env.MYSTICOS_FOUNDER_CREDENTIAL_FILE,
  ),
});
const authenticator = new FounderCredentialAuthenticator({
  store,
  rateLimiter: new FounderAuthenticationRateLimiter(),
});
const sessions = new FounderAuthenticationSessionService({ authenticator, store });
const server = createFounderAuthenticationHttpServer({
  sessions,
  allowedOrigins: loadOrigins(),
  trustedProxyAddresses: loadTrustedProxyAddresses(),
});

server.listen(port, host, () => {
  console.info("Founder authentication service listening", {
    host,
    port,
    allowedOriginCount: loadOrigins().size,
    trustedProxyCount: loadTrustedProxyAddresses().size,
  });
});

let shuttingDown = false;
function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  server.close((error) => {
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
