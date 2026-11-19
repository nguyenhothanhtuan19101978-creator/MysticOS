import {
  canonicalizeHubTrustAnchor,
  isVerifiedHubTrustAnchor,
  verifyBundledHubTrustAnchor,
  type HubTrustAnchorV1,
  type VerifiedHubTrustAnchor
} from "./hubTrustAnchor";

const SHA256_HEX = /^[0-9a-f]{64}$/;
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const BASE64URL_SIGNATURE = /^[A-Za-z0-9_-]{86}$/;
const UTC_MILLISECOND_TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const MAX_FUTURE_ISSUANCE_SKEW_MS = 5 * 60 * 1000;
const MAX_ROTATION_LEAD_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_OVERLAP_MS = 7 * 24 * 60 * 60 * 1000;

export interface HubTrustAnchorRotationV1 {
  readonly schemaVersion: 1;
  readonly sequence: number;
  readonly previousKeyId: string;
  readonly previousFingerprintSha256: string;
  readonly nextManifest: HubTrustAnchorV1;
  readonly nextFingerprintSha256: string;
  readonly issuedAt: string;
  readonly activateAt: string;
  readonly retirePreviousAt: string;
  readonly signature: string;
}

export interface VerifiedHubTrustAnchorRotation {
  readonly sequence: number;
  readonly previousKeyId: string;
  readonly previousFingerprintSha256: string;
  readonly nextAnchor: VerifiedHubTrustAnchor;
  readonly issuedAt: string;
  readonly activateAt: string;
  readonly retirePreviousAt: string;
}

