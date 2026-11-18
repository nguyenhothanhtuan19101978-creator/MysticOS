import { isIP } from "node:net";

export const ZALO_AUTH_BIND_HOST = "127.0.0.1";
export const DEFAULT_ZALO_AUTH_PORT = 5179;
export const ZALO_AUTH_LOGIN_PATH = "/__mysticos/zalo/login";
export const ZALO_AUTH_CALLBACK_PATH = "/__mysticos/zalo/callback";
export const ZALO_AUTH_SESSION_PATH = "/__mysticos/zalo/session";
export const ZALO_AUTH_LOGOUT_PATH = "/__mysticos/zalo/logout";

export function parseZaloRedirectUri(value: string | undefined): string {
  if (!value) throw new Error("MYSTICOS_ZALO_REDIRECT_URI is required");
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error("MYSTICOS_ZALO_REDIRECT_URI must be an absolute HTTPS URL");
  }
  if (
    parsed.protocol !== "https:" ||
    parsed.origin === "null" ||
    parsed.username ||
    parsed.password ||
    parsed.pathname !== ZALO_AUTH_CALLBACK_PATH ||
    parsed.search ||
    parsed.hash ||
    parsed.href !== value
  ) {
    throw new Error("Zalo redirect URI must be the exact HTTPS callback URL without query or fragment");
  }
  return parsed.href;
}

export function parseZaloAllowedOrigins(value: string | undefined): Set<string> {
  if (!value?.trim()) throw new Error("MYSTICOS_ZALO_AUTH_ALLOWED_ORIGINS is required");
  const origins = new Set<string>();
  for (const item of value.split(",")) {
    const entry = item.trim();
    if (!entry) throw new Error("Zalo allowed-origin list contains an empty entry");
    let parsed: URL;
    try {
      parsed = new URL(entry);
    } catch {
      throw new Error("Zalo allowed origins must be exact HTTPS origins");
    }
    const loopbackHttp = parsed.protocol === "http:" &&
      ["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname);
    if (
      (!loopbackHttp && parsed.protocol !== "https:") ||
      parsed.origin !== entry ||
      parsed.pathname !== "/" ||
      parsed.search ||
      parsed.hash ||
      parsed.username ||
      parsed.password
    ) {
      throw new Error("Zalo allowed origins must be exact HTTPS origins without paths");
    }
    origins.add(parsed.origin);
  }
  if (origins.size === 0) throw new Error("At least one Zalo allowed origin is required");
  return origins;
}

export function parseZaloTrustedProxyAddresses(value: string | undefined): Set<string> {
  if (!value?.trim()) throw new Error("MYSTICOS_ZALO_AUTH_TRUSTED_PROXY_ADDRESSES is required");
  const addresses = new Set<string>();
  for (const item of value.split(",")) {
    const entry = item.trim();
    if (!entry || isIP(entry) === 0 || entry.startsWith("::ffff:")) {
      throw new Error("Zalo trusted proxies must be normalized IP literals");
    }
    addresses.add(entry);
  }
  if (addresses.size === 0) throw new Error("At least one Zalo trusted proxy is required");
  return addresses;
}

export function parseZaloAuthPort(value: string | undefined): number {
  if (value === undefined || value === "") return DEFAULT_ZALO_AUTH_PORT;
  if (!/^[0-9]+$/.test(value)) throw new Error("MYSTICOS_ZALO_AUTH_PORT must be a decimal TCP port");
  const port = Number(value);
  if (!Number.isSafeInteger(port) || port < 1 || port > 65535) {
    throw new Error("MYSTICOS_ZALO_AUTH_PORT must be a valid TCP port");
  }
  return port;
}

export function parseZaloAppId(value: string | undefined): string {
  if (!value || !/^[0-9]{1,32}$/.test(value)) {
    throw new Error("MYSTICOS_ZALO_APP_ID must be a numeric Zalo App ID");
  }
  return value;
}

export function requireZaloAppSecretKey(value: string | undefined): string {
  if (!value || value.length < 16 || value.length > 1024) {
    throw new Error("MYSTICOS_ZALO_APP_SECRET_KEY must contain 16 to 1024 characters");
  }
  return value;
}

/** Exact Founder step-up issuer endpoint; plain HTTP is restricted to loopback. */
export function parseFounderStepUpIssuerUrl(value: string | undefined): string {
  if (!value) throw new Error("MYSTICOS_FOUNDER_STEP_UP_ISSUER_URL is required");
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error("Founder step-up issuer URL must be absolute HTTPS or loopback HTTP");
  }
  const loopbackHttp = parsed.protocol === "http:" &&
    ["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname);
  if (
    (parsed.protocol !== "https:" && !loopbackHttp) ||
    parsed.username || parsed.password ||
    parsed.pathname !== "/__mysticos/founder-auth/zalo-step-up" ||
    parsed.search || parsed.hash || parsed.href !== value
  ) {
    throw new Error("Founder step-up issuer URL must be an exact HTTPS endpoint (or loopback HTTP) without query or fragment");
  }
  return parsed.href;
}
