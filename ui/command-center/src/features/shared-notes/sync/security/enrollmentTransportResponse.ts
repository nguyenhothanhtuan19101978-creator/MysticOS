import {
  canonicalizeEnrollmentReceipt,
  canonicalizeEnrollmentReceiptDigest,
  verifyEnrollmentReceipt,
  type EnrollmentReceiptV2
} from "./enrollmentReceipt";
import { isVerifiedHubTrustAnchor, type VerifiedHubTrustAnchor } from "./hubTrustAnchor";
import { deviceFingerprintSha256 } from "./enrollmentProof";
import { sha256Hex } from "./canonicalRequest";
import type {
  EnrollmentResponseVerificationContext,
  VerifiedHubEnrollmentResponse
} from "./enrollmentTransportClient";
import type { SharedNotesDeviceKeyRepository } from "../../local/sharedNotesDeviceKeyRepository";
import type { SharedNotesHubTrustStateRepository } from "../../local/sharedNotesHubTrustStateRepository";

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SHA256 = /^[0-9a-f]{64}$/;
const SIGNATURE = /^[A-Za-z0-9_-]{86}$/;
const UTC_MILLISECOND = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const MAX_CLOCK_SKEW_MS = 5 * 60 * 1000;

export interface EnrollmentTransportReceiptV1 {
  readonly schemaVersion: 1;
  readonly requestId: string;
  readonly requestHash: string;
  readonly hubKeyId: string;
  readonly status: "pending" | "approved";
  readonly deviceId: string;
  readonly workspaceId: string;
  readonly signingKeyId: string;
  readonly ecdhKeyId: string;
  readonly fingerprintSha256: string;
  readonly issuedAt: string;
  readonly approvalReceipt?: EnrollmentReceiptV2;
  readonly signature: string;
}

export interface EnrollmentTransportReceiptBinding {
  readonly requestId: string;
  readonly requestHash: string;
  readonly hubKeyId: string;
  readonly status: "pending" | "approved";
  readonly deviceId: string;
  readonly workspaceId: string;
  readonly signingKeyId: string;
  readonly ecdhKeyId: string;
  readonly fingerprintSha256: string;
  readonly issuedAt: string;
  readonly approvalReceiptDigest: string | null;
}

export function canonicalizeEnrollmentTransportReceipt(
  receipt: EnrollmentTransportReceiptBinding
): string {
  return [
    "MYSTICOS-SHARED-NOTES-ENROLLMENT-TRANSPORT-RECEIPT-V1",
    "1",
    receipt.requestId,
    receipt.requestHash,
    receipt.hubKeyId,
    receipt.status,
    receipt.deviceId,
    receipt.workspaceId,
    receipt.signingKeyId,
    receipt.ecdhKeyId,
    receipt.fingerprintSha256,
    receipt.issuedAt,
    receipt.approvalReceiptDigest ?? "-"
  ].join("\n");
}

function encodeBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function decodeBase64Url(value: string): Uint8Array {
  const normalized = value.replaceAll("-", "+").replaceAll("_", "/");
  const binary = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
  const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
  if (bytes.byteLength !== 64 || encodeBase64Url(bytes) !== value) {
    throw new Error("Hub response signature is not canonical 64-byte base64url.");
  }
  return bytes;
}

