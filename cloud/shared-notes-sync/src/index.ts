import { handleProtectedSyncRequest } from "./sync/httpHandlers";
import { parseStrictJson } from "./security/strictJson";
import {
  DeviceNotApprovedError,
  ChallengeRateLimitError,
  issueDeviceChallenge,
  pruneExpiredDeviceChallenges,
  type ChallengeD1Database,
} from "./security/challengeStore";

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
}

export interface D1Database extends ChallengeD1Database {
  prepare(query: string): D1PreparedStatement;
}

export interface Env {
  DB: D1Database;
  PILOT_MODE?: string;
  /**
   * Deliberately absent from wrangler.toml. The HTTP challenge route remains
   * unavailable unless a future, separately reviewed environment opts in.
   */
  CHALLENGE_ENDPOINT_ENABLED?: string;
  /** These opt-in gates are intentionally absent from wrangler.toml. */
  PUSH_ENDPOINT_ENABLED?: string;
  PULL_ENDPOINT_ENABLED?: string;
}

const MAX_CHALLENGE_BODY_BYTES = 4 * 1024;
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SHA256_HEX = /^[0-9a-f]{64}$/;
const ALLOWED_TARGETS = new Map<string, string>([
  ["POST /v1/sync/push", "POST"],
  ["GET /v1/sync/pull", "GET"],
]);

function json(body: unknown, status = 200, extraHeaders: HeadersInit = {}): Response {
  const headers = new Headers(extraHeaders);
  headers.set("content-type", "application/json; charset=utf-8");
  headers.set("cache-control", "no-store");
  return new Response(JSON.stringify(body), { status, headers });
}

function errorResponse(code: string, message: string, status: number, retryable = false, headers: HeadersInit = {}): Response {
  return json({
    schemaVersion: 1,
    error: { code, message, retryable },
  }, status, headers);
}

async function readBodyLimited(request: Request, limit: number): Promise<Uint8Array | null> {
  const declaredLength = request.headers.get("content-length");
  if (declaredLength !== null) {
    if (!/^\d+$/.test(declaredLength) || Number(declaredLength) > limit) return null;
  }
  if (!request.body) return new Uint8Array();

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > limit) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const result = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return result;
}

function isChallengeRequest(value: unknown): value is {
  schemaVersion: 1;
  deviceId: string;
  method: string;
  pathAndQuery: string;
  bodySha256: string;
} {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const body = value as Record<string, unknown>;
  const expectedKeys = ["schemaVersion", "deviceId", "method", "pathAndQuery", "bodySha256"];
  if (Object.keys(body).length !== expectedKeys.length || expectedKeys.some(key => !(key in body))) return false;
  return body.schemaVersion === 1
    && typeof body.deviceId === "string"
    && UUID_V4.test(body.deviceId)
    && typeof body.method === "string"
    && typeof body.pathAndQuery === "string"
    && typeof body.bodySha256 === "string"
    && SHA256_HEX.test(body.bodySha256);
}

