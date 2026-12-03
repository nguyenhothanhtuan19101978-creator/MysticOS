import { generateKeyPairSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  createLotteryEvidenceCaptureAuditCheckpoint,
} from "./LotteryEvidenceCaptureAuditCheckpoint.js";
import {
  createLotteryEvidenceCaptureAuditCheckpointArchiveRecord,
  parseLotteryEvidenceCaptureAuditCheckpointArchiveRecord,
  serializeLotteryEvidenceCaptureAuditCheckpointArchiveRecord,
  verifyLotteryEvidenceCaptureAuditCheckpointArchiveRecord,
  type LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver,
} from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";

function createFixture() {
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  const checkpoint = createLotteryEvidenceCaptureAuditCheckpoint(
    [],
    privateKey,
    "2026-12-03T10:00:00.000Z",
  );
  const record = createLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
    archiveRecordId: "xosomb-audit-checkpoint-000001",
    keyId: "mysticos-audit-signing",
    keyVersion: 1,
    archivedAt: "2026-12-03T10:01:00.000Z",
    checkpoint,
  });
  const trustedKeys: LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver = {
    resolve: async (keyId, keyVersion) => keyId === "mysticos-audit-signing" && keyVersion === 1
      ? { publicKey, status: "trusted" }
      : null,
  };
  return { record, publicKey, trustedKeys };
}

describe("LotteryEvidenceCaptureAuditCheckpointArchive", () => {
  it("creates a versioned envelope with a digest over the complete signed checkpoint", () => {
    const { record } = createFixture();
    expect(record).toMatchObject({
      schemaVersion: 1,
      archiveRecordId: "xosomb-audit-checkpoint-000001",
      keyId: "mysticos-audit-signing",
      keyVersion: 1,
      checkpoint: {
        schemaVersion: 1,
        algorithm: "sha256-merkle-ed25519-v1",
        sequence: 0,
      },
    });
    expect(record.checkpointDigest).toMatch(/^[a-f0-9]{64}$/);
    expect(Object.isFrozen(record)).toBe(true);
    expect(Object.isFrozen(record.checkpoint)).toBe(true);
  });

  it("serializes and parses deterministic canonical JSON without losing checkpoint fields", () => {
    const { record } = createFixture();
    const serialized = serializeLotteryEvidenceCaptureAuditCheckpointArchiveRecord(record);
    const parsed = parseLotteryEvidenceCaptureAuditCheckpointArchiveRecord(serialized);
    expect(parsed).toEqual(record);
    expect(serializeLotteryEvidenceCaptureAuditCheckpointArchiveRecord(parsed)).toBe(serialized);
  });

  it("rejects non-canonical JSON and unknown envelope fields", () => {
    const { record } = createFixture();
    const serialized = serializeLotteryEvidenceCaptureAuditCheckpointArchiveRecord(record);
    expect(() => parseLotteryEvidenceCaptureAuditCheckpointArchiveRecord(" " + serialized))
      .toThrow("not canonical");
    const withUnknownField = JSON.parse(serialized) as Record<string, unknown>;
    withUnknownField.untrustedPublicKey = "must-not-be-trusted";
    expect(() => parseLotteryEvidenceCaptureAuditCheckpointArchiveRecord(JSON.stringify(withUnknownField)))
      .toThrow("fields are malformed");
  });

  it("rejects tampered checkpoint bytes through the canonical payload digest", () => {
    const { record } = createFixture();
    const serialized = JSON.parse(serializeLotteryEvidenceCaptureAuditCheckpointArchiveRecord(record)) as {
      checkpoint: { issuedAt: string };
    };
    serialized.checkpoint.issuedAt = "2026-12-03T10:02:00.000Z";
    expect(() => parseLotteryEvidenceCaptureAuditCheckpointArchiveRecord(JSON.stringify(serialized)))
      .toThrow("checkpoint digest mismatch");
  });

  it("rejects malformed identities, key versions and non-canonical timestamps", () => {
    const { record } = createFixture();
    expect(() => createLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
      archiveRecordId: "../overwrite",
      keyId: "mysticos-audit-signing",
      keyVersion: 1,
      archivedAt: "2026-12-03T10:01:00.000Z",
      checkpoint: record.checkpoint,
    })).toThrow("identity or key ID");
    expect(() => createLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
      archiveRecordId: "valid-id",
      keyId: "mysticos-audit-signing",
      keyVersion: 0,
      archivedAt: "2026-12-03T10:01:00.000Z",
      checkpoint: record.checkpoint,
    })).toThrow("positive safe integer");
    expect(() => createLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
      archiveRecordId: "valid-id",
      keyId: "mysticos-audit-signing",
      keyVersion: 1,
      archivedAt: "2026-12-03T10:01:00Z",
      checkpoint: record.checkpoint,
    })).toThrow("canonical ISO timestamp");
  });

  it("verifies signatures only with an out-of-band trusted key resolver", async () => {
    const { record, trustedKeys } = createFixture();
    await expect(verifyLotteryEvidenceCaptureAuditCheckpointArchiveRecord({ record, trustedKeys }))
      .resolves.toEqual({ valid: true, errors: [] });
    await expect(verifyLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
      record,
      trustedKeys: { resolve: async () => null },
    })).resolves.toEqual({ valid: false, errors: ["unknown_signing_key"] });
  });

  it("rejects revoked signing keys even when the signature is cryptographically valid", async () => {
    const { record, publicKey } = createFixture();
    await expect(verifyLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
      record,
      trustedKeys: { resolve: async () => ({ publicKey, status: "revoked" }) },
    })).resolves.toEqual({ valid: false, errors: ["signing_key_revoked"] });
  });

  it("rejects a checkpoint signed by a different key", async () => {
    const { record } = createFixture();
    const { publicKey: unrelatedPublicKey } = generateKeyPairSync("ed25519");
    await expect(verifyLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
      record,
      trustedKeys: { resolve: async () => ({ publicKey: unrelatedPublicKey, status: "trusted" }) },
    })).resolves.toEqual({ valid: false, errors: ["checkpoint_signature_invalid"] });
  });
});
