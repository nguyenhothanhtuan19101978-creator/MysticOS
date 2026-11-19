export interface EnrollmentPublicKeys {
  signingKeyId: string;
  signingPublicJwk: JsonWebKey;
  ecdhKeyId: string;
  ecdhPublicJwk: JsonWebKey;
}

export interface BootstrapEnrollmentProofInput extends EnrollmentPublicKeys {
  requestId: string;
  deviceLabel: string;
  bootstrapCode: string;
}

export interface PairEnrollmentProofInput extends EnrollmentPublicKeys {
  pairingSessionId: string;
  pairingNonce: string;
  pairingRequestId: string;
  deviceLabel: string;
  pairingCode: string;
}

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const BASE64URL_32_BYTES = /^[A-Za-z0-9_-]{43}$/;
const BASE64URL_P1363 = /^[A-Za-z0-9_-]{86}$/;
const CONTROL = /[\u0000-\u001f\u007f-\u009f]/u;
const BIDI_FORMAT = /[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/u;

function decodeBase64Url(value: string, expectedBytes: number, description: string): Uint8Array {
  if (!BASE64URL_32_BYTES.test(value) || expectedBytes !== 32) {
    throw new Error(`${description} must be canonical 32-byte base64url.`);
  }
  const decoded = atob(value.replaceAll("-", "+").replaceAll("_", "/") + "=");
  const bytes = Uint8Array.from(decoded, character => character.charCodeAt(0));
  if (bytes.byteLength !== expectedBytes || encodeBase64Url(bytes) !== value) {
    throw new Error(`${description} must be canonical 32-byte base64url.`);
  }
  return bytes;
}

function decodeP1363Signature(value: string): Uint8Array {
  if (!BASE64URL_P1363.test(value)) {
    throw new Error("Enrollment proof signature must be 64-byte P1363 base64url.");
  }
  const decoded = atob(value.replaceAll("-", "+").replaceAll("_", "/") + "==");
  const bytes = Uint8Array.from(decoded, character => character.charCodeAt(0));
  if (bytes.byteLength !== 64 || encodeBase64Url(bytes) !== value) {
    throw new Error("Enrollment proof signature must be canonical 64-byte P1363 base64url.");
  }
  return bytes;
}

function encodeBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function normalizeDeviceLabel(value: string): string {
  if (typeof value !== "string") throw new Error("Device label is required.");
  const label = value.normalize("NFC").trim();
  if (!label || Array.from(label).length > 64 || CONTROL.test(label) || BIDI_FORMAT.test(label)) {
    throw new Error("Device label must contain 1–64 safe Unicode code points.");
  }
  return label;
}

function validatePublicJwk(value: JsonWebKey, expectedKeyOps: string[]): void {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Enrollment public JWK is malformed.");
  }
  const allowed = new Set(["kty", "crv", "x", "y", "ext", "key_ops"]);
  if (Object.keys(value).some(key => !allowed.has(key)) ||
      value.kty !== "EC" || value.crv !== "P-256" ||
      typeof value.x !== "string" || typeof value.y !== "string" ||
      (value.ext !== undefined && value.ext !== true) ||
      (value.key_ops !== undefined &&
        (!Array.isArray(value.key_ops) || value.key_ops.length !== expectedKeyOps.length ||
          expectedKeyOps.some((item, index) => value.key_ops?.[index] !== item)))) {
    throw new Error("Enrollment public JWK failed strict P-256 validation.");
  }
  decodeBase64Url(value.x, 32, "P-256 x coordinate");
  decodeBase64Url(value.y, 32, "P-256 y coordinate");
}

