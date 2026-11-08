import { describe, expect, it } from "vitest";
import {
  hashFounderSecret,
  verifyFounderSecret,
} from "./FounderSecretVerifier.js";

describe("server-only Founder secret verifier", () => {
  it("verifies the correct secret using a salted scrypt verifier", async () => {
    const verifier = await hashFounderSecret("a-strong-founder-secret");

    expect(verifier.split("$").slice(0, 4)).toEqual([
      "scrypt",
      "32768",
      "8",
      "1",
    ]);
    await expect(
      verifyFounderSecret("a-strong-founder-secret", verifier),
    ).resolves.toBe(true);
  });

  it("rejects an incorrect secret", async () => {
    const verifier = await hashFounderSecret("a-strong-founder-secret");

    await expect(
      verifyFounderSecret("a-different-founder-secret", verifier),
    ).resolves.toBe(false);
  });

  it("uses an independent random salt for every verifier", async () => {
    const first = await hashFounderSecret("a-strong-founder-secret");
    const second = await hashFounderSecret("a-strong-founder-secret");

    expect(first).not.toBe(second);
    await expect(
      verifyFounderSecret("a-strong-founder-secret", second),
    ).resolves.toBe(true);
  });

  it.each([
    "",
    "short",
    "x".repeat(1_025),
  ])("rejects secrets outside the supported byte length", async (secret) => {
    await expect(hashFounderSecret(secret)).rejects.toThrow(
      "12 to 1024 UTF-8 bytes",
    );
    await expect(
      verifyFounderSecret(secret, "not-a-verifier"),
    ).resolves.toBe(false);
  });

  it.each([
    "",
    "legacy-32-bit-hash",
    "scrypt$1$8$1$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "scrypt$32768$8$1$invalid$invalid",
  ])("fails closed for malformed or unsupported verifier %s", async (verifier) => {
    await expect(
      verifyFounderSecret("a-strong-founder-secret", verifier),
    ).resolves.toBe(false);
  });

  it("does not serialize the plaintext secret", async () => {
    const secret = "a-strong-founder-secret";
    const verifier = await hashFounderSecret(secret);

    expect(verifier).not.toContain(secret);
    expect(verifier).toMatch(/^scrypt\$32768\$8\$1\$/);
  });
});
