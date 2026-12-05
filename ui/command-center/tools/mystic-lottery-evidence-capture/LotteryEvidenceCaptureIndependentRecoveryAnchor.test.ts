import { generateKeyPairSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  digestLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  parseLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  verifyLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  type LotteryEvidenceCaptureIndependentRecoveryAnchorUnsignedStatement,
} from "./LotteryEvidenceCaptureIndependentRecoveryAnchor.js";

function fixture() {
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  const statement: LotteryEvidenceCaptureIndependentRecoveryAnchorUnsignedStatement = {
    schemaVersion: 1,
    domain: "mystic-lottery-independent-recovery-anchor-v1",
    anchorSequence: 1,
    previousAnchorDigest: null,
    auditEventSequence: 0,
    auditHeadHash: "0".repeat(64),
    archiveSequence: 1,
    archiveHeadCheckpointDigest: "a".repeat(64),
    checkpointSequence: 0,
    checkpointDigest: "b".repeat(64),
    issuedAt: "2026-12-05T00:00:00.000Z",
    keyId: "synthetic-anchor-key",
    keyVersion: 1,
  };
  const trustedKeys = {
    resolve: async (keyId: string, keyVersion: number) =>
      keyId === statement.keyId && keyVersion === statement.keyVersion
        ? { publicKey, status: "trusted" as const }
        : null,
  };
  return { privateKey, publicKey, statement, trustedKeys };
}

describe("LotteryEvidenceCaptureIndependentRecoveryAnchor", () => {
  it("signs, serializes, parses and verifies a canonical genesis statement", async () => {
    const { privateKey, statement, trustedKeys } = fixture();
    const signed = createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
      statement, privateKey,
    });
    const bytes = serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(signed);
    expect(parseLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(bytes)).toEqual(signed);
    await expect(verifyLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
      statement: signed, trustedKeys,
    })).resolves.toEqual({ valid: true, errors: [] });
    expect(digestLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(signed)).toMatch(/^[a-f0-9]{64}$/);
  });

  it("rejects tampered payloads and unknown signing keys", async () => {
    const { privateKey, statement, trustedKeys } = fixture();
    const signed = createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({ statement, privateKey });
    const tampered = { ...signed, auditEventSequence: 9 };
    await expect(verifyLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
      statement: tampered, trustedKeys,
    })).resolves.toMatchObject({ valid: false, errors: ["anchor_signature_invalid"] });
    await expect(verifyLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
      statement: signed, trustedKeys: { resolve: async () => null },
    })).resolves.toMatchObject({ valid: false, errors: ["anchor_signing_key_unknown"] });
  });

  it("rejects revoked keys and malformed or non-canonical bytes", async () => {
    const { privateKey, publicKey, statement } = fixture();
    const signed = createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({ statement, privateKey });
    await expect(verifyLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
      statement: signed,
      trustedKeys: { resolve: async () => ({ publicKey, status: "revoked" as const }) },
    })).resolves.toMatchObject({ valid: false, errors: ["anchor_signing_key_revoked"] });
    const bytes = serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(signed);
    expect(() => parseLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(" " + bytes))
      .toThrow("not canonical");
    expect(() => parseLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
      JSON.stringify({ ...JSON.parse(bytes), unexpected: true }),
    )).toThrow("fields are malformed");
  });

  it("requires predecessor binding for non-genesis anchors and canonical timestamps", () => {
    const { privateKey, statement } = fixture();
    expect(() => createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
      privateKey,
      statement: { ...statement, anchorSequence: 2 },
    })).toThrow("requires a predecessor");
    expect(() => createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
      privateKey,
      statement: { ...statement, issuedAt: "yesterday" },
    })).toThrow("canonical ISO timestamp");
  });
});
