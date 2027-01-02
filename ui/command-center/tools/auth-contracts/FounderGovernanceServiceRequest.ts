import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const FOUNDER_GOVERNANCE_SERVICE_PATH =
  "/__mysticos/founder-auth/governance-service";
export const FOUNDER_GOVERNANCE_SERVICE_TIMESTAMP_HEADER =
  "x-mysticos-governance-timestamp";
export const FOUNDER_GOVERNANCE_SERVICE_NONCE_HEADER =
  "x-mysticos-governance-nonce";
export const FOUNDER_GOVERNANCE_SERVICE_SIGNATURE_HEADER =
  "x-mysticos-governance-signature";
export const FOUNDER_GOVERNANCE_SERVICE_MAX_SKEW_MS = 60_000;

function validateSigningInputs(
  key: Uint8Array,
  method: string,
  path: string,
  timestamp: number,
  nonce: string,
  body: string,
): void {
  if (
    key.byteLength < 32 ||
    !/^[A-Z]{1,16}$/.test(method) ||
    !/^\/[A-Za-z0-9/_-]{1,200}$/.test(path) ||
    !Number.isSafeInteger(timestamp) ||
    timestamp < 0 ||
    !/^[a-f0-9]{64}$/.test(nonce) ||
    typeof body !== "string"
  ) {
    throw new Error("Invalid Founder governance service request parameters");
  }
}

function requestMessage(
  method: string,
  path: string,
  timestamp: string,
  nonce: string,
  body: string,
): string {
  const bodyDigest = createHash("sha256").update(body, "utf8").digest("hex");
  return [method, path, timestamp, nonce, bodyDigest].join("\n");
}

export function signFounderGovernanceServiceRequest(
  key: Uint8Array,
  method: string,
  path: string,
  timestamp: number,
  nonce: string,
  body: string,
): string {
  validateSigningInputs(key, method, path, timestamp, nonce, body);

  return createHmac("sha256", key)
    .update(
      requestMessage(method, path, String(timestamp), nonce, body),
      "utf8",
    )
    .digest("base64url");
}

export function verifyFounderGovernanceServiceRequest(
  key: Uint8Array,
  method: string,
  path: string,
  timestampHeader: string | undefined,
  nonce: string | undefined,
  signature: string | undefined,
  body: string,
  now: number,
): boolean {
  if (
    key.byteLength < 32 ||
    !/^[A-Z]{1,16}$/.test(method) ||
    !/^\/[A-Za-z0-9/_-]{1,200}$/.test(path) ||
    !timestampHeader ||
    !/^(0|[1-9][0-9]{0,15})$/.test(timestampHeader) ||
    !nonce ||
    !/^[a-f0-9]{64}$/.test(nonce) ||
    !signature ||
    !/^[A-Za-z0-9_-]{43}$/.test(signature) ||
    typeof body !== "string" ||
    !Number.isSafeInteger(now) ||
    now < 0
  ) {
    return false;
  }

  const timestamp = Number(timestampHeader);
  if (
    !Number.isSafeInteger(timestamp) ||
    Math.abs(now - timestamp) > FOUNDER_GOVERNANCE_SERVICE_MAX_SKEW_MS
  ) {
    return false;
  }

  const expected = Buffer.from(
    signFounderGovernanceServiceRequest(
      key,
      method,
      path,
      timestamp,
      nonce,
      body,
    ),
    "base64url",
  );
  const supplied = Buffer.from(signature, "base64url");

  return (
    supplied.toString("base64url") === signature &&
    supplied.byteLength === expected.byteLength &&
    timingSafeEqual(supplied, expected)
  );
}
