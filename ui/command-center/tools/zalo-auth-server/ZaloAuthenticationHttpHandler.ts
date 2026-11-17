import { createHash, randomBytes } from "node:crypto";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import {
  createCodeChallenge,
  createCodeVerifier,
  createOAuthState,
} from "./ZaloPkce.js";
import {
  ZALO_AUTH_CALLBACK_PATH,
  ZALO_AUTH_LOGIN_PATH,
  ZALO_AUTH_LOGOUT_PATH,
  ZALO_AUTH_SESSION_PATH,
} from "./ZaloAuthenticationHostPolicy.js";
import { ZaloOAuthService, type ZaloUserProfile } from "./ZaloOAuthService.js";

const OAUTH_COOKIE = "__Host-MysticOS-Zalo-OAuth";
const SESSION_COOKIE = "__Host-MysticOS-Zalo-Session";
const OAUTH_TTL_MS = 10 * 60 * 1000;
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const MAX_PENDING = 1000;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const LOGIN_REQUESTS_PER_WINDOW = 60;
const CALLBACK_REQUESTS_PER_WINDOW = 120;

interface FixedWindowCounter {
  windowStartedAt: number;
  count: number;
}

function consumeFixedWindow(
  counter: FixedWindowCounter,
  timestamp: number,
  limit: number,
): number | null {
  if (
    timestamp < counter.windowStartedAt ||
    timestamp - counter.windowStartedAt >= RATE_LIMIT_WINDOW_MS
  ) {
    counter.windowStartedAt = timestamp;
    counter.count = 0;
  }
  if (counter.count >= limit) {
    return Math.max(
      1,
      Math.ceil((counter.windowStartedAt + RATE_LIMIT_WINDOW_MS - timestamp) / 1000),
    );
  }
  counter.count += 1;
  return null;
}

interface PendingAuthorization {
  readonly verifier: string;
  readonly challenge: string;
  readonly createdAt: number;
}

interface SessionRecord {
  readonly profile: ZaloUserProfile;
  readonly expiresAt: number;
}

export interface ZaloAuthenticationHttpHandlerOptions {
  readonly oauth: ZaloOAuthService;
  readonly allowedOrigins: ReadonlySet<string>;
  readonly trustedProxyAddresses: ReadonlySet<string>;
  readonly callbackOrigin: string;
  readonly now?: () => number;
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.end(JSON.stringify(body));
}

function cookieValue(req: IncomingMessage, name: string): string | null {
  const header = req.headers.cookie;
  if (!header) return null;
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index < 0) continue;
    if (part.slice(0, index).trim() === name) {
      return part.slice(index + 1).trim();
    }
  }
  return null;
}

function appendCookie(res: ServerResponse, cookie: string): void {
  const current = res.getHeader("Set-Cookie");
  const cookies = Array.isArray(current)
    ? current.map(String)
    : typeof current === "string" ? [current] : [];
  res.setHeader("Set-Cookie", [...cookies, cookie]);
}

function setCookie(res: ServerResponse, name: string, value: string, maxAge: number): void {
  appendCookie(
    res,
    `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`,
  );
}

function clearCookie(res: ServerResponse, name: string): void {
  appendCookie(
    res,
    `${name}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`,
  );
}

function sha256(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function isAllowedOrigin(value: string | undefined, allowed: ReadonlySet<string>): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.origin === value && allowed.has(value);
  } catch {
    return false;
  }
}

function safePictureUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" && !parsed.username && !parsed.password
      ? parsed.toString()
      : null;
  } catch {
    return null;
  }
}

