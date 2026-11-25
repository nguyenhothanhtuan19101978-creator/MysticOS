import { createHash, randomBytes } from "node:crypto";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { handleLocalServiceHealth } from "../service-health/LocalServiceHealth.js";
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
import { ZaloOAuthService } from "./ZaloOAuthService.js";
import type { ZaloAuthenticationStore } from "./ZaloAuthenticationStore.js";
import type { FounderStepUpProofAdapter } from "./FounderStepUpProofAdapter.js";
import {
  createZaloQrPairingCode,
  digestZaloQrPairingCode,
  isZaloQrPairingCode,
  ZALO_QR_PAIRING_TTL_MS,
} from "./ZaloQrPairingProtocol.js";


const OAUTH_COOKIE = "__Host-MysticOS-Zalo-OAuth";
const SESSION_COOKIE = "__Host-MysticOS-Zalo-Session";
const FOUNDER_SESSION_COOKIE = "__Host-mysticos_founder_session";
const PAIRING_COOKIE = "__Host-MysticOS-Zalo-Pairing";
const ZALO_QR_PAIRING_CREATE_PATH = "/__mysticos/zalo/pairing";
const ZALO_QR_PAIRING_STATUS_PATH = "/__mysticos/zalo/pairing/status";
const ZALO_QR_PAIRING_START_PATH = "/__mysticos/zalo/pair/start";
export const ZALO_AUTH_FOUNDER_STEP_UP_PATH = "/__mysticos/zalo/founder-step-up";
export const ZALO_AUTH_FOUNDER_LOGIN_PATH = "/__mysticos/zalo/founder-login";
const MAX_STEP_UP_REQUEST_BYTES = 2 * 1024;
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

