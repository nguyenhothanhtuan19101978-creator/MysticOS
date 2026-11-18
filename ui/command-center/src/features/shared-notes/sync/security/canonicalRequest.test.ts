import { describe, expect, it } from "vitest";
import { canonicalizeDeviceRequest, canonicalRequestHash, sha256Hex } from "./canonicalRequest";

const vector = {
  method: "post",
  pathAndQuery: "/v1/sync/push",
  timestampUnixSeconds: 1794971045,
  challengeId: "123e4567-e89b-42d3-a456-426614174000",
  nonceBase64Url: "AAECAwQFBgcICQoLDA0ODw",
  bodySha256Hex: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
};

describe("canonical device request", () => {
  it("emits the exact newline-delimited v1 signing string", () => {
    expect(canonicalizeDeviceRequest(vector)).toBe([
      "MYSTICOS-SHARED-NOTES-REQUEST-V1",
      "POST",
      "/v1/sync/push",
      "1794971045",
      "123e4567-e89b-42d3-a456-426614174000",
      "AAECAwQFBgcICQoLDA0ODw",
      "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    ].join("\n"));
  });

  it("hashes a canonical request deterministically", async () => {
    const first = await canonicalRequestHash(vector);
    const second = await canonicalRequestHash(vector);
    expect(first).toBe(second);
    expect(first).toMatch(/^[0-9a-f]{64}$/);
  });

  it("computes the standard SHA-256 empty-body vector", async () => {
    expect(await sha256Hex("")).toBe("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
  });

  it.each([
    [{ ...vector, pathAndQuery: "v1/sync/push" }],
    [{ ...vector, pathAndQuery: "/v1/sync/push\nX-Injected: yes" }],
    [{ ...vector, challengeId: "not-a-uuid" }],
    [{ ...vector, nonceBase64Url: "bad+nonce" }],
    [{ ...vector, bodySha256Hex: "ABC" }],
    [{ ...vector, timestampUnixSeconds: 1.5 }],
  ])("rejects malformed signed request fields", input => {
    expect(() => canonicalizeDeviceRequest(input)).toThrow();
  });
});