export async function validateEnrollmentPublicKeys(keys: EnrollmentPublicKeys): Promise<void> {
  if (!UUID_V4.test(keys.signingKeyId) || !UUID_V4.test(keys.ecdhKeyId) ||
      keys.signingKeyId === keys.ecdhKeyId) {
    throw new Error("Enrollment key IDs are invalid or reused.");
  }
  validatePublicJwk(keys.signingPublicJwk, ["verify"]);
  validatePublicJwk(keys.ecdhPublicJwk, []);
  if (keys.signingPublicJwk.x === keys.ecdhPublicJwk.x &&
      keys.signingPublicJwk.y === keys.ecdhPublicJwk.y) {
    throw new Error("Signing and ECDH public keys must be independent.");
  }
  await Promise.all([
    globalThis.crypto.subtle.importKey(
      "jwk", keys.signingPublicJwk,
      { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"],
    ),
    globalThis.crypto.subtle.importKey(
      "jwk", keys.ecdhPublicJwk,
      { name: "ECDH", namedCurve: "P-256" }, false, [],
    ),
  ]);
}

async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

/** Hashes the decoded 32-byte capability value, not its base64url text form. */
export async function enrollmentCapabilitySha256(
  value: string,
  description = "Enrollment capability",
): Promise<string> {
  return sha256Hex(decodeBase64Url(value, 32, description));
}

export async function canonicalizeBootstrapEnrollmentProof(
  input: BootstrapEnrollmentProofInput,
): Promise<string> {
  if (!UUID_V4.test(input.requestId)) throw new Error("Bootstrap request ID must be UUIDv4.");
  await validateEnrollmentPublicKeys(input);
  const label = normalizeDeviceLabel(input.deviceLabel);
  const capabilityHash = await enrollmentCapabilitySha256(input.bootstrapCode, "Bootstrap capability");
  return [
    "MYSTICOS-SHARED-NOTES-BOOTSTRAP-V1",
    input.requestId,
    label,
    input.signingKeyId,
    "EC-P256-ECDSA",
    input.signingPublicJwk.x,
    input.signingPublicJwk.y,
    input.ecdhKeyId,
    "EC-P256-ECDH",
    input.ecdhPublicJwk.x,
    input.ecdhPublicJwk.y,
    capabilityHash,
  ].join("\n");
}

export async function canonicalizePairEnrollmentProof(
  input: PairEnrollmentProofInput,
): Promise<string> {
  if (!UUID_V4.test(input.pairingSessionId) || !UUID_V4.test(input.pairingRequestId)) {
    throw new Error("Pairing session and request IDs must be UUIDv4.");
  }
  decodeBase64Url(input.pairingNonce, 32, "Pairing nonce");
  await validateEnrollmentPublicKeys(input);
  const label = normalizeDeviceLabel(input.deviceLabel);
  const capabilityHash = await enrollmentCapabilitySha256(input.pairingCode, "Pairing capability");
  return [
    "MYSTICOS-SHARED-NOTES-PAIR-V1",
    input.pairingSessionId,
    input.pairingNonce,
    input.pairingRequestId,
    label,
    input.signingKeyId,
    "EC-P256-ECDSA",
    input.signingPublicJwk.x,
    input.signingPublicJwk.y,
    input.ecdhKeyId,
    "EC-P256-ECDH",
    input.ecdhPublicJwk.x,
    input.ecdhPublicJwk.y,
    capabilityHash,
  ].join("\n");
}

export async function enrollmentRequestHash(canonicalProof: string): Promise<string> {
  return sha256Hex(new TextEncoder().encode(canonicalProof));
}

/**
 * Fingerprint v1 follows protocol §11.4: two canonical public JWK JSON lines.
 * Key IDs are intentionally not part of this digest; they are bound separately
 * by the enrollment proof and receipt.
 */
export async function enrollmentDeviceFingerprintSha256(
  signingPublicJwk: JsonWebKey,
  ecdhPublicJwk: JsonWebKey,
): Promise<string> {
  validatePublicJwk(signingPublicJwk, ["verify"]);
  validatePublicJwk(ecdhPublicJwk, []);
  await Promise.all([
    globalThis.crypto.subtle.importKey(
      "jwk", signingPublicJwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"],
    ),
    globalThis.crypto.subtle.importKey(
      "jwk", ecdhPublicJwk, { name: "ECDH", namedCurve: "P-256" }, false, [],
    ),
  ]);
  const canonical = [
    "MYSTICOS-SHARED-NOTES-DEVICE-FINGERPRINT-V1",
    JSON.stringify({ kty: "EC", crv: "P-256", x: signingPublicJwk.x, y: signingPublicJwk.y }),
    JSON.stringify({ kty: "EC", crv: "P-256", x: ecdhPublicJwk.x, y: ecdhPublicJwk.y }),
  ].join("\n");
  return sha256Hex(new TextEncoder().encode(canonical));
}

export async function verifyEnrollmentProofSignature(
  canonicalProof: string,
  signingPublicJwk: JsonWebKey,
  signatureBase64Url: string,
): Promise<boolean> {
  validatePublicJwk(signingPublicJwk, ["verify"]);
  const signature = decodeP1363Signature(signatureBase64Url);
  const publicKey = await globalThis.crypto.subtle.importKey(
    "jwk",
    signingPublicJwk,
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["verify"],
  );
  return globalThis.crypto.subtle.verify(
    { name: "ECDSA", hash: "SHA-256" },
    publicKey,
    signature,
    new TextEncoder().encode(canonicalProof),
  );
}