function validateTarget(method: string, pathAndQuery: string, requestUrl: string): boolean {
  if (pathAndQuery.length > 2048 || /[\r\n#]/.test(pathAndQuery)) return false;
  let target: URL;
  try {
    target = new URL(pathAndQuery, requestUrl);
  } catch {
    return false;
  }
  if (target.origin !== new URL(requestUrl).origin || target.username || target.password || target.hash) return false;
  if (`${target.pathname}${target.search}` !== pathAndQuery) return false;
  return ALLOWED_TARGETS.get(`${method} ${target.pathname}`) === method;
}

async function handleChallenge(request: Request, env: Env): Promise<Response> {
  if (request.method !== "POST") {
    return errorResponse("METHOD_NOT_ALLOWED", "Use POST for this endpoint.", 405, false, { allow: "POST" });
  }
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return errorResponse("UNSUPPORTED_MEDIA_TYPE", "Content-Type must be application/json.", 415);
  }

  const rawBody = await readBodyLimited(request, MAX_CHALLENGE_BODY_BYTES);
  if (!rawBody) return errorResponse("REQUEST_TOO_LARGE", "Request body exceeds the 4 KiB limit.", 413);

  let parsed: unknown;
  try {
    parsed = parseStrictJson(new TextDecoder("utf-8", { fatal: true }).decode(rawBody));
  } catch {
    return errorResponse("INVALID_JSON", "Request body must be valid UTF-8 JSON.", 400);
  }
  if (!isChallengeRequest(parsed)) {
    return errorResponse("INVALID_CHALLENGE_REQUEST", "Challenge request does not match schema version 1.", 400);
  }
  if (!validateTarget(parsed.method, parsed.pathAndQuery, request.url)) {
    return errorResponse("INVALID_TARGET", "Only the documented sync Push and Pull targets are accepted.", 400);
  }

  try {
    const challenge = await issueDeviceChallenge(env.DB, {
      deviceId: parsed.deviceId,
      method: parsed.method,
      pathAndQuery: parsed.pathAndQuery,
      bodySha256Hex: parsed.bodySha256,
    });
    return json({
      schemaVersion: 1,
      challengeId: challenge.challengeId,
      nonce: challenge.nonceBase64Url,
      expiresAt: challenge.expiresAt,
    });
  } catch (error) {
    if (error instanceof DeviceNotApprovedError) {
      return errorResponse("DEVICE_NOT_APPROVED", "Device is not approved for this workspace.", 403);
    }
    if (error instanceof ChallengeRateLimitError) {
      return errorResponse("CHALLENGE_RATE_LIMITED", "Challenge issuance limit reached for this device.", 429, true, {
        "retry-after": "60",
      });
    }
    return errorResponse("CHALLENGE_UNAVAILABLE", "Challenge service is temporarily unavailable.", 503, true);
  }
}

export default {
  async scheduled(
    _controller: unknown,
    env: Env,
    ctx: { waitUntil(promise: Promise<unknown>): void },
  ): Promise<void> {
    ctx.waitUntil(pruneExpiredDeviceChallenges(env.DB));
  },

  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204 });

    if (url.pathname === "/v1/health" && request.method === "GET") {
      try {
        await env.DB.prepare("SELECT 1 AS ok").first();
        return json({
          schemaVersion: 1,
          service: "mysticos-shared-notes-sync",
          status: "ok",
          mode: env.PILOT_MODE === "synthetic" ? "synthetic-pilot" : "disabled",
          syncEnabled: false,
        });
      } catch {
        return json({
          schemaVersion: 1,
          service: "mysticos-shared-notes-sync",
          status: "degraded",
          syncEnabled: false,
        }, 503);
      }
    }

    if (url.pathname === "/v1/devices/challenge") {
      if (env.PILOT_MODE !== "synthetic" || env.CHALLENGE_ENDPOINT_ENABLED !== "true") {
        return errorResponse("HUB_ENDPOINT_NOT_ENABLED", "Challenge endpoint remains disabled pending edge abuse controls and security review.", 503);
      }
      return handleChallenge(request, env);
    }

    if (url.pathname === "/v1/sync/push") {
      if (env.PILOT_MODE !== "synthetic" || env.CHALLENGE_ENDPOINT_ENABLED !== "true" || env.PUSH_ENDPOINT_ENABLED !== "true") {
        return errorResponse("HUB_ENDPOINT_NOT_ENABLED", "Push endpoint remains disabled pending edge abuse controls and security review.", 503);
      }
      return handleProtectedSyncRequest(request, env);
    }

    if (url.pathname === "/v1/sync/pull") {
      if (env.PILOT_MODE !== "synthetic" || env.CHALLENGE_ENDPOINT_ENABLED !== "true" || env.PULL_ENDPOINT_ENABLED !== "true") {
        return errorResponse("HUB_ENDPOINT_NOT_ENABLED", "Pull endpoint remains disabled pending edge abuse controls and security review.", 503);
      }
      return handleProtectedSyncRequest(request, env);
    }

    if (url.pathname.startsWith("/v1/")) {
      return errorResponse("HUB_ENDPOINT_NOT_ENABLED", "Sync endpoints are disabled until device authentication and E2EE gates are verified.", 503);
    }

    return json({ schemaVersion: 1, error: { code: "RESOURCE_NOT_FOUND", message: "Not found", retryable: false } }, 404);
  },
};
