import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const FOUNDER_STEP_UP_SERVICE_PATH = "/__mysticos/founder-auth/zalo-step-up";
export const FOUNDER_STEP_UP_SERVICE_TIMESTAMP_HEADER = "x-mysticos-step-up-timestamp";
export const FOUNDER_STEP_UP_SERVICE_NONCE_HEADER = "x-mysticos-step-up-nonce";
export const FOUNDER_STEP_UP_SERVICE_SIGNATURE_HEADER = "x-mysticos-step-up-signature";
export const FOUNDER_STEP_UP_SERVICE_MAX_SKEW_MS = 60_000;

function requestMessage(method: string, path: string, timestamp: string, nonce: string, body: string): string {
  const bodyDigest = createHash("sha256").update(body, "utf8").digest("hex");
  return [method, path, timestamp, nonce, bodyDigest].join("\n");
}

export function signFounderStepUpServiceRequest(
  key: Uint8Array,
  method: string,
  path: string,
  timestamp: number,
  nonce: string,
  body: string,
): string {
  if (key.byteLength < 32 || !Number.isSafeInteger(timestamp) || timestamp < 0 ||
      !/^[a-f0-9]{64}$/.test(nonce)) {
    throw new Error("Invalid Founder step-up service request parameters");
  }
  return createHmac("sha256", key)
    .update(requestMessage(method, path, String(timestamp), nonce, body), "utf8")
    .digest("base64url");
}

export function verifyFounderStepUpServiceRequest(
  key: Uint8Array,
  method: string,
  path: string,
  timestampHeader: string | undefined,
  nonce: string | undefined,
  signature: string | undefined,
  body: string,
  now: number,
): boolean {
  if (key.byteLength < 32 || !timestampHeader || !/^[0-9]{1,16}$/.test(timestampHeader) ||
      !nonce || !/^[a-f0-9]{64}$/.test(nonce) ||
      !signature || !/^[A-Za-z0-9_-]{43}$/.test(signature) ||
      !Number.isSafeInteger(now) || now < 0) return false;
  const timestamp = Number(timestampHeader);
  if (!Number.isSafeInteger(timestamp) || Math.abs(now - timestamp) > FOUNDER_STEP_UP_SERVICE_MAX_SKEW_MS) {
    return false;
  }
  const expected = Buffer.from(signFounderStepUpServiceRequest(
    key, method, path, timestamp, nonce, body,
  ), "base64url");
  const supplied = Buffer.from(signature, "base64url");
  return supplied.toString("base64url") === signature &&
    supplied.byteLength === expected.byteLength && timingSafeEqual(supplied, expected);
}
