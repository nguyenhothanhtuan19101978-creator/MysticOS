import { isVerifiedHubTrustAnchor, type VerifiedHubTrustAnchor } from "./hubTrustAnchor";
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SHA256_HEX = /^[0-9a-f]{64}$/;
const BASE64URL_64_BYTE_SIGNATURE = /^[A-Za-z0-9_-]{86}$/;
const MAX_RECEIPT_LIFETIME_MS = 15 * 60 * 1000;
const MAX_FUTURE_ISSUANCE_SKEW_MS = 5 * 60 * 1000;
const UTC_MILLISECOND_TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

export interface EnrollmentReceiptV2 {
  readonly schemaVersion: 2;
  readonly receiptId: string;
  readonly requestId: string;
  readonly hubKeyId: string;
  readonly deviceId: string;
  readonly workspaceId: string;
  readonly signingKeyId: string;
  readonly ecdhKeyId: string;
  readonly fingerprintSha256: string;
  readonly status: "approved";
  readonly issuedAt: string;
  readonly expiresAt: string;
  readonly signature: string;
}

export interface PendingEnrollmentBinding {
  readonly enrollmentState: "pending" | "approved";
  readonly hubDeviceId: string;
  readonly workspaceId: string;
  readonly signingKeyId: string;
  readonly ecdhKeyId: string;
  readonly expectedFingerprintSha256: string;
}

export interface VerifiedEnrollmentReceipt {
  readonly schemaVersion: 2;
  readonly receiptDigest: string;
  readonly receiptId: string;
  readonly requestId: string;
  readonly hubKeyId: string;
  readonly deviceId: string;
  readonly workspaceId: string;
  readonly signingKeyId: string;
  readonly ecdhKeyId: string;
  readonly fingerprintSha256: string;
  readonly issuedAt: string;
  readonly expiresAt: string;
}

const verifiedReceiptObjects = new WeakSet<object>();

