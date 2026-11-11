import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const SCRYPT_N = 32_768;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LENGTH = 64;
const SALT_LENGTH = 16;
const MAX_MEMORY = 64 * 1024 * 1024;
const MIN_SECRET_BYTES = 12;
const MAX_SECRET_BYTES = 1_024;

function validateSecret(secret: string): boolean {
  const byteLength = Buffer.byteLength(secret, "utf8");
  return byteLength >= MIN_SECRET_BYTES && byteLength <= MAX_SECRET_BYTES;
}

/**
 * Checks the supported serialized format without performing an expensive
 * derivation. This is format validation only, not proof that a secret matches.
 *
 * Temporary buffers are cleared after validation.
 */
export function isSupportedFounderSecretVerifier(
  encodedVerifier: string,
): boolean {
  if (typeof encodedVerifier !== "string") {
    return false;
  }

  const parts = encodedVerifier.split("$");

  if (
    parts.length !== 6 ||
    parts[0] !== "scrypt" ||
    parts[1] !== String(SCRYPT_N) ||
    parts[2] !== String(SCRYPT_R) ||
    parts[3] !== String(SCRYPT_P) ||
    !/^[A-Za-z0-9_-]{22}$/.test(parts[4]) ||
    !/^[A-Za-z0-9_-]{86}$/.test(parts[5])
  ) {
    return false;
  }

  const salt = Buffer.from(parts[4], "base64url");
  const expectedKey = Buffer.from(parts[5], "base64url");

  try {
    return (
      salt.byteLength === SALT_LENGTH &&
      expectedKey.byteLength === KEY_LENGTH &&
      salt.toString("base64url") === parts[4] &&
      expectedKey.toString("base64url") === parts[5]
    );
  } finally {
    salt.fill(0);
    expectedKey.fill(0);
  }
}

function deriveKey(secret: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(
      secret,
      salt,
      KEY_LENGTH,
      {
        N: SCRYPT_N,
        r: SCRYPT_R,
        p: SCRYPT_P,
        maxmem: MAX_MEMORY,
      },
      (error, derivedKey) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(derivedKey);
      },
    );
  });
}

/**
 * Server-only Founder secret verifier.
 *
 * Keep this module under tools/founder-auth-server and never import it from
 * src/, Vite client code, or any browser entry point. The serialized verifier
 * contains a random salt and a scrypt-derived key, never the plaintext secret.
 *
 * Buffer cleanup is best-effort. It clears application-owned buffers but
 * cannot guarantee zeroization of internal Node.js/OpenSSL memory or copies
 * created by the JavaScript runtime.
 */
export async function hashFounderSecret(secret: string): Promise<string> {
  if (typeof secret !== "string" || !validateSecret(secret)) {
    throw new Error("Founder secret must contain 12 to 1024 UTF-8 bytes");
  }

  const salt = randomBytes(SALT_LENGTH);
  let derivedKey: Buffer | undefined;

  try {
    derivedKey = await deriveKey(secret, salt);

    return [
      "scrypt",
      String(SCRYPT_N),
      String(SCRYPT_R),
      String(SCRYPT_P),
      salt.toString("base64url"),
      derivedKey.toString("base64url"),
    ].join("$");
  } finally {
    derivedKey?.fill(0);
    salt.fill(0);
  }
}

/**
 * Returns false for malformed, unsupported, or non-matching verifier records.
 * Expensive derivation is asynchronous to avoid blocking the Node event loop.
 *
 * Temporary key and salt buffers are cleared whether verification succeeds
 * or fails.
 */
export async function verifyFounderSecret(
  secret: string,
  encodedVerifier: string,
): Promise<boolean> {
  if (
    typeof secret !== "string" ||
    !validateSecret(secret) ||
    !isSupportedFounderSecretVerifier(encodedVerifier)
  ) {
    return false;
  }

  const parts = encodedVerifier.split("$");
  const salt = Buffer.from(parts[4], "base64url");
  const expectedKey = Buffer.from(parts[5], "base64url");

  let actualKey: Buffer | undefined;

  try {
    actualKey = await deriveKey(secret, salt);

    return timingSafeEqual(actualKey, expectedKey);
  } catch {
    return false;
  } finally {
    actualKey?.fill(0);
    salt.fill(0);
    expectedKey.fill(0);
  }
}
