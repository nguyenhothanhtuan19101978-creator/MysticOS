import { describe, expect, it } from "vitest";
import {
  createZaloQrPairingCode,
  digestZaloQrPairingCode,
  isZaloQrPairingActive,
  isZaloQrPairingCode,
  ZALO_QR_PAIRING_TTL_MS,
} from "./ZaloQrPairingProtocol.js";

describe("MysticOS Zalo QR pairing protocol", () => {
  it("creates unique URL-safe capabilities and exposes only a one-way digest", () => {
    const first = createZaloQrPairingCode();
    const second = createZaloQrPairingCode();
    expect(first).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(second).not.toBe(first);
    expect(isZaloQrPairingCode(first)).toBe(true);
    expect(digestZaloQrPairingCode(first)).toMatch(/^[a-f0-9]{64}$/);
    expect(digestZaloQrPairingCode(first)).not.toBe(first);
  });

  it("rejects malformed pairing capabilities", () => {
    for (const value of ["", "short", "a".repeat(42), "a".repeat(44), "a".repeat(42) + "!"]) {
      expect(isZaloQrPairingCode(value)).toBe(false);
      expect(() => digestZaloQrPairingCode(value)).toThrow();
    }
  });

  it("accepts only a valid, unexpired pairing window within the TTL", () => {
    expect(isZaloQrPairingActive(1_000, 1_000 + ZALO_QR_PAIRING_TTL_MS, 1_001)).toBe(true);
    expect(isZaloQrPairingActive(1_000, 1_000 + ZALO_QR_PAIRING_TTL_MS, 1_000 + ZALO_QR_PAIRING_TTL_MS)).toBe(false);
    expect(isZaloQrPairingActive(1_000, 1_000 + ZALO_QR_PAIRING_TTL_MS + 1, 1_001)).toBe(false);
    expect(isZaloQrPairingActive(2_000, 1_000, 1_500)).toBe(false);
    expect(isZaloQrPairingActive(2_000, 3_000, 1_500)).toBe(false);
  });
});
