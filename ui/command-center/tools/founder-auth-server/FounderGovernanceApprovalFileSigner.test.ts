import { generateKeyPairSync, verify as verifyBytes } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { FounderGovernanceApprovalFileSigner } from "./FounderGovernanceApprovalFileSigner.js";

describe("FounderGovernanceApprovalFileSigner", () => {
  const directories: string[] = [];

  afterEach(() => {
    directories.splice(0).forEach((directory) => {
      rmSync(directory, { recursive: true, force: true });
    });
  });

  function createFixture() {
    const directory = mkdtempSync(
      join(tmpdir(), "mysticos-founder-governance-signer-"),
    );
    directories.push(directory);
    const keys = generateKeyPairSync("ed25519");
    const privateKeyFile = join(directory, "founder-governance-private.pem");
    writeFileSync(
      privateKeyFile,
      keys.privateKey.export({ type: "pkcs8", format: "pem" }),
      { mode: 0o600 },
    );
    const trustedPublicKeyPem = keys.publicKey
      .export({
        type: "spki",
        format: "pem",
      })
      .toString();

    return {
      directory,
      privateKeyFile,
      trustedPublicKeyPem,
      keys,
      options: {
        keyId: "founder-governance-key-01",
        privateKeyFile,
        trustedPublicKeyPem,
      },
    };
  }

  it("signs payloads with the configured Ed25519 key", () => {
    const fixture = createFixture();
    const signer = new FounderGovernanceApprovalFileSigner(fixture.options);
    const payload = Buffer.from("governance approval payload");
    const signature = signer.sign(payload);

    expect(signer.keyId).toBe("founder-governance-key-01");
    expect(signature).toHaveLength(64);
    expect(verifyBytes(null, payload, fixture.keys.publicKey, signature)).toBe(
      true,
    );
  });

  it("rejects a private key that does not match the trusted public key", () => {
    const fixture = createFixture();
    const other = generateKeyPairSync("ed25519");
    const trustedPublicKeyPem = other.publicKey
      .export({ type: "spki", format: "pem" })
      .toString();

    expect(
      () =>
        new FounderGovernanceApprovalFileSigner({
          ...fixture.options,
          trustedPublicKeyPem,
        }),
    ).toThrow(/does not match/u);
  });

  it("rejects non-Ed25519 private keys", () => {
    const fixture = createFixture();
    const rsa = generateKeyPairSync("rsa", { modulusLength: 2048 });
    writeFileSync(
      fixture.privateKeyFile,
      rsa.privateKey.export({ type: "pkcs8", format: "pem" }),
    );

    expect(
      () => new FounderGovernanceApprovalFileSigner(fixture.options),
    ).toThrow(/must be Ed25519/u);
  });

  it("rejects missing files, relative paths, and invalid key identifiers", () => {
    const fixture = createFixture();

    expect(
      () =>
        new FounderGovernanceApprovalFileSigner({
          ...fixture.options,
          privateKeyFile: "relative-key.pem",
        }),
    ).toThrow(/configuration/u);

    expect(
      () =>
        new FounderGovernanceApprovalFileSigner({
          ...fixture.options,
          keyId: "invalid\nkey",
        }),
    ).toThrow(/configuration/u);

    expect(
      () =>
        new FounderGovernanceApprovalFileSigner({
          ...fixture.options,
          privateKeyFile: join(fixture.directory, "missing.pem"),
        }),
    ).toThrow(/unavailable/u);
  });

  it("rejects a symbolic-link key file", () => {
    const fixture = createFixture();
    const linkPath = join(fixture.directory, "linked-key.pem");
    try {
      symlinkSync(fixture.privateKeyFile, linkPath);
    } catch {
      return;
    }

    expect(
      () =>
        new FounderGovernanceApprovalFileSigner({
          ...fixture.options,
          privateKeyFile: linkPath,
        }),
    ).toThrow(/regular file/u);
  });

  it("rejects malformed PEM and non-Ed25519 trusted public keys", () => {
    const fixture = createFixture();
    writeFileSync(fixture.privateKeyFile, "not a PEM");

    expect(
      () => new FounderGovernanceApprovalFileSigner(fixture.options),
    ).toThrow(/PEM is invalid/u);

    const rsa = generateKeyPairSync("rsa", { modulusLength: 2048 });
    writeFileSync(
      fixture.privateKeyFile,
      fixture.keys.privateKey.export({ type: "pkcs8", format: "pem" }),
    );

    expect(
      () =>
        new FounderGovernanceApprovalFileSigner({
          ...fixture.options,
          trustedPublicKeyPem: rsa.publicKey
            .export({ type: "spki", format: "pem" })
            .toString(),
        }),
    ).toThrow(/trusted public key must be Ed25519/u);
  });
});
