import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";
import { handleLocalServiceHealth } from "../service-health/LocalServiceHealth.js";
import { isIP } from "node:net";
import type { FounderAuthenticationSessionService } from "./FounderAuthenticationSessionService.js";
import type { FounderStepUpProofIssuer } from "./FounderStepUpProofIssuer.js";
import type { FounderStepUpServiceNonceStore } from "./SqliteFounderStepUpServiceNonceStore.js";
import {
  FOUNDER_STEP_UP_SERVICE_PATH,
  FOUNDER_STEP_UP_SERVICE_MAX_SKEW_MS,
  FOUNDER_STEP_UP_SERVICE_TIMESTAMP_HEADER,
  FOUNDER_STEP_UP_SERVICE_NONCE_HEADER,
  FOUNDER_STEP_UP_SERVICE_SIGNATURE_HEADER,
  verifyFounderStepUpServiceRequest,
} from "../auth-contracts/FounderStepUpServiceRequest.js";

export const FOUNDER_AUTH_LOGIN_PATH = "/__mysticos/founder-auth/login";
export const FOUNDER_AUTH_SESSION_PATH = "/__mysticos/founder-auth/session";
export const FOUNDER_AUTH_LOGOUT_PATH = "/__mysticos/founder-auth/logout";
export const FOUNDER_AUTH_ZALO_STEP_UP_PATH = FOUNDER_STEP_UP_SERVICE_PATH;
export const FOUNDER_AUTH_ZALO_LOGIN_PATH =
  "/__mysticos/founder-auth/zalo-login";
export const FOUNDER_AUTH_COOKIE = "__Host-mysticos_founder_session";
export const MAX_FOUNDER_AUTH_REQUEST_BYTES = 2 * 1024;

export interface FounderAuthenticationHttpHandlerOptions {
  readonly sessions: Pick<
    FounderAuthenticationSessionService,
    "login" | "loginWithLinkedIdentity" | "resolve" | "revoke"
  >;
  readonly allowedOrigins: ReadonlySet<string>;
  /** Exact socket peer addresses of the reverse proxy. Never populated from forwarded headers. */
  readonly trustedProxyAddresses: ReadonlySet<string>;
  /** Enabled only for the authenticated Zalo server-to-server caller. */
  readonly stepUpIssuer?: Pick<
    FounderStepUpProofIssuer,
    "issueForZaloAccountLink"
  >;
  readonly stepUpServiceKey?: Uint8Array;
  readonly stepUpNonces?: Pick<FounderStepUpServiceNonceStore, "consumeOnce">;
  readonly now?: () => number;
  /** True only after required stores and handlers have initialized. */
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

function normalizeAddress(address: string | undefined): string | null {
  if (!address) return null;
  const normalized = address.startsWith("::ffff:") ? address.slice(7) : address;
  return isIP(normalized) ? normalized : null;
}

function isAllowedOrigin(
  value: string | undefined,
  allowed: ReadonlySet<string>,
): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return (
      parsed.origin === value &&
      parsed.pathname === "/" &&
      !parsed.search &&
      !parsed.hash &&
      !parsed.username &&
      !parsed.password &&
      allowed.has(parsed.origin)
    );
  } catch {
    return false;
  }
}

function readCookie(req: IncomingMessage): string | null {
  const header = req.headers.cookie;
  if (!header) return null;
  const matches = header
    .split(";")
    .map((part) => part.trim())
    .filter((part) => part.startsWith(`${FOUNDER_AUTH_COOKIE}=`));
  if (matches.length !== 1) return null;
  const value = matches[0].slice(FOUNDER_AUTH_COOKIE.length + 1);
  return /^[a-f0-9]{64}$/.test(value) ? value : null;
}

