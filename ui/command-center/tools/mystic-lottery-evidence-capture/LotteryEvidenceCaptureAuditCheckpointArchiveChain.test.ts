import { generateKeyPairSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import { createLotteryEvidenceCaptureAuditCheckpoint } from "./LotteryEvidenceCaptureAuditCheckpoint.js";
import { createLotteryEvidenceCaptureAuditCheckpointArchiveRecord } from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import {
  createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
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
    [
      {
        sequence: 1,
        idempotency_key: "synthetic-audit-entry-1",
        event_hash: "a".repeat(64),
        previous_chain_hash: "0".repeat(64),
        chain_hash: "b".repeat(64),
        algorithm_version: 1,
      },
    ],
    privateKey,
    "2026-12-05T08:01:00.000Z",
  );
  const secondRecord = createLotteryEvidenceCaptureAuditCheckpointArchiveRecord(
    {
      archiveRecordId: "synthetic-checkpoint-000002",
      keyId: "test-key",
      keyVersion: 1,
      archivedAt: "2026-12-05T08:01:01.000Z",
      checkpoint: secondCheckpoint,
    },
  );
  const firstEntry =
    createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry({
      archiveSequence: 1,
      previousCheckpointDigest: null,
      record: firstRecord,
      privateKey,
    });
  const secondEntry =
    createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry({
      archiveSequence: 2,
      previousCheckpointDigest: firstRecord.checkpointDigest,
      record: secondRecord,
      privateKey,
    });
  const entries: LotteryEvidenceCaptureAuditCheckpointArchiveChainEntry[] = [
    firstEntry,
    secondEntry,
  ];
  return { entries, firstRecord, secondRecord, privateKey, trustedKeys };
}

describe("LotteryEvidenceCaptureAuditCheckpointArchiveChain", () => {
  it("verifies two signed checkpoints linked by the preceding archive digest", async () => {
    const { entries, secondRecord, trustedKeys } = createFixture();
    await expect(
      verifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
        entries,
        trustedKeys,
      }),
    ).resolves.toMatchObject({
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
    await expect(
      verifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
        entries: broken,
        trustedKeys,
      }),
    ).resolves.toMatchObject({
      valid: false,
      errors: expect.arrayContaining([
        "previous_checkpoint_digest_mismatch_at_2",
        "archive_link_signature_invalid_at_2",
      ]),
    });
  });

  it("rejects archive sequence gaps and rollback", async () => {
    const { entries, trustedKeys } = createFixture();
    const broken = [entries[0], { ...entries[1], archiveSequence: 3 }];
    await expect(
      verifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
        entries: broken,
        trustedKeys,
      }),
    ).resolves.toMatchObject({
      valid: false,
      errors: expect.arrayContaining([
        "archive_sequence_gap_or_reordering_at_2",
        "archive_link_signature_invalid_at_2",
      ]),
    });
  });

  it("rejects checkpoint sequence rollback even when archive sequence advances", async () => {
    const { entries, firstRecord, privateKey, trustedKeys } = createFixture();
    const secondWithRollback =
      createLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
        archiveRecordId: "synthetic-checkpoint-rollback",
        keyId: "test-key",
        keyVersion: 1,
        archivedAt: "2026-12-05T08:02:00.000Z",
        checkpoint: firstRecord.checkpoint,
      });
    const broken = [
      entries[0],
      createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry({
        archiveSequence: 2,
        previousCheckpointDigest: firstRecord.checkpointDigest,
        record: secondWithRollback,
        privateKey,
      }),
    ];
    await expect(
      verifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
        entries: broken,
        trustedKeys,
      }),
    ).resolves.toMatchObject({
      valid: false,
      errors: ["checkpoint_sequence_not_increasing_at_2"],
    });
  });

  it("rejects a modified link signature", async () => {
    const { entries, trustedKeys } = createFixture();
    const broken = [
      entries[0],
      {
        ...entries[1],
        linkSignature: entries[1].linkSignature.slice(0, -4) + "AAAA",
      },
    ];
    await expect(
      verifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
        entries: broken,
        trustedKeys,
      }),
    ).resolves.toMatchObject({
      valid: false,
      errors: expect.arrayContaining(["archive_link_signature_invalid_at_2"]),
    });
  });

  it("rejects an empty archive chain", async () => {
    const { trustedKeys } = createFixture();
    await expect(
      verifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
        entries: [],
        trustedKeys,
      }),
    ).resolves.toMatchObject({
      valid: false,
      verifiedRecordCount: 0,
      errors: ["archive_chain_empty"],
    });
  });
});
