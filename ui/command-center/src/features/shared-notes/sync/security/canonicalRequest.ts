export interface CanonicalRequestInput {
  method: string;
  pathAndQuery: string;
  timestampUnixSeconds: number;
  challengeId: string;
  nonceBase64Url: string;
  bodySha256Hex: string;
}

const SHA256_HEX = /^[0-9a-f]{64}$/;
const BASE64URL = /^[A-Za-z0-9_-]+$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function canonicalizeDeviceRequest(input: CanonicalRequestInput): string {
  const method = input.method.toUpperCase();
  if (!/^[A-Z]{3,10}$/.test(method)) throw new Error("Invalid HTTP method.");
  if (!input.pathAndQuery.startsWith("/") || input.pathAndQuery.includes("\n") || input.pathAndQuery.includes("\r")) {
    throw new Error("Invalid path and query.");
  }
  if (!Number.isSafeInteger(input.timestampUnixSeconds) || input.timestampUnixSeconds <= 0) {
    throw new Error("Invalid request timestamp.");
  }
  if (!UUID.test(input.challengeId)) throw new Error("Invalid challenge ID.");
  if (!BASE64URL.test(input.nonceBase64Url)) throw new Error("Invalid challenge nonce.");
  if (!SHA256_HEX.test(input.bodySha256Hex)) throw new Error("Invalid body SHA-256.");
  return [
    "MYSTICOS-SHARED-NOTES-REQUEST-V1",
    method,
    input.pathAndQuery,
    String(input.timestampUnixSeconds),
    input.challengeId,
    input.nonceBase64Url,
    input.bodySha256Hex,
  ].join("\n");
}

export async function sha256Hex(value: string | Uint8Array): Promise<string> {
  const bytes = typeof value === "string" ? new TextEncoder().encode(value) : value;
  // Copy into an owned ArrayBuffer so TypeScript and Web Crypto agree on BufferSource.
  const ownedBytes = new Uint8Array(bytes.byteLength);
  ownedBytes.set(bytes);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", ownedBytes.buffer);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

export async function canonicalRequestHash(input: CanonicalRequestInput): Promise<string> {
  return sha256Hex(canonicalizeDeviceRequest(input));
}
