import type { KeyObject } from "node:crypto";
import {
  createLotteryEvidenceCaptureAuditCheckpointArchiveRecord,
  type LotteryEvidenceCaptureAuditCheckpointArchivePublisher,
  type LotteryEvidenceCaptureAuditCheckpointArchiveReader,
  type LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver,
} from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import type { LotteryEvidenceCaptureAuditCheckpoint } from "./LotteryEvidenceCaptureAuditCheckpoint.js";
import {
  assertLotteryEvidenceCaptureQuiescenceDependencyGraph,
  type LotteryEvidenceCaptureQuiescenceCoordinatorDependency,
} from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";
import { createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry } from "./LotteryEvidenceCaptureAuditCheckpointArchiveChain.js";
import {
  appendLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
  parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
  readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain,
} from "./LotteryEvidenceCaptureAuditCheckpointArchiveStore.js";

export interface LotteryEvidenceCaptureAuditCheckpointArchiveCoordinatorResult {
  readonly archiveRecordId: string;
  readonly archiveSequence: number;
  readonly checkpointDigest: string;
  readonly chainValid: true;
}

/**
 * Archives a checkpoint produced by the audit sink, extending the verified
 * archive history and verifying the persisted result before reporting success.
 * The publisher and reader may be backed by the same local provider; this does
 * not claim independent custody or WORM protection.
 */
export async function archiveLotteryEvidenceCaptureAuditCheckpoint(input: {
  readonly checkpoint: LotteryEvidenceCaptureAuditCheckpoint;
  readonly archiveRecordId: string;
  readonly keyId: string;
  readonly keyVersion: number;
  readonly archivedAt: string;
  readonly privateKey: KeyObject;
  readonly publisher: LotteryEvidenceCaptureAuditCheckpointArchivePublisher;
  readonly reader: LotteryEvidenceCaptureAuditCheckpointArchiveReader;
  readonly trustedKeys: LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver;
  readonly dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency;
}): Promise<LotteryEvidenceCaptureAuditCheckpointArchiveCoordinatorResult> {
  const coordinator = assertLotteryEvidenceCaptureQuiescenceDependencyGraph([
    input.dependency,
  ]).coordinator;
  return coordinator.runOperation("checkpoint.recovery", async () => {
    const before = await readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
      reader: input.reader,
      trustedKeys: input.trustedKeys,
    });
    if (before.loadedRecordIds.length > 0 && !before.valid) {
      throw new Error("Cannot extend an invalid checkpoint archive chain: " + before.errors.join(", "));
    }

    const previousId = before.loadedRecordIds.at(-1);
    let previousCheckpointDigest: string | null = null;
    if (previousId) {
      const previousSerialized = await input.reader.get(previousId);
      if (previousSerialized === null) throw new Error("Checkpoint archive head disappeared during append");
      const previousEntry = parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(previousSerialized);
      previousCheckpointDigest = previousEntry.record.checkpointDigest;
    }

    const record = createLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
      archiveRecordId: input.archiveRecordId,
      keyId: input.keyId,
      keyVersion: input.keyVersion,
      archivedAt: input.archivedAt,
      checkpoint: input.checkpoint,
    });
    const entry = createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry({
      archiveSequence: before.headArchiveSequence + 1,
      previousCheckpointDigest,
      record,
      privateKey: input.privateKey,
    });
    await appendLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry({
      entry,
      publisher: input.publisher,
      dependency: input.dependency,
    });

    const after = await readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
      reader: input.reader,
      trustedKeys: input.trustedKeys,
    });
    if (!after.valid || after.headArchiveSequence !== entry.archiveSequence ||
        after.headCheckpointDigest !== record.checkpointDigest) {
      throw new Error("Persisted checkpoint archive chain did not verify: " + after.errors.join(", "));
    }
    return Object.freeze({
      archiveRecordId: record.archiveRecordId,
      archiveSequence: entry.archiveSequence,
      checkpointDigest: record.checkpointDigest,
      chainValid: true,
    });
  });
}
