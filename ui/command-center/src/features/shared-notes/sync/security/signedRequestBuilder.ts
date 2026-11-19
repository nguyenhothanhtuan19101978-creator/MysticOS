import { canonicalizeDeviceRequest, sha256Hex } from "./canonicalRequest";

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const BASE64URL_32_BYTES = /^[A-Za-z0-9_-]{43}$/;
const MAX_BODY_BYTES = 256 * 1024;
const ALLOWED_TARGETS = new Set(["POST /v1/sync/push", "GET /v1/sync/pull"]);

export interface ChallengeRequestInput {
  /** Hub-issued approved device ID. Never pass LocalDeviceIdentity.localDeviceId. */
  readonly deviceId: string;
  readonly method: "POST" | "GET";
  readonly pathAndQuery: string;
  /** Exact bytes that will later be sent as the protected request body. */
  readonly body: Uint8Array;
}

export interface ChallengeRequestPayload {
  readonly schemaVersion: 1;
  readonly deviceId: string;
  readonly method: "POST" | "GET";
  readonly pathAndQuery: string;
  readonly bodySha256: string;
}

export interface IssuedDeviceChallenge {
  readonly challengeId: string;
  readonly nonce: string;
  readonly expiresAt: string;
}

export interface ProtectedRequestHeaderInput extends ChallengeRequestInput {
  readonly challenge: IssuedDeviceChallenge;
  readonly timestampUnixSeconds: number;
  readonly sign: (canonicalRequest: string) => Promise<Uint8Array>;
}

function validateTarget(method: string, pathAndQuery: string): void {
  if (pathAndQuery.length > 2048 || pathAndQuery.includes("\r") || pathAndQuery.includes("\n") || pathAndQuery.includes("#")) {
    throw new Error("Invalid protected request target.");
  }
  let target: URL;
  try {
    target = new URL(pathAndQuery, "https://mysticos.invalid");
  } catch {
    throw new Error("Invalid protected request target.");
  }
  if (target.origin !== "https://mysticos.invalid" ||
      target.username || target.password || target.hash ||
      `${target.pathname}${target.search}` !== pathAndQuery ||
      !ALLOWED_TARGETS.has(`${method} ${target.pathname}`)) {
    throw new Error("Protected request target is not allowed.");
  }
}

function validateCommon(input: ChallengeRequestInput): void {
  if (!UUID_V4.test(input.deviceId)) throw new Error("A Hub-issued device UUIDv4 is required.");
  validateTarget(input.method, input.pathAndQuery);
  const isUint8Array = Object.prototype.toString.call(input.body) === "[object Uint8Array]";
  if (!isUint8Array || input.body.byteLength > MAX_BODY_BYTES) {
    throw new Error("Protected request body is invalid or exceeds 256 KiB.");
  }
  if (input.method === "GET" && input.body.byteLength !== 0) {
    throw new Error("Pull requests must have an empty body.");
  }
  if (input.method === "POST" && input.body.byteLength === 0) {
    throw new Error("Push requests must contain a JSON body.");
  }
}

/** Creates the exact JSON body for POST /v1/devices/challenge; performs no network I/O. */
export async function createChallengeRequestPayload(
  input: ChallengeRequestInput,
): Promise<ChallengeRequestPayload> {
  validateCommon(input);
  return {
    schemaVersion: 1,
    deviceId: input.deviceId,
    method: input.method,
    pathAndQuery: input.pathAndQuery,
    bodySha256: await sha256Hex(input.body),
  };
}

function base64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

/**
 * Builds authentication headers after the caller has obtained a Hub challenge.
 * The caller must send the same method, target and body bytes used to obtain it.
 * This function signs locally and never performs fetch/network I/O.
 */
export async function buildProtectedRequestHeaders(
  input: ProtectedRequestHeaderInput,
): Promise<Readonly<Record<string, string>>> {
  validateCommon(input);
  const { challenge, timestampUnixSeconds } = input;
  if (!UUID_V4.test(challenge.challengeId) || !BASE64URL_32_BYTES.test(challenge.nonce)) {
    throw new Error("Issued challenge fields are malformed.");
  }
  const expiry = Date.parse(challenge.expiresAt);
  if (!Number.isFinite(expiry) || expiry <= timestampUnixSeconds * 1000) {
    throw new Error("Issued challenge has expired for this request timestamp.");
  }
  if (!Number.isSafeInteger(timestampUnixSeconds) || timestampUnixSeconds <= 0) {
    throw new Error("Request timestamp must be positive Unix seconds.");
  }

  const bodySha256Hex = await sha256Hex(input.body);
  const canonicalRequest = canonicalizeDeviceRequest({
    method: input.method,
    pathAndQuery: input.pathAndQuery,
    timestampUnixSeconds,
    challengeId: challenge.challengeId,
    nonceBase64Url: challenge.nonce,
    bodySha256Hex,
  });
  const signature = await input.sign(canonicalRequest);
  if (!(signature instanceof Uint8Array) || signature.byteLength !== 64) {
    throw new Error("Device signer must return a 64-byte P1363 ECDSA signature.");
  }
  return {
    "X-MysticOS-Device-Id": input.deviceId,
    "X-MysticOS-Challenge-Id": challenge.challengeId,
    "X-MysticOS-Timestamp": String(timestampUnixSeconds),
    "X-MysticOS-Nonce": challenge.nonce,
    "X-MysticOS-Signature": base64Url(signature),
  };
}
