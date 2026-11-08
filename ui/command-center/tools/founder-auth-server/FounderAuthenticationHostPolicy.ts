import { isIP } from "node:net";

export const FOUNDER_AUTH_BIND_HOST = "127.0.0.1";
export const DEFAULT_FOUNDER_AUTH_PORT = 5176;

export function parseFounderAuthAllowedOrigins(configured: string | undefined): Set<string> {
  if (typeof configured !== "string" || configured.trim().length === 0) {
    throw new Error("MYSTICOS_FOUNDER_AUTH_ALLOWED_ORIGINS is required");
  }
  const values = configured.split(",").map((value) => value.trim());
  if (values.some((value) => value.length === 0)) {
    throw new Error("Founder auth origin list contains an empty entry");
  }
  const origins = new Set<string>();
  for (const value of values) {
    let parsed: URL;
    try {
      parsed = new URL(value);
    } catch {
      throw new Error("Founder auth origins must be exact HTTPS origins");
    }
    if (
      parsed.origin !== value ||
      parsed.protocol !== "https:" ||
      parsed.pathname !== "/" ||
      parsed.search !== "" ||
      parsed.hash !== "" ||
      parsed.username !== "" ||
      parsed.password !== ""
    ) {
      throw new Error("Founder auth origins must be exact HTTPS origins without paths");
    }
    origins.add(parsed.origin);
  }
  if (origins.size === 0) throw new Error("At least one Founder auth origin is required");
  return origins;
}

export function parseFounderAuthTrustedProxyAddresses(
  configured: string | undefined,
): Set<string> {
  if (typeof configured !== "string" || configured.trim().length === 0) {
    throw new Error("MYSTICOS_FOUNDER_AUTH_TRUSTED_PROXY_ADDRESSES is required");
  }
  const values = configured.split(",").map((value) => value.trim());
  if (values.some((value) => value.length === 0)) {
    throw new Error("Trusted proxy address list contains an empty entry");
  }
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

export function parseFounderAuthPort(configured: string | undefined): number {
  if (configured === undefined || configured.length === 0) {
    return DEFAULT_FOUNDER_AUTH_PORT;
  }
  if (!/^[0-9]+$/.test(configured)) {
    throw new Error("MYSTICOS_FOUNDER_AUTH_PORT must be a decimal TCP port");
  }
  const port = Number(configured);
  if (!Number.isSafeInteger(port) || port < 1 || port > 65535) {
    throw new Error("MYSTICOS_FOUNDER_AUTH_PORT must be a valid TCP port");
  }
  return port;
}
