import { describe, expect, it } from "vitest";
import { createCodeChallenge, createCodeVerifier, createOAuthState } from "./ZaloPkce.js";

describe("Zalo PKCE primitives", () => {
  it("creates a 43-character alphanumeric verifier and a URL-safe challenge", () => {
    const verifier = createCodeVerifier();
    expect(verifier).toMatch(/^[A-Za-z0-9]{43}$/);
    expect(createCodeChallenge(verifier)).toMatch(/^[A-Za-z0-9+/]{43}$/);
  });

  it("creates independent high-entropy states", () => {
    expect(createOAuthState()).toMatch(/^[a-f0-9]{64}$/);
    expect(createOAuthState()).not.toBe(createOAuthState());
  });

  it("rejects malformed verifiers", () => {
    expect(() => createCodeChallenge("short")).toThrow(/verifier/i);
  });
});
