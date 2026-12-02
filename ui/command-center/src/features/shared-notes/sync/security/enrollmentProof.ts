import { sha256Hex } from "./canonicalRequest";

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const BASE64URL_32_BYTES = /^[A-Za-z0-9_-]{43}$/;
const CONTROL = (value: string): boolean => Array.from(value).some(character => {
  const code = character.codePointAt(0) ?? 0;
  return code <= 0x1f || (code >= 0x7f && code <= 0x9f);
});
const BIDI_FORMAT = /[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/u;

export interface EnrollmentPublicKeys {
  readonly signingKeyId: string;
  readonly signingPublicJwk: JsonWebKey;
  readonly ecdhKeyId: string;
  readonly ecdhPublicJwk: JsonWebKey;
}

export interface BootstrapProofInput extends EnrollmentPublicKeys {
  readonly requestId: string;
  readonly deviceLabel: string;
  readonly bootstrapCode: string;
  readonly sign: (canonical: string) => Promise<Uint8Array>;
}

export interface PairProofInput extends EnrollmentPublicKeys {
  readonly pairingSessionId: string;
  readonly pairingNonce: string;
  readonly pairingRequestId: string;
  readonly deviceLabel: string;
  readonly pairingCode: string;
  readonly sign: (canonical: string) => Promise<Uint8Array>;
}

export interface BuiltEnrollmentRequest {
  readonly requestId: string;
  readonly requestHash: string;
  readonly body: Uint8Array;
  readonly path: "/v1/workspaces/bootstrap" | "/v1/devices/pair";
}

function decodeBase64Url(value: string): Uint8Array {
  if (!BASE64URL_32_BYTES.test(value)) throw new Error("Enrollment capability must be 32-byte base64url.");
  const normalized = value.replaceAll("-", "+").replaceAll("_", "/");
  const decoded = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
  const bytes = Uint8Array.from(decoded, character => character.charCodeAt(0));
  if (bytes.byteLength !== 32 || base64Url(bytes) !== value) {
    throw new Error("Enrollment capability must be canonical 32-byte base64url.");
  }
  return bytes;
}

function normalizeDeviceLabel(value: string): string {
  if (typeof value !== "string") throw new Error("Device label is required.");
  const label = value.normalize("NFC").trim();
  if (!label || Array.from(label).length > 64 || CONTROL(label) || BIDI_FORMAT.test(label)) {
    throw new Error("Device label must contain 1–64 safe Unicode code points.");
  }
  return label;
}

async function validatePublicJwk(value: JsonWebKey, expectedKeyOps: KeyUsage[]): Promise<void> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Enrollment public JWK is malformed.");
  const allowed = new Set(["kty", "crv", "x", "y", "ext", "key_ops"]);
  if (Object.keys(value).some(key => !allowed.has(key)) ||
      value.kty !== "EC" || value.crv !== "P-256" ||
      typeof value.x !== "string" || typeof value.y !== "string" ||
      !BASE64URL_32_BYTES.test(value.x) || !BASE64URL_32_BYTES.test(value.y) ||
      (value.ext !== undefined && value.ext !== true) ||
      (value.key_ops !== undefined &&
        (!Array.isArray(value.key_ops) || value.key_ops.length !== expectedKeyOps.length ||
          expectedKeyOps.some((item, index) => value.key_ops?.[index] !== item)))) {
    throw new Error("Enrollment public JWK failed strict P-256 validation.");
  }
  decodeBase64Url(value.x);
  decodeBase64Url(value.y);
  try {
    await globalThis.crypto.subtle.importKey(
      "jwk",
      value,
      { name: expectedKeyOps.length ? "ECDSA" : "ECDH", namedCurve: "P-256" },
      false,
      expectedKeyOps,
    );
  } catch {
    throw new Error("Enrollment public JWK is not a valid P-256 curve point.");
  }
}

async function validateKeys(keys: EnrollmentPublicKeys): Promise<void> {
  if (!UUID_V4.test(keys.signingKeyId) || !UUID_V4.test(keys.ecdhKeyId) ||
      keys.signingKeyId === keys.ecdhKeyId) throw new Error("Enrollment key IDs are invalid or reused.");
  await Promise.all([
    validatePublicJwk(keys.signingPublicJwk, ["verify"]),
    validatePublicJwk(keys.ecdhPublicJwk, []),
  ]);
  if (keys.signingPublicJwk.x === keys.ecdhPublicJwk.x &&
      keys.signingPublicJwk.y === keys.ecdhPublicJwk.y) {
    throw new Error("Signing and ECDH public keys must be independent.");
  }
}