const verifiedRotations = new WeakSet<object>();

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function canonicalTimestamp(value: unknown): value is string {
  if (typeof value !== "string" || !UTC_MILLISECOND_TIMESTAMP.test(value)) return false;
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString() === value;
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

export function canonicalizeHubTrustAnchorRotation(
  rotation: Omit<HubTrustAnchorRotationV1, "signature">
): string {
  return [
    "MYSTICOS-SHARED-NOTES-HUB-TRUST-ANCHOR-ROTATION-V1",
    String(rotation.schemaVersion),
    String(rotation.sequence),
    rotation.previousKeyId,
    rotation.previousFingerprintSha256,
    rotation.nextFingerprintSha256,
    canonicalizeHubTrustAnchor(rotation.nextManifest),
    rotation.issuedAt,
    rotation.activateAt,
    rotation.retirePreviousAt
  ].join("\n");
}

/**
 * Verifies a one-step, old-key-signed transition. The next key is staged only;
 * callers must persist the monotonic sequence and activate it no earlier than
 * activateAt. This function performs no persistence or network I/O.
 */
export async function verifyHubTrustAnchorRotation(
  value: unknown,
  currentAnchor: VerifiedHubTrustAnchor,
  currentSequence: number,
  now: Date = new Date()
): Promise<VerifiedHubTrustAnchorRotation> {
  if (!isVerifiedHubTrustAnchor(currentAnchor)) {
    throw new Error("Hub rotation requires the exact currently trusted anchor.");
  }
  if (!Number.isSafeInteger(currentSequence) || currentSequence < 1 ||
      !Number.isFinite(now.getTime())) {
    throw new Error("Current trust sequence or verification time is invalid.");
  }
  if (!isRecord(value) || Object.keys(value).some(key => ![
    "schemaVersion", "sequence", "previousKeyId", "previousFingerprintSha256",
    "nextManifest", "nextFingerprintSha256", "issuedAt", "activateAt",
    "retirePreviousAt", "signature"
  ].includes(key)) ||
      value.schemaVersion !== 1 ||
      typeof value.sequence !== "number" || !Number.isSafeInteger(value.sequence) || value.sequence !== currentSequence + 1 ||
      typeof value.previousKeyId !== "string" || !UUID_V4.test(value.previousKeyId) ||
      typeof value.previousFingerprintSha256 !== "string" || !SHA256_HEX.test(value.previousFingerprintSha256) ||
      typeof value.nextFingerprintSha256 !== "string" || !SHA256_HEX.test(value.nextFingerprintSha256) ||
      typeof value.signature !== "string" || !BASE64URL_SIGNATURE.test(value.signature) ||
      !canonicalTimestamp(value.issuedAt) ||
      !canonicalTimestamp(value.activateAt) ||
      !canonicalTimestamp(value.retirePreviousAt)) {
    throw new Error("Hub rotation statement is malformed or does not advance exactly one sequence.");
  }

  const rotation = value as unknown as HubTrustAnchorRotationV1;
  if (rotation.previousKeyId !== currentAnchor.keyId ||
      rotation.previousFingerprintSha256 !== currentAnchor.fingerprintSha256) {
    throw new Error("Hub rotation does not extend the currently trusted key.");
  }
  const nowMs = now.getTime();
  const issuedAt = Date.parse(rotation.issuedAt);
  const activateAt = Date.parse(rotation.activateAt);
  const retireAt = Date.parse(rotation.retirePreviousAt);
  const currentNotAfter = Date.parse(currentAnchor.notAfter);
  if (nowMs < Date.parse(currentAnchor.notBefore) || nowMs >= currentNotAfter ||
      issuedAt > nowMs + MAX_FUTURE_ISSUANCE_SKEW_MS ||
      issuedAt < Date.parse(currentAnchor.notBefore) ||
      activateAt < nowMs || activateAt < issuedAt ||
      activateAt - nowMs > MAX_ROTATION_LEAD_MS ||
      retireAt <= activateAt || retireAt - activateAt > MAX_OVERLAP_MS ||
      retireAt > currentNotAfter) {
    throw new Error("Hub rotation validity or overlap window is invalid.");
  }

  if (!isRecord(rotation.nextManifest) ||
      rotation.nextManifest.keyId === currentAnchor.keyId ||
      Date.parse(rotation.nextManifest.notBefore) > activateAt ||
      Date.parse(rotation.nextManifest.notAfter) <= retireAt) {
    throw new Error("Successor Hub key validity does not cover the activation and overlap window.");
  }

  const unsigned = { ...rotation } as Record<string, unknown>;
  delete unsigned.signature;
  const canonical = canonicalizeHubTrustAnchorRotation(unsigned as unknown as Omit<HubTrustAnchorRotationV1, "signature">);
  const publicKey = await globalThis.crypto.subtle.importKey(
    "jwk",
    currentAnchor.publicJwk,
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["verify"]
  );
  const valid = await globalThis.crypto.subtle.verify(
    { name: "ECDSA", hash: "SHA-256" },
    publicKey,
    ownedBuffer(decodeBase64Url(rotation.signature)),
    ownedBuffer(new TextEncoder().encode(canonical))
  );
  if (!valid) throw new Error("Hub rotation signature from the current trusted key is invalid.");

  const nextAnchor = await verifyBundledHubTrustAnchor(
    rotation.nextManifest,
    rotation.nextFingerprintSha256,
    new Date(Date.parse(rotation.nextManifest.notBefore))
  );
  if (nextAnchor.publicJwk.x === currentAnchor.publicJwk.x &&
      nextAnchor.publicJwk.y === currentAnchor.publicJwk.y) {
    throw new Error("Successor Hub anchor must use new public key material.");
  }
  const verified = Object.freeze({
    sequence: rotation.sequence,
    previousKeyId: rotation.previousKeyId,
    previousFingerprintSha256: rotation.previousFingerprintSha256,
    nextAnchor,
    issuedAt: rotation.issuedAt,
    activateAt: rotation.activateAt,
    retirePreviousAt: rotation.retirePreviousAt
  });
  verifiedRotations.add(verified);
  return verified;
}

export function isVerifiedHubTrustAnchorRotation(
  value: unknown
): value is VerifiedHubTrustAnchorRotation {
  return Boolean(value && typeof value === "object" && verifiedRotations.has(value));
}

/** True only after the scheduled activation instant; persistence/rollback checks remain caller responsibilities. */
export function isHubTrustAnchorRotationActive(
  value: VerifiedHubTrustAnchorRotation,
  now: Date = new Date()
): boolean {
  return isVerifiedHubTrustAnchorRotation(value) &&
    Number.isFinite(now.getTime()) &&
    now.getTime() >= Date.parse(value.activateAt) &&
    now.getTime() < Date.parse(value.retirePreviousAt);
}