export interface ZaloAuthenticationHttpHandlerOptions {
  readonly oauth: ZaloOAuthService;
  readonly allowedOrigins: ReadonlySet<string>;
  readonly trustedProxyAddresses: ReadonlySet<string>;
  readonly callbackOrigin: string;
  readonly store: ZaloAuthenticationStore;
  readonly stepUp?: {
    readonly adapter: Pick<FounderStepUpProofAdapter, "verify">;
    readonly requestProof: (secret: string, zaloSessionDigest: string) => Promise<string | null>;
    readonly requestFounderSession?: (zaloUserId: string, founderIdentityId: string) => Promise<string | null>;
    readonly revokeFounderSession?: (sessionToken: string) => Promise<void>;
  };
  readonly now?: () => number;
  /** True only after provider configuration, persistent store and OAuth handler initialize. */
  readonly isReady?: () => boolean;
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

function uniqueCookieValue(req: IncomingMessage, name: string): string | null {
  const header = req.headers.cookie;
  if (!header) return null;
  const matches = header.split(";").map(part => part.trim()).filter(part => part.startsWith(name + "="));
  if (matches.length !== 1) return null;
  return matches[0].slice(name.length + 1);
}

function cookieValues(req: IncomingMessage, name: string): string[] {
  const header = req.headers.cookie;
  if (!header) return [];
  return header.split(";").map(part => part.trim())
    .filter(part => part.startsWith(name + "="))
    .map(part => part.slice(name.length + 1));
}

function uniqueQueryParam(url: URL, name: string): string | null {
  const values = url.searchParams.getAll(name);
  return values.length === 1 && values[0] !== "" ? values[0] : null;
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

async function readJsonBody(req: IncomingMessage): Promise<unknown | null> {
  const declared = req.headers["content-length"];
  if (declared !== undefined) {
    const length = Number(declared);
    if (!Number.isSafeInteger(length) || length < 0 || length > MAX_STEP_UP_REQUEST_BYTES) {
      req.resume();
      return null;
    }
  }
  const chunks: Buffer[] = [];
  let size = 0;
  let oversized = false;
  for await (const chunk of req) {
    const part = Buffer.from(chunk);
    size += part.byteLength;
    if (size > MAX_STEP_UP_REQUEST_BYTES) {
      oversized = true;
      chunks.length = 0;
      continue;
    }
    if (!oversized) chunks.push(part);
  }
  if (oversized || size === 0) return null;
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown; } catch { return null; }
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
  // Requests arrive through one trusted reverse proxy, so these are deliberately
  // service-wide safety ceilings, not per-user/IP quotas.
  const loginRate = { windowStartedAt: now(), count: 0 };
  const callbackRate = { windowStartedAt: now(), count: 0 };
  const STEP_UP_WINDOW_MS = 15 * 60 * 1000;
  const STEP_UP_MAX_FAILURES = 5;

  function beginStepUpAttempt(key: string, timestamp: number): {
    readonly reservationId: string | null;
    readonly retryAfter: number | null;
  } {
    const reservation = options.store.reserveStepUpAttempt(
      key, timestamp, STEP_UP_WINDOW_MS, STEP_UP_MAX_FAILURES,
    );
    return {
      reservationId: reservation.reservationId,
      retryAfter: reservation.retryAfterMs === null
        ? null
        : Math.max(1, Math.ceil(reservation.retryAfterMs / 1000)),
    };
  }

  function finishStepUpAttempt(reservationId: string, key: string, failed: boolean): void {
    options.store.finishStepUpAttempt(reservationId, key, now(), failed);
  }

  function clearStepUpFailures(key: string): void {
    options.store.clearStepUpFailures(key);
  }

  function prune(): void {
    const timestamp = now();
    options.store.prune(timestamp);
  }

  return createServer(async (req, res) => {
    try {
      res.setHeader("Cache-Control", "no-store");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");

    if (handleLocalServiceHealth(req, res, options.isReady ?? (() => false))) return;

    if (!options.trustedProxyAddresses.has(req.socket.remoteAddress ?? "")) {
      sendJson(res, 403, { error: "Trusted reverse proxy required" });
      return;
    }

    const requestTarget = req.url;
    if (!requestTarget || !requestTarget.startsWith("/") ||
        requestTarget.startsWith("//") || requestTarget.includes("\\")) {
      sendJson(res, 400, { error: "Invalid request target" });
      return;
    }
    let url: URL;
    try {
      url = new URL(requestTarget, "https://mysticos.invalid");
    } catch {
      sendJson(res, 400, { error: "Invalid request URL" });
      return;
    }
    if ((url.search && ![ZALO_AUTH_CALLBACK_PATH, ZALO_QR_PAIRING_START_PATH].includes(url.pathname)) || url.hash ||
        (url.pathname === ZALO_AUTH_FOUNDER_STEP_UP_PATH && requestTarget !== ZALO_AUTH_FOUNDER_STEP_UP_PATH) ||
        (url.pathname === ZALO_AUTH_FOUNDER_LOGIN_PATH && requestTarget !== ZALO_AUTH_FOUNDER_LOGIN_PATH)) {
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
      ((url.pathname === ZALO_AUTH_LOGIN_PATH || url.pathname === ZALO_QR_PAIRING_CREATE_PATH) &&
        (req.method === "GET" || req.method === "POST"))
        ? loginRate
        : (url.pathname === ZALO_AUTH_CALLBACK_PATH || url.pathname === ZALO_QR_PAIRING_START_PATH) &&
            req.method === "GET"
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

    if (url.pathname === ZALO_QR_PAIRING_CREATE_PATH && req.method === "POST") {
      if (!isAllowedOrigin(req.headers.origin, options.allowedOrigins) ||
          (req.headers["sec-fetch-site"] !== undefined &&
            req.headers["sec-fetch-site"] !== "same-origin")) {
        sendJson(res, 403, { error: "Same-origin QR pairing request required" });
        return;
      }
      if (req.headers["transfer-encoding"] !== undefined ||
          (req.headers["content-length"] !== undefined && Number(req.headers["content-length"]) !== 0)) {
        req.resume();
        sendJson(res, 400, { error: "Request body is not allowed" });
        return;
      }
      const pairingCode = createZaloQrPairingCode();
      const desktopSecret = randomBytes(32).toString("base64url");
      const timestamp = now();
      const expiresAt = timestamp + ZALO_QR_PAIRING_TTL_MS;
      if (!options.store.createQrPairing(
        digestZaloQrPairingCode(pairingCode),
        sha256(desktopSecret),
        timestamp,
        expiresAt,
      )) {
        sendJson(res, 503, { error: "Zalo QR pairing is temporarily busy" });
        return;
      }
      appendCookie(
        res,
        `${PAIRING_COOKIE}=${desktopSecret}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${Math.ceil(ZALO_QR_PAIRING_TTL_MS / 1000)}`,
      );
      sendJson(res, 201, {
        pairingUrl: options.callbackOrigin + ZALO_QR_PAIRING_START_PATH +
          "?code=" + encodeURIComponent(pairingCode),
        expiresAt,
      });
      return;
    }

    if (url.pathname === ZALO_QR_PAIRING_START_PATH && req.method === "GET") {
      const pairingCode = uniqueQueryParam(url, "code");
      const pairingDigest = isZaloQrPairingCode(pairingCode)
        ? digestZaloQrPairingCode(pairingCode)
        : null;
      const pairingTimestamp = now();
      if (!pairingDigest ||
          !options.store.hasActiveQrPairing(pairingDigest, pairingTimestamp) ||
          options.store.countPending(pairingTimestamp) >= MAX_PENDING) {
        sendJson(res, 400, { error: "Zalo QR pairing is invalid or unavailable" });
        return;
      }
      const state = createOAuthState();
      const verifier = createCodeVerifier();
      const challenge = createCodeChallenge(verifier);
      if (!options.store.addPending(state, {
        verifier,
        challenge,
        createdAt: now(),
        pairingDigest,
      }, now() + OAUTH_TTL_MS)) {
        sendJson(res, 503, { error: "Zalo login is temporarily busy" });
        return;
      }
      setCookie(res, OAUTH_COOKIE, state, Math.ceil(OAUTH_TTL_MS / 1000));
      res.setHeader("Cache-Control", "no-store");
      res.setHeader("Referrer-Policy", "no-referrer");
      res.statusCode = 302;
      res.setHeader("Location", options.oauth.buildAuthorizationUrl(state, challenge));
      res.end();
      return;
    }

    if (url.pathname === ZALO_QR_PAIRING_STATUS_PATH && req.method === "GET") {
      if (!isAllowedOrigin(req.headers.origin, options.allowedOrigins) ||
          (req.headers["sec-fetch-site"] !== undefined &&
            req.headers["sec-fetch-site"] !== "same-origin")) {
        sendJson(res, 403, { error: "Same-origin QR pairing poll required" });
        return;
      }
      const desktopSecret = uniqueCookieValue(req, PAIRING_COOKIE);
      if (!desktopSecret || !/^[A-Za-z0-9_-]{43}$/.test(desktopSecret)) {
        sendJson(res, 401, { error: "Desktop QR pairing session required" });
        return;
      }
      const desktopDigest = sha256(desktopSecret);
      const pairingStatus = options.store.getQrPairingStatus(desktopDigest, now());
      if (pairingStatus === "pending") {
        sendJson(res, 200, { status: "pending" });
        return;
      }
      if (pairingStatus !== "paired") {
        clearCookie(res, PAIRING_COOKIE);
        sendJson(res, 200, { status: "expired" });
        return;
      }
      const previousFounderCookies = cookieValues(req, FOUNDER_SESSION_COOKIE);
      if (previousFounderCookies.length > 1) {
        sendJson(res, 409, { error: "Ambiguous Founder session cookie" });
        return;
      }
      if (previousFounderCookies.length === 1) {
        const previousFounderToken = previousFounderCookies[0];
        if (!/^[a-f0-9]{64}$/.test(previousFounderToken) ||
            !options.stepUp?.revokeFounderSession) {
          sendJson(res, 503, { error: "Previous Founder session cannot be safely revoked" });
          return;
        }
        try {
          await options.stepUp.revokeFounderSession(previousFounderToken);
        } catch {
          sendJson(res, 503, { error: "Previous Founder session could not be revoked" });
          return;
        }
      }
      const profile = options.store.consumeQrPairingForDesktop(desktopDigest, now());
      if (!profile) {
        clearCookie(res, PAIRING_COOKIE);
        sendJson(res, 409, { error: "Zalo QR pairing was already consumed" });
        return;
      }
      if (previousFounderCookies.length === 1) clearCookie(res, FOUNDER_SESSION_COOKIE);
      const sessionToken = randomBytes(32).toString("base64url");
      options.store.createSession(sha256(sessionToken), Object.freeze({
        ...profile,
        pictureUrl: safePictureUrl(profile.pictureUrl),
      }), now() + SESSION_TTL_MS);
      setCookie(res, SESSION_COOKIE, sessionToken, Math.ceil(SESSION_TTL_MS / 1000));
      clearCookie(res, PAIRING_COOKIE);
      sendJson(res, 200, {
        status: "complete",
        authenticated: true,
        user: {
          id: profile.id,
          name: profile.name,
          pictureUrl: safePictureUrl(profile.pictureUrl),
        },
      });
      return;
    }

    if (url.pathname === ZALO_AUTH_LOGIN_PATH && req.method === "GET") {
      if (options.store.countPending(now()) >= MAX_PENDING) {
        sendJson(res, 503, { error: "Zalo login is temporarily busy" });
        return;
      }
      const state = createOAuthState();
      const verifier = createCodeVerifier();
      const challenge = createCodeChallenge(verifier);
      if (!options.store.addPending(state, { verifier, challenge, createdAt: now() }, now() + OAUTH_TTL_MS)) {
        sendJson(res, 503, { error: "Zalo login is temporarily busy" });
        return;
      }
      setCookie(res, OAUTH_COOKIE, state, Math.ceil(OAUTH_TTL_MS / 1000));
      res.statusCode = 302;
      res.setHeader("Location", options.oauth.buildAuthorizationUrl(state, challenge));
      res.end();
      return;
    }

    if (url.pathname === ZALO_AUTH_CALLBACK_PATH && req.method === "GET") {
      const state = uniqueQueryParam(url, "state");
      const code = uniqueQueryParam(url, "code");
      const cookieState = uniqueCookieValue(req, OAUTH_COOKIE);
      clearCookie(res, OAUTH_COOKIE);

      if (!state || !cookieState || state !== cookieState) {
        sendJson(res, 400, { error: "Zalo login state validation failed" });
        return;
      }
      const authorization = options.store.consumePending(state, now());
      if (!authorization || now() - authorization.createdAt > OAUTH_TTL_MS) {
        sendJson(res, 400, { error: "Zalo login request expired or already used" });
        return;
      }
      // OAuth providers return the authorization code and state, not the
      // original PKCE challenge. The verifier remains server-side and is sent
      // to the token endpoint by exchangeAuthorizationCode.
      if (
        !code ||
        code.length > 4096 ||
        url.searchParams.has("error")
      ) {
        sendJson(res, 400, { error: "Zalo login was not authorized" });
        return;
      }

      try {
        const profile = await options.oauth.exchangeAuthorizationCode(
          code,
          authorization.verifier,
        );
        if (authorization.pairingDigest) {
          const paired = options.store.completeQrPairing(
            authorization.pairingDigest,
            Object.freeze({
              ...profile,
              pictureUrl: safePictureUrl(profile.pictureUrl),
            }),
            now(),
          );
          if (!paired) {
            sendJson(res, 410, { error: "Zalo QR pairing expired or was already used" });
            return;
          }
          res.statusCode = 302;
          res.setHeader("Location", options.callbackOrigin + "/?zalo_pair=complete");
          res.end();
          return;
        }
        // Switching Zalo accounts must not leave the previous Founder identity
        // authenticated in the same browser. Revoke before issuing the new
        // Zalo session; if revocation is unavailable or fails, fail closed.
        const previousFounderCookies = cookieValues(req, FOUNDER_SESSION_COOKIE);
        if (previousFounderCookies.length > 1) {
          throw new Error("Ambiguous Founder session cookie");
        }
        if (previousFounderCookies.length === 1) {
          const previousFounderToken = previousFounderCookies[0];
          if (!/^[a-f0-9]{64}$/.test(previousFounderToken) ||
              !options.stepUp?.revokeFounderSession) {
            throw new Error("Previous Founder session cannot be safely revoked");
          }
          await options.stepUp.revokeFounderSession(previousFounderToken);
          clearCookie(res, FOUNDER_SESSION_COOKIE);
        }
        const sessionToken = randomBytes(32).toString("base64url");
        options.store.createSession(sha256(sessionToken), Object.freeze({
          ...profile,
          pictureUrl: safePictureUrl(profile.pictureUrl),
        }), now() + SESSION_TTL_MS);
        setCookie(res, SESSION_COOKIE, sessionToken, Math.ceil(SESSION_TTL_MS / 1000));
        res.statusCode = 302;
        res.setHeader("Location", options.callbackOrigin + "/");
        res.end();
      } catch {
        sendJson(res, 502, { error: "Zalo sign-in could not be completed" });
      }
      return;
    }

    if (url.pathname === ZALO_AUTH_FOUNDER_STEP_UP_PATH) {
      if (!options.stepUp) {
        sendJson(res, 404, { error: "Not Found" });
        return;
      }
      if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        sendJson(res, 405, { error: "Method Not Allowed" });
        return;
      }
      if (!isAllowedOrigin(req.headers.origin, options.allowedOrigins) ||
          (req.headers["sec-fetch-site"] !== undefined && req.headers["sec-fetch-site"] !== "same-origin")) {
        sendJson(res, 403, { error: "Same-origin request required" });
        return;
      }
      if ((req.headers["content-type"] ?? "").split(";")[0].trim().toLowerCase() !== "application/json") {
        sendJson(res, 415, { error: "JSON content type required" });
        return;
      }
      const body = await readJsonBody(req);
      if (typeof body !== "object" || body === null || Array.isArray(body) ||
          Object.keys(body).join("|") !== "secret" ||
          typeof (body as Record<string, unknown>).secret !== "string" ||
          Buffer.byteLength((body as Record<string, string>).secret, "utf8") < 12 ||
          Buffer.byteLength((body as Record<string, string>).secret, "utf8") > 1024) {
        sendJson(res, 400, { error: "Invalid step-up request" });
        return;
      }
      const sessionToken = uniqueCookieValue(req, SESSION_COOKIE);
      if (!sessionToken || !/^[A-Za-z0-9_-]{43}$/.test(sessionToken)) {
        sendJson(res, 401, { error: "Zalo session required" });
        return;
      }
      const sessionDigest = sha256(sessionToken);
      const zaloProfile = options.store.getSession(sessionDigest, now());
      if (!zaloProfile) {
        sendJson(res, 401, { error: "Zalo session required" });
        return;
      }
      const rateKey = sha256(zaloProfile.id + ":link");
      const reservation = beginStepUpAttempt(rateKey, now());
      if (!reservation.reservationId) {
        res.setHeader("Retry-After", String(reservation.retryAfter ?? 1));
        sendJson(res, 429, { error: "Founder identity-link flow temporarily locked after repeated failures" });
        return;
      }
      const reservationId = reservation.reservationId;
      const secret = (body as Record<string, string>).secret;
      let proof: string | null;
      try {
        proof = await options.stepUp.requestProof(secret, sessionDigest);
      } catch (error) {
        finishStepUpAttempt(reservationId, rateKey, false);
        throw error;
      }
      if (!proof) {
        finishStepUpAttempt(reservationId, rateKey, true);
        sendJson(res, 401, { error: "Founder step-up authentication failed" });
        return;
      }
      // Logout or expiry may race the server-to-server exchange. Revalidate
      // before consuming the proof and once more after asynchronous verification.
      if (!options.store.getSession(sessionDigest, now())) {
        finishStepUpAttempt(reservationId, rateKey, false);
        sendJson(res, 401, { error: "Zalo session required" });
        return;
      }
      let identityId: string | null;
      try {
        identityId = await options.stepUp.adapter.verify(proof, sessionDigest);
      } catch (error) {
        finishStepUpAttempt(reservationId, rateKey, false);
        throw error;
      }
      const verifiedZaloProfile = options.store.getSession(sessionDigest, now());
      if (!identityId || !verifiedZaloProfile) {
        if (verifiedZaloProfile) finishStepUpAttempt(reservationId, rateKey, true);
        else finishStepUpAttempt(reservationId, rateKey, false);
        sendJson(res, 401, { error: "Founder step-up proof rejected" });
        return;
      }
      let linkResult: "linked" | "already-linked" | "conflict";
      try {
        linkResult = options.store.linkFounderIdentity(
          verifiedZaloProfile.id,
          identityId,
          now(),
        );
      } catch (error) {
        finishStepUpAttempt(reservationId, rateKey, false);
        throw error;
      }
      if (linkResult === "conflict") {
        finishStepUpAttempt(reservationId, rateKey, true);
        sendJson(res, 409, { error: "Zalo and Founder identities are already linked differently" });
        return;
      }
      clearStepUpFailures(rateKey);
      finishStepUpAttempt(reservationId, rateKey, false);
      sendJson(res, 200, { linked: true, alreadyLinked: linkResult === "already-linked" });
      return;
    }

    if (url.pathname === ZALO_AUTH_FOUNDER_LOGIN_PATH) {
      if (!options.stepUp?.requestFounderSession) {
        sendJson(res, 404, { error: "Founder linked login is not configured" });
        return;
      }
      if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        sendJson(res, 405, { error: "Method Not Allowed" });
        return;
      }
      if (!isAllowedOrigin(req.headers.origin, options.allowedOrigins) ||
          (req.headers["sec-fetch-site"] !== undefined && req.headers["sec-fetch-site"] !== "same-origin")) {
        sendJson(res, 403, { error: "Same-origin request required" });
        return;
      }
      if (req.headers["transfer-encoding"] !== undefined ||
          (req.headers["content-length"] !== undefined && Number(req.headers["content-length"]) !== 0)) {
        req.resume();
        sendJson(res, 400, { error: "Request body is not allowed" });
        return;
      }
      const sessionToken = uniqueCookieValue(req, SESSION_COOKIE);
      if (!sessionToken || !/^[A-Za-z0-9_-]{43}$/.test(sessionToken)) {
        sendJson(res, 401, { error: "Zalo session required" });
        return;
      }
      const sessionDigest = sha256(sessionToken);
      const profile = options.store.getSession(sessionDigest, now());
      if (!profile) {
        sendJson(res, 401, { error: "Zalo session required" });
        return;
      }
      const founderIdentityId = options.store.getLinkedFounderIdentity(profile.id);
      if (!founderIdentityId) {
        sendJson(res, 409, { error: "Zalo account is not linked to Founder" });
        return;
      }
      const rateKey = sha256(profile.id + ":login");
      const reservation = beginStepUpAttempt(rateKey, now());
      if (!reservation.reservationId) {
        res.setHeader("Retry-After", String(reservation.retryAfter ?? 1));
        sendJson(res, 429, { error: "Founder linked-login flow temporarily locked after repeated failures" });
        return;
      }
      const reservationId = reservation.reservationId;
      let founderSessionToken: string | null;
      try {
        founderSessionToken = await options.stepUp.requestFounderSession(profile.id, founderIdentityId);
      } catch (error) {
        finishStepUpAttempt(reservationId, rateKey, false);
        throw error;
      }
      // The Zalo session and durable mapping must still exist after the server exchange.
      if (!founderSessionToken || !/^[a-f0-9]{64}$/.test(founderSessionToken)) {
        finishStepUpAttempt(reservationId, rateKey, true);
        sendJson(res, 401, { error: "Founder linked login could not be completed" });
        return;
      }
      if (!options.store.getSession(sessionDigest, now()) ||
          options.store.getLinkedFounderIdentity(profile.id) !== founderIdentityId) {
        try {
          await options.stepUp.revokeFounderSession?.(founderSessionToken);
        } catch {
          // The session is never exposed to the browser after a Zalo-session race.
        }
        finishStepUpAttempt(reservationId, rateKey, false);
        sendJson(res, 401, { error: "Founder linked login could not be completed" });
        return;
      }
      appendCookie(res,
        `${FOUNDER_SESSION_COOKIE}=${founderSessionToken}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800`);
      clearStepUpFailures(rateKey);
      finishStepUpAttempt(reservationId, rateKey, false);
      sendJson(res, 200, { authenticated: true, founderLinked: true });
      return;
    }

    if (url.pathname === ZALO_AUTH_SESSION_PATH && req.method === "GET") {
      const token = uniqueCookieValue(req, SESSION_COOKIE);
      const record = token ? options.store.getSession(sha256(token), now()) : null;
      const founderSessionToken = uniqueCookieValue(req, FOUNDER_SESSION_COOKIE);
      const revokeOrphanedFounderSession = async () => {
        if (!founderSessionToken) return;
        try {
          await options.stepUp?.revokeFounderSession?.(founderSessionToken);
        } catch {
          // The browser bridge also requires a live linked Zalo session.
        }
        clearCookie(res, FOUNDER_SESSION_COOKIE);
      };
      if (!record) {
        await revokeOrphanedFounderSession();
        sendJson(res, 200, { authenticated: false, user: null });
        return;
      }
      const founderLinked = options.store.getLinkedFounderIdentity(record.id) !== null;
      if (!founderLinked) await revokeOrphanedFounderSession();
      sendJson(res, 200, {
        authenticated: true,
        founderLinked,
        user: {
          id: record.id,
          name: record.name,
          pictureUrl: record.pictureUrl,
          isSensitive: record.isSensitive,
        },
      });
      return;
    }

    if (url.pathname === ZALO_AUTH_LOGOUT_PATH && req.method === "POST") {
      if (!isAllowedOrigin(req.headers.origin, options.allowedOrigins)) {
        sendJson(res, 403, { error: "Origin is not allowed" });
        return;
      }
      const token = uniqueCookieValue(req, SESSION_COOKIE);
      const founderCookieValues = cookieValues(req, FOUNDER_SESSION_COOKIE);
      const founderSessionToken = founderCookieValues.length === 1
        ? founderCookieValues[0]
        : null;
      let founderRevoked = founderCookieValues.length === 0;
      if (founderCookieValues.length > 0) {
        if (founderSessionToken && /^[a-f0-9]{64}$/.test(founderSessionToken) &&
            options.stepUp?.revokeFounderSession) {
          try {
            await options.stepUp.revokeFounderSession(founderSessionToken);
            founderRevoked = true;
          } catch {
            // Zalo is still revoked below, but Founder revocation remains
            // explicitly unconfirmed until the remote service verifies it.
            founderRevoked = false;
          }
        } else {
          founderRevoked = false;
        }
      }
      if (token) options.store.deleteSession(sha256(token));
      clearCookie(res, SESSION_COOKIE);
      clearCookie(res, FOUNDER_SESSION_COOKIE);
      sendJson(res, 200, { authenticated: false, founderRevoked });
      return;
    }

    if (
      [ZALO_AUTH_LOGIN_PATH, ZALO_AUTH_CALLBACK_PATH, ZALO_AUTH_SESSION_PATH, ZALO_AUTH_LOGOUT_PATH,
        ZALO_QR_PAIRING_CREATE_PATH, ZALO_QR_PAIRING_STATUS_PATH, ZALO_QR_PAIRING_START_PATH]
        .includes(url.pathname)
    ) {
      res.setHeader("Allow",
        [ZALO_AUTH_LOGOUT_PATH, ZALO_QR_PAIRING_CREATE_PATH].includes(url.pathname) ? "POST" : "GET");
      sendJson(res, 405, { error: "Method Not Allowed" });
      return;
    }

      sendJson(res, 404, { error: "Not Found" });
    } catch {
      if (!res.headersSent) {
        sendJson(res, 503, { error: "Zalo authentication service is temporarily unavailable" });
      } else if (!res.writableEnded) {
        res.destroy();
      }
    }
  });
}