export async function deviceFingerprintSha256(
  signingPublicJwk: JsonWebKey,
  ecdhPublicJwk: JsonWebKey
): Promise<string> {
  await Promise.all([
    validatePublicJwk(signingPublicJwk, ["verify"]),
    validatePublicJwk(ecdhPublicJwk, []),
  ]);
  const canonical = [
    "MYSTICOS-SHARED-NOTES-DEVICE-FINGERPRINT-V1",
    JSON.stringify({ kty: "EC", crv: "P-256", x: signingPublicJwk.x, y: signingPublicJwk.y }),
    JSON.stringify({ kty: "EC", crv: "P-256", x: ecdhPublicJwk.x, y: ecdhPublicJwk.y })
  ].join("\n");
  return sha256Hex(canonical);
}

function base64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

async function signProof(sign: (canonical: string) => Promise<Uint8Array>, canonical: string): Promise<string> {
  const signature = await sign(canonical);
  if (!(signature instanceof Uint8Array) || signature.byteLength !== 64) {
    throw new Error("Enrollment proof signer must return a 64-byte P1363 signature.");
  }
  return base64Url(signature);
}

export async function canonicalizeBootstrapProof(input: Omit<BootstrapProofInput, "sign">): Promise<string> {
  if (!UUID_V4.test(input.requestId)) throw new Error("Bootstrap request ID must be UUIDv4.");
  await validateKeys(input);
  const label = normalizeDeviceLabel(input.deviceLabel);
  const capabilityHash = await sha256Hex(decodeBase64Url(input.bootstrapCode));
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
    capabilityHash
  ].join("\n");
}

export async function canonicalizePairProof(input: Omit<PairProofInput, "sign">): Promise<string> {
  if (!UUID_V4.test(input.pairingSessionId) || !UUID_V4.test(input.pairingRequestId) ||
      !BASE64URL_32_BYTES.test(input.pairingNonce)) {
    throw new Error("Pairing session, nonce or request ID is malformed.");
  }
  decodeBase64Url(input.pairingNonce);
  await validateKeys(input);
  const label = normalizeDeviceLabel(input.deviceLabel);
  const capabilityHash = await sha256Hex(decodeBase64Url(input.pairingCode));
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
    capabilityHash
  ].join("\n");
}

export async function buildBootstrapEnrollmentRequest(input: BootstrapProofInput): Promise<BuiltEnrollmentRequest> {
  const canonical = await canonicalizeBootstrapProof(input);
  const proofSignature = await signProof(input.sign, canonical);
  const body = new TextEncoder().encode(JSON.stringify({
    schemaVersion: 1,
    bootstrapCode: input.bootstrapCode,
    requestId: input.requestId,
    deviceLabel: normalizeDeviceLabel(input.deviceLabel),
    signingKeyId: input.signingKeyId,
    signingPublicJwk: input.signingPublicJwk,
    ecdhKeyId: input.ecdhKeyId,
    ecdhPublicJwk: input.ecdhPublicJwk,
    proofSignature
  }));
  return { requestId: input.requestId, requestHash: await sha256Hex(canonical), body, path: "/v1/workspaces/bootstrap" };
}

export async function buildPairEnrollmentRequest(input: PairProofInput): Promise<BuiltEnrollmentRequest> {
  const canonical = await canonicalizePairProof(input);
  const proofSignature = await signProof(input.sign, canonical);
  const body = new TextEncoder().encode(JSON.stringify({
    schemaVersion: 1,
    pairingSessionId: input.pairingSessionId,
    pairingCode: input.pairingCode,
    pairingNonce: input.pairingNonce,
    pairingRequestId: input.pairingRequestId,
    deviceLabel: normalizeDeviceLabel(input.deviceLabel),
    signingKeyId: input.signingKeyId,
    signingPublicJwk: input.signingPublicJwk,
    ecdhKeyId: input.ecdhKeyId,
    ecdhPublicJwk: input.ecdhPublicJwk,
    proofSignature
  }));
  return { requestId: input.pairingRequestId, requestHash: await sha256Hex(canonical), body, path: "/v1/devices/pair" };
}
