import {
  verifyLotteryEvidenceCaptureAuditCheckpointArchiveRecord,
  type LotteryEvidenceCaptureAuditCheckpointArchiveRecord,
  type LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver,
} from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";

export interface LotteryEvidenceCaptureAuditCheckpointArchiveChainEntry {
  /** Monotonic archive position, independent of the audit-event checkpoint sequence. */
  readonly archiveSequence: number;
  /** Digest of the immediately preceding archive record; null only at genesis. */
  readonly previousCheckpointDigest: string | null;
  readonly record: LotteryEvidenceCaptureAuditCheckpointArchiveRecord;
}

export interface LotteryEvidenceCaptureAuditCheckpointArchiveChainVerification {
  readonly valid: boolean;
  readonly verifiedRecordCount: number;
  readonly headArchiveSequence: number;
  readonly headCheckpointDigest: string | null;
  readonly errors: readonly string[];
}

/**
 * Verifies the ordered archive history. The archive sequence counts retained
 * checkpoint records; checkpoint.sequence counts audit entries covered by a
 * checkpoint. They are intentionally separate counters.
 *
 * The first retained entry must be the genesis entry (archiveSequence=1 and
 * previousCheckpointDigest=null). Callers must supply the complete chain from
 * genesis; a partial tail cannot establish continuity.
 */
export async function verifyLotteryEvidenceCaptureAuditCheckpointArchiveChain(input: {
  readonly entries: readonly LotteryEvidenceCaptureAuditCheckpointArchiveChainEntry[];
  readonly trustedKeys: LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver;
}): Promise<LotteryEvidenceCaptureAuditCheckpointArchiveChainVerification> {
  const errors: string[] = [];
  let previousCheckpointDigest: string | null = null;
  let previousCheckpointSequence = -1;
  let verifiedRecordCount = 0;

  for (let index = 0; index < input.entries.length; index += 1) {
    const entry = input.entries[index];
    const position = index + 1;

    if (!Number.isSafeInteger(entry.archiveSequence) || entry.archiveSequence !== position) {
      errors.push("archive_sequence_gap_or_reordering_at_" + position);
    }
    if (entry.previousCheckpointDigest !== previousCheckpointDigest) {
      errors.push("previous_checkpoint_digest_mismatch_at_" + position);
    }

    const checkpointSequence = entry.record?.checkpoint?.sequence;
    if (!Number.isSafeInteger(checkpointSequence) ||
        checkpointSequence < 0 ||
        checkpointSequence <= previousCheckpointSequence) {
      errors.push("checkpoint_sequence_not_increasing_at_" + position);
    }

    const verification = await verifyLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
      record: entry.record,
      trustedKeys: input.trustedKeys,
    });
    if (!verification.valid) {
      errors.push(...verification.errors.map(error => "archive_record_" + position + "_" + error));
    } else {
      verifiedRecordCount += 1;
    }

    previousCheckpointDigest = entry.record?.checkpointDigest ?? null;
    if (Number.isSafeInteger(checkpointSequence) && checkpointSequence >= 0) {
      previousCheckpointSequence = checkpointSequence;
    }
  }

  return {
    valid: errors.length === 0 && input.entries.length > 0,
    verifiedRecordCount,
    headArchiveSequence: input.entries.length,
    headCheckpointDigest: previousCheckpointDigest,
    errors: input.entries.length === 0 ? [...errors, "archive_chain_empty"] : errors,
  };
}