async function readJson(req: IncomingMessage): Promise<unknown | null> {
  const declared = req.headers["content-length"];
  if (declared !== undefined) {
    const length = Number(declared);
    if (
      !Number.isSafeInteger(length) ||
      length < 0 ||
      length > MAX_FOUNDER_AUTH_REQUEST_BYTES
    ) {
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
    if (size > MAX_FOUNDER_AUTH_REQUEST_BYTES) {
      oversized = true;
      chunks.length = 0;
      // Keep consuming without retaining bytes so the request can be rejected
      // cleanly while memory use stays bounded for chunked transfer bodies.
      continue;
    }
    if (!oversized) chunks.push(part);
  }
  if (oversized || size === 0) return null;
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasUnexpectedBody(req: IncomingMessage): boolean {
  if (req.headers["transfer-encoding"] !== undefined) return true;
  const length = req.headers["content-length"];
  return length !== undefined && Number(length) !== 0;
}

function setSessionCookie(res: ServerResponse, token: string): void {
  res.setHeader(
    "Set-Cookie",
    `${FOUNDER_AUTH_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict`,
  );
}

function clearSessionCookie(res: ServerResponse): void {
  res.setHeader(
    "Set-Cookie",
    `${FOUNDER_AUTH_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`,
  );
}

/**
 * Node-only handler. The server must bind to loopback and the trusted proxy
 * allowlist must contain exact socket peer IPs. Forwarded headers are ignored.
 * This handler issues authenticated Founder identity only, never recovery authority.
 */
export function createFounderAuthenticationHttpServer(
  options: FounderAuthenticationHttpHandlerOptions,
) {
  if (
    options.allowedOrigins.size === 0 ||
    options.trustedProxyAddresses.size === 0
  ) {
    throw new Error(
      "Founder auth requires allowed origins and trusted proxy addresses",
    );
  }
  for (const address of options.trustedProxyAddresses) {
    if (normalizeAddress(address) !== address) {
      throw new Error("Trusted proxy addresses must be normalized IP literals");
    }
  }

  if (
    (options.stepUpIssuer &&
      (!options.stepUpServiceKey || !options.stepUpNonces)) ||
    (!options.stepUpIssuer &&
      (options.stepUpServiceKey || options.stepUpNonces))
  ) {
    throw new Error(
      "Founder step-up issuer and service key must be configured together",
    );
  }
  if (options.stepUpServiceKey && options.stepUpServiceKey.byteLength < 32) {
    throw new Error(
      "Founder step-up service key must contain at least 32 bytes",
    );
  }
  const now = options.now ?? Date.now;

  return createServer(async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("Vary", "Origin, Cookie");

    if (handleLocalServiceHealth(req, res, options.isReady ?? (() => false)))
      return;

    const peer = normalizeAddress(req.socket.remoteAddress);
    if (!peer || !options.trustedProxyAddresses.has(peer)) {
      sendJson(res, 403, { error: "Trusted reverse proxy required" });
      return;
    }

    // Accept only exact origin-form route targets. URL() normalizes dot segments,
    // backslashes, and absolute-form targets, which must not alias an auth route.
    const target = req.url;
    if (
      !target ||
      !target.startsWith("/") ||
      target.startsWith("//") ||
      target.includes("\\")
    ) {
      sendJson(res, 400, { error: "Invalid request target" });
      return;
    }
    const isStepUpServiceRoute = target === FOUNDER_AUTH_ZALO_STEP_UP_PATH;
    const isZaloLoginServiceRoute = target === FOUNDER_AUTH_ZALO_LOGIN_PATH;
    if (
      ![
        FOUNDER_AUTH_LOGIN_PATH,
        FOUNDER_AUTH_SESSION_PATH,
        FOUNDER_AUTH_LOGOUT_PATH,
      ].includes(target) &&
      !(
        isStepUpServiceRoute &&
        options.stepUpIssuer &&
        options.stepUpServiceKey
      ) &&
      !(
        isZaloLoginServiceRoute &&
        options.stepUpServiceKey &&
        options.stepUpNonces
      )
    ) {
      sendJson(res, 404, { error: "Not Found" });
      return;
    }

    const path = target;
    if (isZaloLoginServiceRoute) {
      if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        sendJson(res, 405, { error: "Method Not Allowed" });
        return;
      }
      if (
        (req.headers["content-type"] ?? "")
          .split(";")[0]
          .trim()
          .toLowerCase() !== "application/json"
      ) {
        sendJson(res, 415, { error: "JSON content type required" });
        return;
      }
      const body = await readJson(req);
      if (
        !isRecord(body) ||
        Object.keys(body).sort().join("|") !== "founderIdentityId|zaloUserId" ||
        typeof body.founderIdentityId !== "string" ||
        body.founderIdentityId.length === 0 ||
        body.founderIdentityId.length > 128 ||
        body.founderIdentityId.trim() !== body.founderIdentityId ||
        typeof body.zaloUserId !== "string" ||
        body.zaloUserId.length === 0 ||
        body.zaloUserId.length > 128 ||
        body.zaloUserId.trim() !== body.zaloUserId
      ) {
        sendJson(res, 400, { error: "Invalid Zalo linked-login request" });
        return;
      }
      const timestamp = req.headers[FOUNDER_STEP_UP_SERVICE_TIMESTAMP_HEADER];
      const nonce = req.headers[FOUNDER_STEP_UP_SERVICE_NONCE_HEADER];
      const signature = req.headers[FOUNDER_STEP_UP_SERVICE_SIGNATURE_HEADER];
      const canonicalBody = JSON.stringify({
        founderIdentityId: body.founderIdentityId,
        zaloUserId: body.zaloUserId,
      });
      if (
        typeof timestamp !== "string" ||
        typeof nonce !== "string" ||
        typeof signature !== "string" ||
        !verifyFounderStepUpServiceRequest(
          options.stepUpServiceKey!,
          "POST",
          FOUNDER_AUTH_ZALO_LOGIN_PATH,
          timestamp,
          nonce,
          signature,
          canonicalBody,
          now(),
        )
      ) {
        sendJson(res, 401, { error: "Zalo service authentication failed" });
        return;
      }
      const timestampMs = Number(timestamp);
      let nonceAccepted: boolean;
      try {
        nonceAccepted = options.stepUpNonces!.consumeOnce(
          nonce,
          timestampMs + FOUNDER_STEP_UP_SERVICE_MAX_SKEW_MS,
          now(),
        );
      } catch {
        sendJson(res, 503, {
          error: "Zalo login replay protection unavailable",
        });
        return;
      }
      if (!nonceAccepted) {
        sendJson(res, 401, { error: "Zalo login request replay rejected" });
        return;
      }
      let token: string | null;
      try {
        token = await options.sessions.loginWithLinkedIdentity(
          body.founderIdentityId,
        );
      } catch {
        sendJson(res, 503, {
          error: "Founder linked login is temporarily unavailable",
        });
        return;
      }
      if (!token) {
        sendJson(res, 401, {
          error: "Linked Founder identity is not eligible for login",
        });
        return;
      }
      sendJson(res, 200, { sessionToken: token });
      return;
    }

    if (isStepUpServiceRoute) {
      if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        sendJson(res, 405, { error: "Method Not Allowed" });
        return;
      }
      if (
        (req.headers["content-type"] ?? "")
          .split(";")[0]
          .trim()
          .toLowerCase() !== "application/json"
      ) {
        sendJson(res, 415, { error: "JSON content type required" });
        return;
      }
      const body = await readJson(req);
      if (
        !isRecord(body) ||
        Object.keys(body).sort().join("|") !== "secret|zaloSessionDigest" ||
        typeof body.secret !== "string" ||
        Buffer.byteLength(body.secret, "utf8") < 12 ||
        Buffer.byteLength(body.secret, "utf8") > 1024 ||
        typeof body.zaloSessionDigest !== "string" ||
        !/^[a-f0-9]{64}$/.test(body.zaloSessionDigest)
      ) {
        sendJson(res, 400, { error: "Invalid step-up request" });
        return;
      }
      const timestamp = req.headers[FOUNDER_STEP_UP_SERVICE_TIMESTAMP_HEADER];
      const nonce = req.headers[FOUNDER_STEP_UP_SERVICE_NONCE_HEADER];
      const signature = req.headers[FOUNDER_STEP_UP_SERVICE_SIGNATURE_HEADER];
      const canonicalBody = JSON.stringify({
        secret: body.secret,
        zaloSessionDigest: body.zaloSessionDigest,
      });
      if (
        typeof timestamp !== "string" ||
        typeof nonce !== "string" ||
        typeof signature !== "string" ||
        !verifyFounderStepUpServiceRequest(
          options.stepUpServiceKey!,
          "POST",
          FOUNDER_AUTH_ZALO_STEP_UP_PATH,
          timestamp,
          nonce,
          signature,
          canonicalBody,
          now(),
        )
      ) {
        sendJson(res, 401, { error: "Service authentication failed" });
        return;
      }
      const timestampMs = Number(timestamp);
      let nonceAccepted: boolean;
      try {
        nonceAccepted = options.stepUpNonces!.consumeOnce(
          nonce,
          timestampMs + FOUNDER_STEP_UP_SERVICE_MAX_SKEW_MS,
          now(),
        );
      } catch {
        sendJson(res, 503, { error: "Service replay protection unavailable" });
        return;
      }
      if (!nonceAccepted) {
        sendJson(res, 401, { error: "Service request replay rejected" });
        return;
      }
      const proof = await options.stepUpIssuer!.issueForZaloAccountLink(
        body.secret,
        `zalo-step-up:${peer}`,
        body.zaloSessionDigest,
      );
      if (!proof) {
        sendJson(res, 401, { error: "Founder step-up authentication failed" });
        return;
      }
      sendJson(res, 200, { proof });
      return;
    }

    const origin = req.headers.origin;
    const fetchSite = req.headers["sec-fetch-site"];
    if (fetchSite !== undefined && fetchSite !== "same-origin") {
      sendJson(res, 403, { error: "Same-origin request required" });
      return;
    }
    if (!isAllowedOrigin(origin, options.allowedOrigins)) {
      sendJson(res, 403, { error: "Origin is not allowed" });
      return;
    }

    if (path === FOUNDER_AUTH_SESSION_PATH) {
      if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        sendJson(res, 405, { error: "Method Not Allowed" });
        return;
      }
      if (hasUnexpectedBody(req)) {
        req.resume();
        sendJson(res, 400, { error: "Request body is not allowed" });
        return;
      }
      const token = readCookie(req);
      const session = token ? await options.sessions.resolve(token) : null;
      if (!session) {
        sendJson(res, 401, { authenticated: false });
        return;
      }
      sendJson(res, 200, {
        authenticated: true,
        founderId: session.founderId,
        authenticatedAt: session.authenticatedAt,
        lastActiveAt: session.lastActiveAt,
      });
      return;
    }

    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      sendJson(res, 405, { error: "Method Not Allowed" });
      return;
    }

    if (path === FOUNDER_AUTH_LOGIN_PATH) {
      if (
        (req.headers["content-type"] ?? "")
          .split(";")[0]
          .trim()
          .toLowerCase() !== "application/json"
      ) {
        sendJson(res, 415, { error: "JSON content type required" });
        return;
      }
      const body = await readJson(req);
      if (
        !isRecord(body) ||
        Object.keys(body).length !== 1 ||
        typeof body.secret !== "string" ||
        Buffer.byteLength(body.secret, "utf8") < 12 ||
        Buffer.byteLength(body.secret, "utf8") > 1024
      ) {
        sendJson(res, 400, { error: "Invalid login request" });
        return;
      }
      const token = await options.sessions.login(body.secret, peer);
      if (!token) {
        sendJson(res, 401, { error: "Authentication failed" });
        return;
      }
      setSessionCookie(res, token);
      sendJson(res, 200, { authenticated: true });
      return;
    }

    if (hasUnexpectedBody(req)) {
      req.resume();
      sendJson(res, 400, { error: "Request body is not allowed" });
      return;
    }
    const cookieHeader = req.headers.cookie;
    const hasFounderCookie = Boolean(
      cookieHeader
        ?.split(";")
        .some((part) => part.trim().startsWith(`${FOUNDER_AUTH_COOKIE}=`)),
    );
    const token = readCookie(req);
    if (hasFounderCookie && !token) {
      sendJson(res, 400, { authenticated: false, revoked: false });
      return;
    }
    let revoked = !hasFounderCookie;
    if (token) {
      try {
        options.sessions.revoke(token);
        // A successful revoke call is not enough: independently resolve the
        // same bearer token and confirm it no longer authenticates.
        const remainingSession = await options.sessions.resolve(token);
        revoked = remainingSession === null;
      } catch {
        sendJson(res, 503, { authenticated: false, revoked: false });
        return;
      }
      if (!revoked) {
        sendJson(res, 503, { authenticated: false, revoked: false });
        return;
      }
    }
    clearSessionCookie(res);
    sendJson(res, 200, { authenticated: false, revoked });
  });
}
