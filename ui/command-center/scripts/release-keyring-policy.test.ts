// @vitest-environment node
import { generateKeyPairSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  assertReleasePrivateKeyMatchesTrustedKey,
  resolveTrustedReleaseKey,
} from "./release-keyring-policy.mjs";

const { publicKey, privateKey } = generateKeyPairSync("ed25519");
const { publicKey: otherPublicKey } = generateKeyPairSync("ed25519");
const pem = publicKey.export({ type: "spki", format: "pem" });
const otherPem = otherPublicKey.export({ type: "spki", format: "pem" });
const now = Date.parse("2026-12-01T12:00:00.000Z");

function keyEntry(overrides = {}) {
  return {
    keyId: "release-key-2026-a",
    algorithm: "Ed25519",
    publicKeyPem: pem,
    status: "active",
    notBefore: "2026-01-01T00:00:00.000Z",
    notAfter: null,
    verifyUntil: null,
    ...overrides,
  };
}

function keyring(keys = [keyEntry()]) {
  return JSON.stringify({ schemaVersion: 1, keys });
}

describe("external release key lifecycle policy", () => {
  it("resolves an active key for signing and verification", () => {
    expect(
      resolveTrustedReleaseKey({
        keyringJson: keyring(),
        keyId: "release-key-2026-a",
        operation: "sign",
        now,
      }).status,
    ).toBe("active");
    expect(
      resolveTrustedReleaseKey({
        keyringJson: keyring(),
        keyId: "release-key-2026-a",
        operation: "verify",
        now,
      }).publicKey.asymmetricKeyType,
    ).toBe("ed25519");
  });

  it("allows a retired key to verify within its retention window", () => {
    const retired = keyEntry({
      status: "retired",
      verifyUntil: "2027-01-01T00:00:00.000Z",
    });
    expect(
      resolveTrustedReleaseKey({
        keyringJson: keyring([retired]),
        keyId: retired.keyId,
        operation: "verify",
        now,
      }).status,
    ).toBe("retired");
  });

  it("rejects a retired key for new signing", () => {
    const retired = keyEntry({
      status: "retired",
      verifyUntil: "2027-01-01T00:00:00.000Z",
    });
    expect(() =>
      resolveTrustedReleaseKey({
        keyringJson: keyring([retired]),
        keyId: retired.keyId,
        operation: "sign",
        now,
      }),
    ).toThrow(/only active/i);
  });

  it("rejects revoked keys for signing and verification", () => {
    const revoked = keyEntry({ status: "revoked" });
    for (const operation of ["sign", "verify"]) {
      expect(() =>
        resolveTrustedReleaseKey({
          keyringJson: keyring([revoked]),
          keyId: revoked.keyId,
          operation,
          now,
        }),
      ).toThrow(/revoked/i);
    }
  });

  it("rejects retired keys after their verification deadline", () => {
    const retired = keyEntry({
      status: "retired",
      verifyUntil: "2026-11-01T00:00:00.000Z",
    });
    expect(() =>
      resolveTrustedReleaseKey({
        keyringJson: keyring([retired]),
        keyId: retired.keyId,
        operation: "verify",
        now,
      }),
    ).toThrow(/verification window has expired/i);
  });

  it("rejects keys outside their validity period", () => {
    const expired = keyEntry({ notAfter: "2026-11-30T00:00:00.000Z" });
    expect(() =>
      resolveTrustedReleaseKey({
        keyringJson: keyring([expired]),
        keyId: expired.keyId,
        operation: "verify",
        now,
      }),
    ).toThrow(/outside its validity period/i);
  });

  it("rejects unknown key IDs", () => {
    expect(() =>
      resolveTrustedReleaseKey({
        keyringJson: keyring(),
        keyId: "unknown-key",
        operation: "verify",
        now,
      }),
    ).toThrow(/unknown key ID/i);
  });

  it("rejects overlapping active signing keys during rotation", () => {
    const second = keyEntry({
      keyId: "release-key-2026-b",
      publicKeyPem: otherPem,
    });
    expect(() =>
      resolveTrustedReleaseKey({
        keyringJson: keyring([keyEntry(), second]),
        keyId: "release-key-2026-a",
        operation: "sign",
        now,
      }),
    ).toThrow(/only one active signing key/i);
  });

  it("rejects duplicate key IDs and unexpected fields", () => {
    expect(() =>
      resolveTrustedReleaseKey({
        keyringJson: keyring([keyEntry(), keyEntry()]),
        keyId: "release-key-2026-a",
        operation: "verify",
        now,
      }),
    ).toThrow(/unique valid identifiers/i);
    expect(() =>
      resolveTrustedReleaseKey({
        keyringJson: JSON.stringify({
          schemaVersion: 1,
          keys: [keyEntry({ trustMe: true })],
        }),
        keyId: "release-key-2026-a",
        operation: "verify",
        now,
      }),
    ).toThrow(/unexpected fields/i);
  });

  it("rejects malformed keyring and non-Ed25519 keys", () => {
    expect(() =>
      resolveTrustedReleaseKey({
        keyringJson: "{",
        keyId: "x",
        operation: "verify",
        now,
      }),
    ).toThrow(/valid JSON/i);
    expect(() =>
      resolveTrustedReleaseKey({
        keyringJson: keyring([
          keyEntry({ publicKeyPem: otherPem, algorithm: "RSA" }),
        ]),
        keyId: "release-key-2026-a",
        operation: "verify",
        now,
      }),
    ).toThrow(/invalid algorithm/i);
  });

  it("requires retired-key verification deadline and disallows active-key verifyUntil", () => {
    expect(() =>
      resolveTrustedReleaseKey({
        keyringJson: keyring([keyEntry({ status: "retired" })]),
        keyId: "release-key-2026-a",
        operation: "verify",
        now,
      }),
    ).toThrow(/require a verifyUntil/i);
    expect(() =>
      resolveTrustedReleaseKey({
        keyringJson: keyring([
          keyEntry({ verifyUntil: "2027-01-01T00:00:00.000Z" }),
        ]),
        keyId: "release-key-2026-a",
        operation: "verify",
        now,
      }),
    ).toThrow(/only retired keys/i);
  });

  it("checks that the isolated signer private key matches the active key ID", () => {
    const trusted = resolveTrustedReleaseKey({
      keyringJson: keyring(),
      keyId: "release-key-2026-a",
      operation: "sign",
      now,
    });
    expect(() =>
      assertReleasePrivateKeyMatchesTrustedKey(privateKey, trusted),
    ).not.toThrow();
    const wrong = resolveTrustedReleaseKey({
      keyringJson: keyring([keyEntry({ publicKeyPem: otherPem })]),
      keyId: "release-key-2026-a",
      operation: "sign",
      now,
    });
    expect(() =>
      assertReleasePrivateKeyMatchesTrustedKey(privateKey, wrong),
    ).toThrow(/does not match/i);
  });
});