function ownedBuffer(value: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(value.byteLength);
  copy.set(value);
  return copy.buffer;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export async function verifyEnrollmentTransportReceipt(
  value: unknown,
  anchor: VerifiedHubTrustAnchor,
  context: EnrollmentResponseVerificationContext,
  keys: { readonly signingPublicJwk: JsonWebKey; readonly ecdhPublicJwk: JsonWebKey },
  now: Date = new Date()
): Promise<VerifiedHubEnrollmentResponse> {
  if (!isVerifiedHubTrustAnchor(anchor)) throw new Error("Enrollment response requires pinned Hub trust.");
  if (!isRecord(value)) throw new Error("Enrollment transport receipt must be an object.");
  const allowed = new Set([
    "schemaVersion", "requestId", "requestHash", "hubKeyId", "status", "deviceId",
    "workspaceId", "signingKeyId", "ecdhKeyId", "fingerprintSha256", "issuedAt",
    "approvalReceipt", "signature"
  ]);
  if (Object.keys(value).some(key => !allowed.has(key)) ||
      value.schemaVersion !== 1 ||
      typeof value.requestId !== "string" || !UUID_V4.test(value.requestId) ||
      typeof value.requestHash !== "string" || !SHA256.test(value.requestHash) ||
      typeof value.hubKeyId !== "string" || !UUID_V4.test(value.hubKeyId) ||
      (value.status !== "pending" && value.status !== "approved") ||
      typeof value.deviceId !== "string" || !UUID_V4.test(value.deviceId) ||
      typeof value.workspaceId !== "string" || !UUID_V4.test(value.workspaceId) ||
      typeof value.signingKeyId !== "string" || !UUID_V4.test(value.signingKeyId) ||
      typeof value.ecdhKeyId !== "string" || !UUID_V4.test(value.ecdhKeyId) ||
      typeof value.fingerprintSha256 !== "string" || !SHA256.test(value.fingerprintSha256) ||
      typeof value.issuedAt !== "string" || !UTC_MILLISECOND.test(value.issuedAt) ||
      typeof value.signature !== "string" || !SIGNATURE.test(value.signature) ||
      (value.status === "approved" && !isRecord(value.approvalReceipt)) ||
      (value.status === "pending" && value.approvalReceipt !== undefined)) {
    throw new Error("Enrollment transport receipt schema is malformed or contains unsupported members.");
  }
  const issuedAt = Date.parse(value.issuedAt);
  if (!Number.isFinite(issuedAt) || new Date(issuedAt).toISOString() !== value.issuedAt ||
      !Number.isFinite(now.getTime()) || Math.abs(now.getTime() - issuedAt) > MAX_CLOCK_SKEW_MS) {
    throw new Error("Enrollment transport receipt timestamp is outside the permitted clock window.");
  }
  if (value.requestId !== context.requestId || value.requestHash !== context.requestHash ||
      value.hubKeyId !== anchor.keyId || value.status !== context.expectedStatus ||
      (context.requestKind === "bootstrap" && value.status !== "approved") ||
      (context.requestKind === "pair" && value.status !== "pending") ||
      value.signingKeyId !== context.signingKeyId || value.ecdhKeyId !== context.ecdhKeyId) {
    throw new Error("Enrollment transport receipt does not bind to the exact request or trusted Hub key.");
  }
  const fingerprint = await deviceFingerprintSha256(keys.signingPublicJwk, keys.ecdhPublicJwk);
  if (fingerprint !== value.fingerprintSha256) {
    throw new Error("Hub enrollment fingerprint does not match locally persisted public keys.");
  }

  let approvalReceiptDigest: string | null = null;
  let verifiedApprovalReceipt: EnrollmentReceiptV2 | undefined;
  if (value.status === "approved") {
    const receipt = value.approvalReceipt as unknown as EnrollmentReceiptV2;
    const { signature: receiptSignature, ...unsignedReceipt } = receipt;
    if (typeof receiptSignature !== "string") throw new Error("Bootstrap approval receipt signature is missing.");
    // Bind the outer response to immutable approval claims, not the randomized
    // ECDSA signature bytes. The inner signature is independently verified below.
    approvalReceiptDigest = await sha256Hex(canonicalizeEnrollmentReceiptDigest(unsignedReceipt));
    const verifiedReceipt = await verifyEnrollmentReceipt(
      receipt,
      anchor,
      {
        enrollmentState: "pending",
        hubDeviceId: value.deviceId,
        workspaceId: value.workspaceId,
        signingKeyId: value.signingKeyId,
        ecdhKeyId: value.ecdhKeyId,
        expectedFingerprintSha256: fingerprint
      },
      now
    );
    if (verifiedReceipt.requestId !== context.requestId ||
        verifiedReceipt.hubKeyId !== value.hubKeyId ||
        verifiedReceipt.deviceId !== value.deviceId ||
        verifiedReceipt.workspaceId !== value.workspaceId) {
      throw new Error("Bootstrap approval receipt does not match the signed transport receipt.");
    }
    verifiedApprovalReceipt = receipt;
  }

  const canonical = canonicalizeEnrollmentTransportReceipt({
    requestId: value.requestId,
    requestHash: value.requestHash,
    hubKeyId: value.hubKeyId,
    status: value.status,
    deviceId: value.deviceId,
    workspaceId: value.workspaceId,
    signingKeyId: value.signingKeyId,
    ecdhKeyId: value.ecdhKeyId,
    fingerprintSha256: value.fingerprintSha256,
    issuedAt: value.issuedAt,
    approvalReceiptDigest
  });
  const publicKey = await globalThis.crypto.subtle.importKey(
    "jwk", anchor.publicJwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]
  );
  const valid = await globalThis.crypto.subtle.verify(
    { name: "ECDSA", hash: "SHA-256" },
    publicKey,
    ownedBuffer(decodeBase64Url(value.signature)),
    ownedBuffer(new TextEncoder().encode(canonical))
  );
  if (!valid) throw new Error("Enrollment transport receipt signature is invalid.");

  return Object.freeze({
    schemaVersion: 1,
    requestId: value.requestId,
    requestHash: value.requestHash,
    status: value.status,
    deviceId: value.deviceId,
    workspaceId: value.workspaceId,
    signingKeyId: value.signingKeyId,
    ecdhKeyId: value.ecdhKeyId,
    ...(verifiedApprovalReceipt ? { approvalReceipt: verifiedApprovalReceipt } : {})
  });
}

export function createEnrollmentTransportResponseVerifier(options: {
  readonly trust: Pick<SharedNotesHubTrustStateRepository, "getActiveAnchor">;
  readonly deviceKeys: Pick<SharedNotesDeviceKeyRepository, "getSigningKey" | "getEcdhKey">;
  readonly now?: () => Date;
}): (
  value: unknown,
  context: EnrollmentResponseVerificationContext
) => Promise<VerifiedHubEnrollmentResponse> {
  return async (value, context) => {
    const now = options.now?.() ?? new Date();
    const [anchor, signing, ecdh] = await Promise.all([
      options.trust.getActiveAnchor(now),
      options.deviceKeys.getSigningKey(),
      options.deviceKeys.getEcdhKey()
    ]);
    if (!signing || !ecdh || signing.keyId !== context.signingKeyId || ecdh.keyId !== context.ecdhKeyId) {
      throw new Error("Local device key binding changed before Hub response verification.");
    }
    return verifyEnrollmentTransportReceipt(
      value, anchor, context,
      { signingPublicJwk: signing.publicJwk, ecdhPublicJwk: ecdh.publicJwk },
      now
    );
  };
}
