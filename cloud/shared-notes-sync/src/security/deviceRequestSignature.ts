export interface DeviceRequestCanonicalInput {
  method: string;
  pathAndQuery: string;
  timestampUnixSeconds: number;
  challengeId: string;
  nonceBase64Url: string;
  bodySha256Hex: string;
}

export interface DeviceRequestSignatureInput {
  request: DeviceRequestCanonicalInput;
  publicJwk: JsonWebKey;
  signatureBase64Url: string;
}

const SHA256_HEX = /^[0-9a-f]{64}$/;
const BASE64URL = /^[A-Za-z0-9_-]+$/;
const P256_COORDINATE = /^[A-Za-z0-9_-]{43}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function canonicalizeDeviceRequest(input: DeviceRequestCanonicalInput): string {
  const method = input.method.toUpperCase();
  if (!/^[A-Z]{3,10}$/.test(method)) throw new Error("Invalid HTTP method.");
  if (!input.pathAndQuery.startsWith("/") || /[\r\n]/.test(input.pathAndQuery)) {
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

function encodeBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/[+]/g, "-").replace(/[/]/g, "_").replace(/=+$/g, "");
}

function decodeSignature(value: string): Uint8Array {
  if (!BASE64URL.test(value) || value.length !== 86) {
    throw new Error("ECDSA P-256 signature must be 64-byte base64url P1363.");
  }

  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "==";
  const binary = atob(padded);
  if (binary.length !== 64) throw new Error("Invalid ECDSA P-256 signature length.");

  const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
  if (encodeBase64Url(bytes) !== value) {
    throw new Error("ECDSA P-256 signature must use canonical base64url encoding.");
  }
  return bytes;
}

function validatePublicJwk(jwk: JsonWebKey): void {
  if (
    jwk.kty !== "EC" ||
    jwk.crv !== "P-256" ||
    typeof jwk.x !== "string" ||
    !P256_COORDINATE.test(jwk.x) ||
    typeof jwk.y !== "string" ||
    !P256_COORDINATE.test(jwk.y) ||
    jwk.d !== undefined
  ) {
    throw new Error("Expected a public-only ECDSA P-256 JWK.");
  }

  if (jwk.alg !== undefined && jwk.alg !== "ES256") {
    throw new Error("Unsupported signing key algorithm.");
  }
  if (jwk.key_ops !== undefined && !jwk.key_ops.includes("verify")) {
    throw new Error("Signing public key is not permitted for verification.");
  }
}

export async function verifyDeviceRequestSignature(
  input: DeviceRequestSignatureInput,
): Promise<boolean> {
  const canonicalRequest = canonicalizeDeviceRequest(input.request);
  const signature = decodeSignature(input.signatureBase64Url);
  validatePublicJwk(input.publicJwk);

  const publicKey = await globalThis.crypto.subtle.importKey(
    "jwk",
    input.publicJwk,
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["verify"],
  );

  return globalThis.crypto.subtle.verify(
    { name: "ECDSA", hash: "SHA-256" },
    publicKey,
    signature,
    new TextEncoder().encode(canonicalRequest),
  );
}
