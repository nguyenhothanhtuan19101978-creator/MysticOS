import { createHash, randomBytes } from "node:crypto";

const VERIFIER_ALPHABET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
const VERIFIER_LENGTH = 43;

/** Zalo V4 requires a 43-character alphanumeric verifier. */
export function createCodeVerifier(): string {
  let verifier = "";
  while (verifier.length < VERIFIER_LENGTH) {
    for (const byte of randomBytes(64)) {
      // Reject the small biased tail so every alphabet character is uniform.
      if (byte >= 248) continue;
      verifier += VERIFIER_ALPHABET[byte % VERIFIER_ALPHABET.length];
      if (verifier.length === VERIFIER_LENGTH) break;
    }
  }
  return verifier;
}

/** Zalo V4 documents Base64(SHA-256(verifier)) without padding. */
export function createCodeChallenge(verifier: string): string {
  if (!/^[A-Za-z0-9]{43}$/.test(verifier)) {
    throw new Error("Invalid Zalo PKCE code verifier");
  }
  return createHash("sha256")
    .update(verifier, "ascii")
    .digest("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function createOAuthState(): string {
  return randomBytes(32).toString("hex");
}
