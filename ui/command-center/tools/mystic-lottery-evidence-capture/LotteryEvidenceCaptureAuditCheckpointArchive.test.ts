import { generateKeyPairSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import { createLotteryEvidenceCaptureAuditCheckpoint } from "./LotteryEvidenceCaptureAuditCheckpoint.js";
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
    resolve: async (keyId, keyVersion) =>
      keyId === "mysticos-audit-signing" && keyVersion === 1
        ? { publicKey, status: "trusted" }
        : null,
  };
  return { record, privateKey, publicKey, trustedKeys };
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
    const serialized =
      serializeLotteryEvidenceCaptureAuditCheckpointArchiveRecord(record);
    const parsed =
      parseLotteryEvidenceCaptureAuditCheckpointArchiveRecord(serialized);
    expect(parsed).toEqual(record);
    expect(
      serializeLotteryEvidenceCaptureAuditCheckpointArchiveRecord(parsed),
    ).toBe(serialized);
  });

  it("rejects non-canonical JSON and unknown envelope fields", () => {
    const { record } = createFixture();
    const serialized =
      serializeLotteryEvidenceCaptureAuditCheckpointArchiveRecord(record);
    expect(() =>
      parseLotteryEvidenceCaptureAuditCheckpointArchiveRecord(" " + serialized),
    ).toThrow("not canonical");
    const withUnknownField = JSON.parse(serialized) as Record<string, unknown>;
    withUnknownField.untrustedPublicKey = "must-not-be-trusted";
    expect(() =>
      parseLotteryEvidenceCaptureAuditCheckpointArchiveRecord(
        JSON.stringify(withUnknownField),
      ),
    ).toThrow("fields are malformed");
  });

  it("rejects tampered checkpoint bytes through the canonical payload digest", () => {
    const { record } = createFixture();
    const serialized = JSON.parse(
      serializeLotteryEvidenceCaptureAuditCheckpointArchiveRecord(record),
    ) as {
      checkpoint: { issuedAt: string };
    };
    serialized.checkpoint.issuedAt = "2026-12-03T10:02:00.000Z";
    expect(() =>
      parseLotteryEvidenceCaptureAuditCheckpointArchiveRecord(
        JSON.stringify(serialized),
      ),
    ).toThrow("checkpoint digest mismatch");
  });

  it("rejects malformed identities, key versions and non-canonical timestamps", () => {
    const { record } = createFixture();
    expect(() =>
      createLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
        archiveRecordId: "../overwrite",
        keyId: "mysticos-audit-signing",
        keyVersion: 1,
        archivedAt: "2026-12-03T10:01:00.000Z",
        checkpoint: record.checkpoint,
      }),
    ).toThrow("identity or key ID");
    expect(() =>
      createLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
        archiveRecordId: "valid-id",
        keyId: "mysticos-audit-signing",
        keyVersion: 0,
        archivedAt: "2026-12-03T10:01:00.000Z",
        checkpoint: record.checkpoint,
      }),
    ).toThrow("positive safe integer");
    expect(() =>
      createLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
        archiveRecordId: "valid-id",
        keyId: "mysticos-audit-signing",
        keyVersion: 1,
        archivedAt: "2026-12-03T10:01:00Z",
        checkpoint: record.checkpoint,
      }),
    ).toThrow("canonical ISO timestamp");
  });

  it("verifies signatures only with an out-of-band trusted key resolver", async () => {
    const { record, trustedKeys } = createFixture();
    await expect(
      verifyLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
        record,
        trustedKeys,
      }),
    ).resolves.toEqual({ valid: true, errors: [] });
    await expect(
      verifyLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
        record,
        trustedKeys: { resolve: async () => null },
      }),
    ).resolves.toEqual({ valid: false, errors: ["unknown_signing_key"] });
  });

  it("rejects revoked signing keys even when the signature is cryptographically valid", async () => {
    const { record, publicKey } = createFixture();
    await expect(
      verifyLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
        record,
        trustedKeys: {
          resolve: async () => ({ publicKey, status: "revoked" }),
        },
      }),
    ).resolves.toEqual({ valid: false, errors: ["signing_key_revoked"] });
  });

  it("rejects a checkpoint signed by a different key", async () => {
    const { record } = createFixture();
    const { publicKey: unrelatedPublicKey } = generateKeyPairSync("ed25519");
    await expect(
      verifyLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
        record,
        trustedKeys: {
          resolve: async () => ({
            publicKey: unrelatedPublicKey,
            status: "trusted",
          }),
        },
      }),
    ).resolves.toEqual({
      valid: false,
      errors: ["checkpoint_signature_invalid"],
    });
  });

  it("enforces append-only identity, exact-byte retries and delete rejection in the fake provider", async () => {
    const { record, trustedKeys } = createFixture();
    class FakeArchiveProvider {
      private records = new Map<string, string>();
      private lastSequence = -1;
      async append(serialized: string): Promise<string> {
        const parsed =
          parseLotteryEvidenceCaptureAuditCheckpointArchiveRecord(serialized);
        const checked =
          await verifyLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
            record: parsed,
            trustedKeys,
          });
        if (!checked.valid) throw new Error("invalid archive checkpoint");
        const existing = this.records.get(parsed.archiveRecordId);
        if (existing !== undefined) {
          if (existing !== serialized)
            throw new Error("archive overwrite forbidden");
          return parsed.archiveRecordId;
        }
        if (parsed.checkpoint.sequence !== this.lastSequence + 1)
          throw new Error("sequence rollback or gap");
        this.records.set(parsed.archiveRecordId, serialized);
        this.lastSequence = parsed.checkpoint.sequence;
        return parsed.archiveRecordId;
      }
      async get(id: string): Promise<string | null> {
        return this.records.get(id) ?? null;
      }
      async delete(): Promise<never> {
        throw new Error("archive deletion forbidden");
      }
    }
    const provider = new FakeArchiveProvider();
    const canonical =
      serializeLotteryEvidenceCaptureAuditCheckpointArchiveRecord(record);
    await expect(provider.append(canonical)).resolves.toBe(
      record.archiveRecordId,
    );
    await expect(provider.append(canonical)).resolves.toBe(
      record.archiveRecordId,
    );
    await expect(provider.get(record.archiveRecordId)).resolves.toBe(canonical);
    await expect(provider.delete()).rejects.toThrow("deletion forbidden");
    const changed = createLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
      archiveRecordId: record.archiveRecordId,
      keyId: record.keyId,
      keyVersion: record.keyVersion,
      archivedAt: "2026-12-03T10:02:00.000Z",
      checkpoint: record.checkpoint,
    });
    await expect(
      provider.append(
        serializeLotteryEvidenceCaptureAuditCheckpointArchiveRecord(changed),
      ),
    ).rejects.toThrow("overwrite forbidden");
  });

  it("rejects sequence gaps and rollback without mutating the fake archive", async () => {
    const { record, privateKey, trustedKeys } = createFixture();
    class FakeArchiveProvider {
      private records = new Map<string, string>();
      private lastSequence = -1;
      async append(serialized: string): Promise<void> {
        const parsed =
          parseLotteryEvidenceCaptureAuditCheckpointArchiveRecord(serialized);
        const checked =
          await verifyLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
            record: parsed,
            trustedKeys,
          });
        if (!checked.valid) throw new Error("invalid checkpoint");
        if (parsed.checkpoint.sequence !== this.lastSequence + 1)
          throw new Error("sequence rollback or gap");
        this.records.set(parsed.archiveRecordId, serialized);
        this.lastSequence = parsed.checkpoint.sequence;
      }
      get size(): number {
        return this.records.size;
      }
    }
    const provider = new FakeArchiveProvider();
    const gapCheckpoint = createLotteryEvidenceCaptureAuditCheckpoint(
      [
        {
          sequence: 1,
          idempotency_key: "audit-entry-1",
          event_hash: "a".repeat(64),
          previous_chain_hash: "0".repeat(64),
          chain_hash: "b".repeat(64),
          algorithm_version: 1,
        },
        {
          sequence: 2,
          idempotency_key: "audit-entry-2",
          event_hash: "c".repeat(64),
          previous_chain_hash: "b".repeat(64),
          chain_hash: "d".repeat(64),
          algorithm_version: 1,
        },
      ],
      privateKey,
      "2026-12-03T10:00:00.000Z",
    );
    const gap = createLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
      archiveRecordId: "checkpoint-gap",
      keyId: record.keyId,
      keyVersion: record.keyVersion,
      archivedAt: "2026-12-03T10:02:00.000Z",
      checkpoint: gapCheckpoint,
    });
    await expect(
      provider.append(
        serializeLotteryEvidenceCaptureAuditCheckpointArchiveRecord(gap),
      ),
    ).rejects.toThrow("sequence rollback or gap");
    expect(provider.size).toBe(0);
    await provider.append(
      serializeLotteryEvidenceCaptureAuditCheckpointArchiveRecord(record),
    );
    await expect(
      provider.append(
        serializeLotteryEvidenceCaptureAuditCheckpointArchiveRecord(record),
      ),
    ).rejects.toThrow("sequence rollback or gap");
    expect(provider.size).toBe(1);
  });

  it("rejects unsupported algorithms and invalid signatures before archive append", async () => {
    const { record, trustedKeys } = createFixture();
    const unsupported = JSON.parse(
      serializeLotteryEvidenceCaptureAuditCheckpointArchiveRecord(record),
    ) as {
      checkpoint: { algorithm: string };
    };
    unsupported.checkpoint.algorithm = "sha512-unknown";
    expect(() =>
      parseLotteryEvidenceCaptureAuditCheckpointArchiveRecord(
        JSON.stringify(unsupported),
      ),
    ).toThrow("malformed or uses an unsupported version");
    const badSignature =
      createLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
        archiveRecordId: record.archiveRecordId,
        keyId: record.keyId,
        keyVersion: record.keyVersion,
        archivedAt: record.archivedAt,
        checkpoint: {
          ...record.checkpoint,
          signature: Buffer.from("invalid").toString("base64"),
        },
      });
    await expect(
      verifyLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
        record: badSignature,
        trustedKeys,
      }),
    ).resolves.toEqual({
      valid: false,
      errors: ["checkpoint_signature_invalid"],
    });
  });
});
