import {
  authenticateDeviceRequest,
} from "./authenticateDeviceRequest";
import type { ChallengeD1Database } from "./challengeStore";

export const MAX_PROTECTED_REQUEST_BODY_BYTES = 256 * 1024;

export const PROTECTED_REQUEST_HEADERS = {
  deviceId: "x-mysticos-device-id",
  challengeId: "x-mysticos-challenge-id",
  timestamp: "x-mysticos-timestamp",
  nonce: "x-mysticos-nonce",
  signature: "x-mysticos-signature",
} as const;

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const NONCE_BASE64URL = /^[A-Za-z0-9_-]{43}$/;
const SIGNATURE_BASE64URL = /^[A-Za-z0-9_-]{86}$/;
const ALLOWED_TARGETS = new Map<string, string>([
  ["POST /v1/sync/push", "POST"],
  ["GET /v1/sync/pull", "GET"],
]);

export interface AuthenticatedProtectedRequest {
  deviceId: string;
  method: string;
  pathAndQuery: string;
  bodySha256Hex: string;
  rawBody: Uint8Array;
}

export type ProtectedRequestResult =
  | { ok: true; request: AuthenticatedProtectedRequest }
  | {
      ok: false;
      status: 400 | 401 | 413 | 415 | 503;
      code: string;
      message: string;
      retryable: boolean;
    };

function failure(
  status: 400 | 401 | 413 | 415 | 503,
  code: string,
  message: string,
  retryable = false,
): ProtectedRequestResult {
  return { ok: false, status, code, message, retryable };
}

function requiredHeader(headers: Headers, name: string): string | null {
  const value = headers.get(name);
  if (value === null || value.trim() === "" || value !== value.trim()) return null;
  return value;
}

async function readRawBody(request: Request): Promise<Uint8Array | null> {
  const declaredLength = request.headers.get("content-length");
  if (declaredLength !== null) {
    if (!/^\d+$/.test(declaredLength) || Number(declaredLength) > MAX_PROTECTED_REQUEST_BODY_BYTES) {
      return null;
    }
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
      if (total > MAX_PROTECTED_REQUEST_BODY_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const owned = new Uint8Array(bytes.byteLength);
  owned.set(bytes);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", owned.buffer);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * Authenticates a protected Push/Pull Request without mounting or dispatching it.
 * The returned rawBody is the exact byte sequence that downstream validation
 * must parse; callers must not re-read the consumed Request body.
 */
export async function authenticateProtectedRequest(
  request: Request,
  db: ChallengeD1Database,
  now?: Date,
): Promise<ProtectedRequestResult> {
  const method = request.method.toUpperCase();
  const url = new URL(request.url);
  const pathAndQuery = `${url.pathname}${url.search}`;

  if (url.username || url.password || ALLOWED_TARGETS.get(`${method} ${url.pathname}`) !== method) {
    return failure(400, "INVALID_TARGET", "Protected request target is not supported.");
  }

  if (method === "POST" &&
      request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return failure(415, "UNSUPPORTED_MEDIA_TYPE", "Content-Type must be application/json.");
  }

  const deviceId = requiredHeader(request.headers, PROTECTED_REQUEST_HEADERS.deviceId);
  const challengeId = requiredHeader(request.headers, PROTECTED_REQUEST_HEADERS.challengeId);
  const timestampText = requiredHeader(request.headers, PROTECTED_REQUEST_HEADERS.timestamp);
  const nonceBase64Url = requiredHeader(request.headers, PROTECTED_REQUEST_HEADERS.nonce);
  const signatureBase64Url = requiredHeader(request.headers, PROTECTED_REQUEST_HEADERS.signature);

  if (
    !deviceId || !UUID_V4.test(deviceId) ||
    !challengeId || !UUID_V4.test(challengeId) ||
    !timestampText || !/^[1-9]\d{0,11}$/.test(timestampText) ||
    !nonceBase64Url || !NONCE_BASE64URL.test(nonceBase64Url) ||
    !signatureBase64Url || !SIGNATURE_BASE64URL.test(signatureBase64Url)
  ) {
    return failure(401, "DEVICE_AUTH_REQUIRED", "Valid device authentication headers are required.");
  }

  const timestampUnixSeconds = Number(timestampText);
  if (!Number.isSafeInteger(timestampUnixSeconds)) {
    return failure(401, "DEVICE_AUTH_REQUIRED", "Valid device authentication headers are required.");
  }

  let rawBody: Uint8Array | null;
  try {
    rawBody = await readRawBody(request);
  } catch {
    return failure(400, "INVALID_REQUEST_BODY", "Protected request body could not be read.");
  }
  if (!rawBody) {
    return failure(413, "REQUEST_TOO_LARGE", "Protected request body exceeds the 256 KiB limit.");
  }
  if (method === "GET" && rawBody.byteLength !== 0) {
    return failure(400, "INVALID_REQUEST_BODY", "Pull requests must not contain a body.");
  }

  let bodySha256Hex: string;
  try {
    bodySha256Hex = await sha256Hex(rawBody);
  } catch {
    return failure(503, "HUB_UNAVAILABLE", "Device authentication is temporarily unavailable.", true);
  }

  let authenticated: boolean;
  try {
    authenticated = await authenticateDeviceRequest(db, {
      deviceId,
      method,
      pathAndQuery,
      timestampUnixSeconds,
      challengeId,
      nonceBase64Url,
      bodySha256Hex,
      signatureBase64Url,
      now,
    });
  } catch {
    return failure(503, "HUB_UNAVAILABLE", "Device authentication is temporarily unavailable.", true);
  }

  if (!authenticated) {
    return failure(401, "DEVICE_AUTH_REQUIRED", "Device authentication failed or the challenge is invalid.");
  }

  return {
    ok: true,
    request: { deviceId, method, pathAndQuery, bodySha256Hex, rawBody },
  };
}
