import { createHash, randomBytes } from "node:crypto";

/**
 * MysticOS-owned cross-device pairing capability.
 *
 * This is not a Zalo QR-login API. The code identifies a pending MysticOS
 * pairing; the phone must still complete the normal Zalo OAuth V4 flow.
 * Provider tokens and Founder credentials must never be encoded in the QR.
 */
export const ZALO_QR_PAIRING_TTL_MS = 3 * 60 * 1000;
export const ZALO_QR_PAIRING_CODE_BYTES = 32;

export function createZaloQrPairingCode(): string {
  return randomBytes(ZALO_QR_PAIRING_CODE_BYTES).toString("base64url");
}

export function isZaloQrPairingCode(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{43}$/.test(value);
}

export function digestZaloQrPairingCode(value: string): string {
  if (!isZaloQrPairingCode(value)) {
    throw new Error("Invalid Zalo QR pairing capability");
  }
  return createHash("sha256").update(value, "utf8").digest("hex");
}

export function isZaloQrPairingActive(
  createdAt: number,
  expiresAt: number,
  now: number,
): boolean {
  return Number.isSafeInteger(createdAt) &&
    Number.isSafeInteger(expiresAt) &&
    Number.isSafeInteger(now) &&
    createdAt >= 0 &&
    expiresAt > createdAt &&
    now >= createdAt &&
    now < expiresAt &&
    expiresAt - createdAt <= ZALO_QR_PAIRING_TTL_MS;
}
