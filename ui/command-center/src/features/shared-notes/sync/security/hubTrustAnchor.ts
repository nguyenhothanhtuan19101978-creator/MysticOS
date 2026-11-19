const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SHA256_HEX = /^[0-9a-f]{64}$/;
const BASE64URL_COORDINATE = /^[A-Za-z0-9_-]{43}$/;
const UTC_MILLISECOND_TIMESTAMP = /^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}\\.\\d{3}Z$/;

export interface HubTrustAnchorV1 {
  readonly schemaVersion: 1;
  readonly keyId: string;
  readonly algorithm: "ECDSA-P256-SHA256";
  readonly publicJwk: JsonWebKey;
  readonly notBefore: string;
  readonly notAfter: string;
}

export interface VerifiedHubTrustAnchor {
  readonly keyId: string;
  readonly algorithm: "ECDSA-P256-SHA256";
  readonly publicJwk: Readonly<JsonWebKey>;
  readonly fingerprintSha256: string;
  readonly notBefore: string;
  readonly notAfter: string;
}

const verifiedAnchors = new WeakSet<object>();

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function ownedBuffer(value: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(value.byteLength);
  copy.set(value);
  return copy.buffer;
}

function canonicalPublicJwk(value: JsonWebKey): string {
  if (!isRecord(value)) throw new Error("Hub trust-anchor public JWK is malformed.");
  const allowed = new Set(["kty", "crv", "x", "y", "ext", "key_ops", "alg", "use"]);
  if (Object.keys(value).some(key => !allowed.has(key)) ||
      value.kty !== "EC" || value.crv !== "P-256" ||
      typeof value.x !== "string" || !BASE64URL_COORDINATE.test(value.x) ||
      typeof value.y !== "string" || !BASE64URL_COORDINATE.test(value.y) ||
      (value.ext !== undefined && value.ext !== true) ||
      (value.key_ops !== undefined && (!Array.isArray(value.key_ops) || value.key_ops.length !== 1 || value.key_ops[0] !== "verify")) ||
      (value.alg !== undefined && value.alg !== "ES256") ||
      (value.use !== undefined && value.use !== "sig")) {
    throw new Error("Hub trust-anchor JWK must be a public P-256 ECDSA verification key.");
  }
  return JSON.stringify({ kty: "EC", crv: "P-256", x: value.x, y: value.y });
}

function canonicalTimestamp(value: unknown): value is string {
  if (typeof value !== "string" || !UTC_MILLISECOND_TIMESTAMP.test(value)) return false;
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString() === value;
}

export function canonicalizeHubTrustAnchor(anchor: HubTrustAnchorV1): string {
  return [
    "MYSTICOS-SHARED-NOTES-HUB-TRUST-ANCHOR-V1",
    anchor.schemaVersion,
    anchor.keyId,
    anchor.algorithm,
    canonicalPublicJwk(anchor.publicJwk),
    anchor.notBefore,
    anchor.notAfter
  ].join("\n");
}

/**
 * Verifies an anchor against a SHA-256 pin delivered by an independently
 * authenticated application release. Never obtain expectedFingerprintSha256
 * from the same network response as candidate.
 */
export async function verifyBundledHubTrustAnchor(
  candidate: unknown,
  expectedFingerprintSha256: string,
  now: Date = new Date()
): Promise<VerifiedHubTrustAnchor> {
  if (!isRecord(candidate) || Object.keys(candidate).some(key =>
      !["schemaVersion", "keyId", "algorithm", "publicJwk", "notBefore", "notAfter"].includes(key)) ||
      candidate.schemaVersion !== 1 ||
      typeof candidate.keyId !== "string" || !UUID_V4.test(candidate.keyId) ||
      candidate.algorithm !== "ECDSA-P256-SHA256" ||
      !canonicalTimestamp(candidate.notBefore) ||
      !canonicalTimestamp(candidate.notAfter) ||
      !SHA256_HEX.test(expectedFingerprintSha256)) {
    throw new Error("Hub trust-anchor manifest or independent release pin is invalid.");
  }
  const anchor = candidate as unknown as HubTrustAnchorV1;
  const notBefore = Date.parse(anchor.notBefore);
  const notAfter = Date.parse(anchor.notAfter);
  const nowMs = now.getTime();
  if (!Number.isFinite(nowMs) || notBefore > nowMs || notAfter <= nowMs || notAfter <= notBefore) {
    throw new Error("Hub trust anchor is not currently valid.");
  }
  const canonical = canonicalizeHubTrustAnchor(anchor);
  const digest = await globalThis.crypto.subtle.digest(
    "SHA-256",
    ownedBuffer(new TextEncoder().encode(canonical))
  );
  const fingerprintSha256 = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  if (fingerprintSha256 !== expectedFingerprintSha256) {
    throw new Error("Hub trust anchor does not match the independently pinned release fingerprint.");
  }
  const publicJwk = Object.freeze({
    kty: "EC", crv: "P-256", x: anchor.publicJwk.x, y: anchor.publicJwk.y,
    ext: true, key_ops: ["verify"], alg: "ES256", use: "sig"
  }) as JsonWebKey;
  const verified = Object.freeze({
    keyId: anchor.keyId,
    algorithm: anchor.algorithm,
    publicJwk,
    fingerprintSha256,
    notBefore: anchor.notBefore,
    notAfter: anchor.notAfter
  });
  verifiedAnchors.add(verified);
  return verified;
}

export function isVerifiedHubTrustAnchor(value: unknown): value is VerifiedHubTrustAnchor {
  return Boolean(value && typeof value === "object" && verifiedAnchors.has(value));
}

/** The pilot intentionally has no real Hub pin until an authenticated release supplies one. */
export const BUNDLED_HUB_TRUST_ANCHOR: Readonly<{
  manifest: HubTrustAnchorV1;
  fingerprintSha256: string;
}> | null = null;