export function createZaloAuthenticationHttpHandler(
  options: ZaloAuthenticationHttpHandlerOptions,
) {
  if (
    options.allowedOrigins.size === 0 ||
    options.trustedProxyAddresses.size === 0 ||
    !options.allowedOrigins.has(options.callbackOrigin)
  ) {
    throw new Error("Zalo auth requires allowed origins, a trusted proxy, and an allowed callback origin");
  }
  const now = options.now ?? Date.now;
  const pending = new Map<string, PendingAuthorization>();
  const sessions = new Map<string, SessionRecord>();
  // Requests arrive through one trusted reverse proxy, so these are deliberately
  // service-wide safety ceilings, not per-user/IP quotas.
  const loginRate = { windowStartedAt: now(), count: 0 };
  const callbackRate = { windowStartedAt: now(), count: 0 };

  function prune(): void {
    const timestamp = now();
    for (const [state, item] of pending) {
      if (timestamp - item.createdAt > OAUTH_TTL_MS) pending.delete(state);
    }
    for (const [digest, item] of sessions) {
      if (item.expiresAt <= timestamp) sessions.delete(digest);
    }
  }

  return createServer(async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");

    if (!options.trustedProxyAddresses.has(req.socket.remoteAddress ?? "")) {
      sendJson(res, 403, { error: "Trusted reverse proxy required" });
      return;
    }

    let url: URL;
    try {
      url = new URL(req.url ?? "/", "https://mysticos.invalid");
    } catch {
      sendJson(res, 400, { error: "Invalid request URL" });
      return;
    }
    if ((url.search && url.pathname !== ZALO_AUTH_CALLBACK_PATH) || url.hash) {
      sendJson(res, 400, { error: "Unexpected URL parameters" });
      return;
    }

    prune();

    if (url.pathname === ZALO_AUTH_LOGIN_PATH && req.method === "GET") {
      const requestOrigin = req.headers.origin;
      if (
        (requestOrigin && !isAllowedOrigin(requestOrigin, options.allowedOrigins)) ||
        (req.headers["sec-fetch-site"] !== undefined &&
          req.headers["sec-fetch-site"] !== "same-origin")
      ) {
        sendJson(res, 403, { error: "Same-origin login request required" });
        return;
      }
    }

    const rateCounter =
      url.pathname === ZALO_AUTH_LOGIN_PATH && req.method === "GET"
        ? loginRate
        : url.pathname === ZALO_AUTH_CALLBACK_PATH && req.method === "GET"
          ? callbackRate
          : null;
    const rateLimit = rateCounter
      ? consumeFixedWindow(
          rateCounter,
          now(),
          rateCounter === loginRate ? LOGIN_REQUESTS_PER_WINDOW : CALLBACK_REQUESTS_PER_WINDOW,
        )
      : null;
    if (rateLimit !== null) {
      res.setHeader("Retry-After", String(rateLimit));
      sendJson(res, 429, { error: "Too many Zalo authentication requests" });
      return;
    }

    if (url.pathname === ZALO_AUTH_LOGIN_PATH && req.method === "GET") {
      if (pending.size >= MAX_PENDING) {
        sendJson(res, 503, { error: "Zalo login is temporarily busy" });
        return;
      }
      const state = createOAuthState();
      const verifier = createCodeVerifier();
      const challenge = createCodeChallenge(verifier);
      pending.set(state, { verifier, challenge, createdAt: now() });
      setCookie(res, OAUTH_COOKIE, state, Math.ceil(OAUTH_TTL_MS / 1000));
      res.statusCode = 302;
      res.setHeader("Location", options.oauth.buildAuthorizationUrl(state, challenge));
      res.end();
      return;
    }

    if (url.pathname === ZALO_AUTH_CALLBACK_PATH && req.method === "GET") {
      const state = url.searchParams.get("state");
      const code = url.searchParams.get("code");
      const cookieState = cookieValue(req, OAUTH_COOKIE);
      clearCookie(res, OAUTH_COOKIE);

      if (!state || !cookieState || state !== cookieState) {
        sendJson(res, 400, { error: "Zalo login state validation failed" });
        return;
      }
      const authorization = pending.get(state);
      pending.delete(state);
      if (!authorization || now() - authorization.createdAt > OAUTH_TTL_MS) {
        sendJson(res, 400, { error: "Zalo login request expired or already used" });
        return;
      }
      const returnedChallenge = url.searchParams.get("code_challenge");
      if (
        !code ||
        code.length > 4096 ||
        url.searchParams.has("error") ||
        returnedChallenge !== authorization.challenge
      ) {
        sendJson(res, 400, { error: "Zalo login was not authorized" });
        return;
      }

      try {
        const profile = await options.oauth.exchangeAuthorizationCode(
          code,
          authorization.verifier,
        );
        const sessionToken = randomBytes(32).toString("base64url");
        sessions.set(sha256(sessionToken), {
          profile: Object.freeze({
            ...profile,
            pictureUrl: safePictureUrl(profile.pictureUrl),
          }),
          expiresAt: now() + SESSION_TTL_MS,
        });
        setCookie(res, SESSION_COOKIE, sessionToken, Math.ceil(SESSION_TTL_MS / 1000));
        res.statusCode = 302;
        res.setHeader("Location", options.callbackOrigin + "/");
        res.end();
      } catch {
        sendJson(res, 502, { error: "Zalo sign-in could not be completed" });
      }
      return;
    }

    if (url.pathname === ZALO_AUTH_SESSION_PATH && req.method === "GET") {
      const token = cookieValue(req, SESSION_COOKIE);
      const record = token ? sessions.get(sha256(token)) : undefined;
      if (!record || record.expiresAt <= now()) {
        if (token) sessions.delete(sha256(token));
        sendJson(res, 200, { authenticated: false, user: null });
        return;
      }
      sendJson(res, 200, {
        authenticated: true,
        user: {
          id: record.profile.id,
          name: record.profile.name,
          pictureUrl: record.profile.pictureUrl,
          isSensitive: record.profile.isSensitive,
        },
      });
      return;
    }

    if (url.pathname === ZALO_AUTH_LOGOUT_PATH && req.method === "POST") {
      if (!isAllowedOrigin(req.headers.origin, options.allowedOrigins)) {
        sendJson(res, 403, { error: "Origin is not allowed" });
        return;
      }
      const token = cookieValue(req, SESSION_COOKIE);
      if (token) sessions.delete(sha256(token));
      clearCookie(res, SESSION_COOKIE);
      sendJson(res, 200, { authenticated: false });
      return;
    }

    if (
      [ZALO_AUTH_LOGIN_PATH, ZALO_AUTH_CALLBACK_PATH, ZALO_AUTH_SESSION_PATH, ZALO_AUTH_LOGOUT_PATH]
        .includes(url.pathname)
    ) {
      res.setHeader("Allow", url.pathname === ZALO_AUTH_SESSION_PATH ? "GET" :
        url.pathname === ZALO_AUTH_LOGOUT_PATH ? "POST" : "GET");
      sendJson(res, 405, { error: "Method Not Allowed" });
      return;
    }

    sendJson(res, 404, { error: "Not Found" });
  });
}
