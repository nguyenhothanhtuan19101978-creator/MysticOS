import { generateKeyPairSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  createLotteryEvidenceCaptureAuditCheckpoint,
} from "./LotteryEvidenceCaptureAuditCheckpoint.js";
import {
  createLotteryEvidenceCaptureAuditCheckpointArchiveRecord,
} from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import {
  verifyLotteryEvidenceCaptureAuditCheckpointArchiveChain,
  type LotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
} from "./LotteryEvidenceCaptureAuditCheckpointArchiveChain.js";

function createFixture() {
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  const trustedKeys = {
    resolve: async (keyId: string, keyVersion: number) =>
      keyId === "test-key" && keyVersion === 1
        ? { publicKey, status: "trusted" as const }
        : null,
  };
  const firstCheckpoint = createLotteryEvidenceCaptureAuditCheckpoint(
    [],
    privateKey,
    "2026-12-05T08:00:00.000Z",
  );
  const firstRecord = createLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
    archiveRecordId: "synthetic-checkpoint-000001",
    keyId: "test-key",
    keyVersion: 1,
    archivedAt: "2026-12-05T08:00:01.000Z",
    checkpoint: firstCheckpoint,
  });
  const secondCheckpoint = createLotteryEvidenceCaptureAuditCheckpoint(
    [{
      sequence: 1,
      idempotency_key: "synthetic-audit-entry-1",
      event_hash: "a".repeat(64),
      previous_chain_hash: "0".repeat(64),
      chain_hash: "b".repeat(64),
      algorithm_version: 1,
    }],
    privateKey,
    "2026-12-05T08:01:00.000Z",
  );
  const secondRecord = createLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
    archiveRecordId: "synthetic-checkpoint-000002",
    keyId: "test-key",
    keyVersion: 1,
    archivedAt: "2026-12-05T08:01:01.000Z",
    checkpoint: secondCheckpoint,
  });
  const entries: LotteryEvidenceCaptureAuditCheckpointArchiveChainEntry[] = [
    { archiveSequence: 1, previousCheckpointDigest: null, record: firstRecord },
    {
      archiveSequence: 2,
      previousCheckpointDigest: firstRecord.checkpointDigest,
      record: secondRecord,
    },
  ];
  return { entries, firstRecord, secondRecord, trustedKeys };
}

describe("LotteryEvidenceCaptureAuditCheckpointArchiveChain", () => {
  it("verifies two signed checkpoints linked by the preceding archive digest", async () => {
    const { entries, secondRecord, trustedKeys } = createFixture();
    await expect(verifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({ entries, trustedKeys }))
      .resolves.toMatchObject({
        valid: true,
        verifiedRecordCount: 2,
        headArchiveSequence: 2,
        headCheckpointDigest: secondRecord.checkpointDigest,
        errors: [],
      });
  });

  it("rejects a missing or altered previous-checkpoint digest", async () => {
    const { entries, trustedKeys } = createFixture();
    const broken = [
      entries[0],
      { ...entries[1], previousCheckpointDigest: "f".repeat(64) },
    ];
    await expect(verifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
      entries: broken,
      trustedKeys,
    })).resolves.toMatchObject({
      valid: false,
      errors: ["previous_checkpoint_digest_mismatch_at_2"],
    });
  });

  it("rejects archive sequence gaps and rollback", async () => {
    const { entries, trustedKeys } = createFixture();
    const broken = [
      entries[0],
      { ...entries[1], archiveSequence: 3 },
    ];
    await expect(verifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
      entries: broken,
      trustedKeys,
    })).resolves.toMatchObject({
      valid: false,
      errors: ["archive_sequence_gap_or_reordering_at_2"],
    });
  });

  it("rejects checkpoint sequence rollback even when archive sequence advances", async () => {
    const { entries, firstRecord, trustedKeys } = createFixture();
    const secondWithRollback = createLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
      archiveRecordId: "synthetic-checkpoint-rollback",
      keyId: "test-key",
      keyVersion: 1,
      archivedAt: "2026-12-05T08:02:00.000Z",
      checkpoint: firstRecord.checkpoint,
    });
    const broken = [
      entries[0],
      {
        archiveSequence: 2,
        previousCheckpointDigest: firstRecord.checkpointDigest,
        record: secondWithRollback,
      },
    ];
    await expect(verifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
      entries: broken,
      trustedKeys,
    })).resolves.toMatchObject({
      valid: false,
      errors: ["checkpoint_sequence_not_increasing_at_2"],
    });
  });

  it("rejects an empty or partial archive chain", async () => {
    const { trustedKeys } = createFixture();
    await expect(verifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
      entries: [],
      trustedKeys,
    })).resolves.toMatchObject({
      valid: false,
      verifiedRecordCount: 0,
      errors: ["archive_chain_empty"],
    });
  });
});