export function isVerifiedEnrollmentReceipt(value: unknown): value is VerifiedEnrollmentReceipt {
  return Boolean(value && typeof value === "object" && verifiedReceiptObjects.has(value));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function decodeBase64Url(value: string): Uint8Array {
  const normalized = value.replaceAll("-", "+").replaceAll("_", "/");
  const binary = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
  return Uint8Array.from(binary, character => character.charCodeAt(0));
}

function ownedBuffer(value: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(value.byteLength);
  copy.set(value);
  return copy.buffer;
}


export function canonicalizeEnrollmentReceipt(receipt: Omit<EnrollmentReceiptV2, "signature">): string {
  return [
    "MYSTICOS-SHARED-NOTES-ENROLLMENT-RECEIPT-V2",
    String(receipt.schemaVersion),
    receipt.receiptId,
    receipt.requestId,
    receipt.hubKeyId,
    receipt.deviceId,
    receipt.workspaceId,
    receipt.signingKeyId,
    receipt.ecdhKeyId,
    receipt.fingerprintSha256,
    receipt.status,
    receipt.issuedAt,
    receipt.expiresAt
  ].join("\n");
}

export function canonicalizeEnrollmentReceiptDigest(
  receipt: Omit<EnrollmentReceiptV2, "signature">
): string {
  return [
    "MYSTICOS-SHARED-NOTES-ENROLLMENT-RECEIPT-DIGEST-V1",
    String(receipt.schemaVersion),
    receipt.receiptId,
    receipt.requestId,
    receipt.hubKeyId,
    receipt.deviceId,
    receipt.workspaceId,
    receipt.signingKeyId,
    receipt.ecdhKeyId,
    receipt.fingerprintSha256,
    receipt.status
  ].join("\n");
}

/**
 * Verifies a Hub-signed approval receipt against an independently trusted Hub
 * public key and the exact pending/approved local identity key binding. This
 * function does not persist state or discover/download its own trust anchor.
 */
export async function verifyEnrollmentReceipt(
  value: unknown,
  trustedHubAnchor: VerifiedHubTrustAnchor,
  pending: PendingEnrollmentBinding,
  now: Date = new Date(),
  allowExpiredReplay = false
): Promise<VerifiedEnrollmentReceipt> {
  if (!isRecord(value)) throw new Error("Enrollment receipt must be an object.");
  const allowed = new Set([
    "schemaVersion", "receiptId", "requestId", "hubKeyId", "deviceId", "workspaceId",
    "signingKeyId", "ecdhKeyId", "fingerprintSha256", "status",
    "issuedAt", "expiresAt", "signature"
  ]);
  if (Object.keys(value).some(key => !allowed.has(key)) ||
      value.schemaVersion !== 2 || value.status !== "approved" ||
      typeof value.receiptId !== "string" || !UUID_V4.test(value.receiptId) ||
      typeof value.requestId !== "string" || !UUID_V4.test(value.requestId) ||
      typeof value.hubKeyId !== "string" || !UUID_V4.test(value.hubKeyId) ||
      typeof value.deviceId !== "string" || !UUID_V4.test(value.deviceId) ||
      typeof value.workspaceId !== "string" || !UUID_V4.test(value.workspaceId) ||
      typeof value.signingKeyId !== "string" || !UUID_V4.test(value.signingKeyId) ||
      typeof value.ecdhKeyId !== "string" || !UUID_V4.test(value.ecdhKeyId) ||
      typeof value.fingerprintSha256 !== "string" || !SHA256_HEX.test(value.fingerprintSha256) ||
      typeof value.issuedAt !== "string" || typeof value.expiresAt !== "string" ||
      typeof value.signature !== "string" || !BASE64URL_64_BYTE_SIGNATURE.test(value.signature)) {
    throw new Error("Enrollment receipt fields are malformed or contain unsupported members.");
  }
  if ((pending.enrollmentState !== "pending" && pending.enrollmentState !== "approved") ||
      !UUID_V4.test(pending.hubDeviceId) || !UUID_V4.test(pending.workspaceId) ||
      !UUID_V4.test(pending.signingKeyId) || !UUID_V4.test(pending.ecdhKeyId) ||
      !SHA256_HEX.test(pending.expectedFingerprintSha256)) {
    throw new Error("A valid pending or approved local enrollment binding is required.");
  }
  if (value.deviceId !== pending.hubDeviceId ||
      value.workspaceId !== pending.workspaceId ||
      value.signingKeyId !== pending.signingKeyId ||
      value.ecdhKeyId !== pending.ecdhKeyId ||
      value.fingerprintSha256 !== pending.expectedFingerprintSha256) {
    throw new Error("Enrollment receipt does not match the pending device and key binding.");
  }

  const issuedAt = Date.parse(value.issuedAt);
  const expiresAt = Date.parse(value.expiresAt);
  const issuedAtCanonical = UTC_MILLISECOND_TIMESTAMP.test(value.issuedAt) &&
    Number.isFinite(issuedAt) && new Date(issuedAt).toISOString() === value.issuedAt;
  const expiresAtCanonical = UTC_MILLISECOND_TIMESTAMP.test(value.expiresAt) &&
    Number.isFinite(expiresAt) && new Date(expiresAt).toISOString() === value.expiresAt;
  const nowMs = now.getTime();
  const expiredReplayAllowed = allowExpiredReplay && pending.enrollmentState === "approved";
  if (!issuedAtCanonical || !expiresAtCanonical ||
      !Number.isFinite(nowMs) || (expiresAt <= nowMs && !expiredReplayAllowed) ||
      issuedAt > nowMs + MAX_FUTURE_ISSUANCE_SKEW_MS ||
      expiresAt <= issuedAt || expiresAt - issuedAt > MAX_RECEIPT_LIFETIME_MS) {
    throw new Error("Enrollment receipt is expired or outside its permitted validity window.");
  }

  if (!isVerifiedHubTrustAnchor(trustedHubAnchor)) {
    throw new Error("Enrollment requires an independently pinned Hub trust anchor.");
  }
  if (value.hubKeyId !== trustedHubAnchor.keyId) {
    throw new Error("Enrollment receipt Hub key ID does not match the selected trusted anchor.");
  }
  const { signature, ...unsignedReceipt } = value as unknown as EnrollmentReceiptV2;
  const publicKey = await globalThis.crypto.subtle.importKey(
    "jwk",
    trustedHubAnchor.publicJwk,
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["verify"]
  );
  const valid = await globalThis.crypto.subtle.verify(
    { name: "ECDSA", hash: "SHA-256" },
    publicKey,
    ownedBuffer(decodeBase64Url(signature)),
    ownedBuffer(new TextEncoder().encode(canonicalizeEnrollmentReceipt(unsignedReceipt)))
  );
  if (!valid) throw new Error("Enrollment receipt signature is invalid.");

  // Signature and issuance-window timestamps are excluded from the durable
  // replay digest. Each response still verifies its full time-bound signature.
  const digestInput = new TextEncoder().encode(canonicalizeEnrollmentReceiptDigest(unsignedReceipt));
  const digestBytes = await globalThis.crypto.subtle.digest("SHA-256", ownedBuffer(digestInput));
  const receiptDigest = Array.from(new Uint8Array(digestBytes), byte => byte.toString(16).padStart(2, "0")).join("");
  const verified = Object.freeze({
    schemaVersion: 2,
    receiptDigest,
    receiptId: unsignedReceipt.receiptId,
    requestId: unsignedReceipt.requestId,
    hubKeyId: unsignedReceipt.hubKeyId,
    deviceId: unsignedReceipt.deviceId,
    workspaceId: unsignedReceipt.workspaceId,
    signingKeyId: unsignedReceipt.signingKeyId,
    ecdhKeyId: unsignedReceipt.ecdhKeyId,
    fingerprintSha256: unsignedReceipt.fingerprintSha256,
    issuedAt: unsignedReceipt.issuedAt,
    expiresAt: unsignedReceipt.expiresAt
  });
  verifiedReceiptObjects.add(verified);
  return verified;
}
