import {
  digestLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  parseLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  verifyLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  type LotteryEvidenceCaptureIndependentRecoveryAnchorProvider,
  type LotteryEvidenceCaptureIndependentRecoveryAnchorTrustedKeyResolver,
} from "./LotteryEvidenceCaptureIndependentRecoveryAnchor.js";
import {
  parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
  readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain,
} from "./LotteryEvidenceCaptureAuditCheckpointArchiveStore.js";
import type {
  LotteryEvidenceCaptureAuditCheckpointArchiveReader,
  LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver,
} from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import type { LotteryEvidenceCaptureAuditChainVerification } from "./SqliteLotteryEvidenceCaptureAuditSink.js";

export interface LotteryEvidenceCaptureIndependentRecoveryAnchorOutboxBatch {
  readonly checkpointSequence: number;
  readonly state: "pending" | "prepared" | "archived_verified";
  readonly archiveEntryJson: string | null;
  readonly archiveRecordId: string | null;
}

export interface LotteryEvidenceCaptureIndependentRecoveryAnchorOutboxReader {
  /** Returns the complete ordered outbox, including archived_verified rows. */
  listPendingCheckpointBatches(): Promise<readonly LotteryEvidenceCaptureIndependentRecoveryAnchorOutboxBatch[]>;
}

export interface LotteryEvidenceCaptureIndependentRecoveryAnchorAuditReader {
  verifyChain(): Promise<LotteryEvidenceCaptureAuditChainVerification>;
  getChainHashAtSequence(sequence: number): Promise<string | null>;
}

export type LotteryEvidenceCaptureIndependentRecoveryAnchorReconciliationStatus =
  | "anchored"
  | "rollback_detected"
  | "local_ahead_requires_anchor_advance"
  | "anchor_unavailable"
  | "anchor_invalid"
  | "local_state_invalid";

export interface LotteryEvidenceCaptureIndependentRecoveryAnchorReconciliationResult {
  readonly status: LotteryEvidenceCaptureIndependentRecoveryAnchorReconciliationStatus;
  readonly anchorSequence: number | null;
  readonly localAuditSequence: number | null;
  readonly localArchiveSequence: number | null;
  readonly errors: readonly string[];
}

/**
 * Compare independently retained anchor state with fully verified local state.
 * This is a read-only reconciliation gate: it never resets or advances the anchor.
 */
export async function reconcileLotteryEvidenceCaptureIndependentRecoveryAnchor(input: {
  readonly anchorProvider: LotteryEvidenceCaptureIndependentRecoveryAnchorProvider;
  readonly anchorTrustedKeys: LotteryEvidenceCaptureIndependentRecoveryAnchorTrustedKeyResolver;
  readonly audit: LotteryEvidenceCaptureIndependentRecoveryAnchorAuditReader;
  readonly archiveReader: LotteryEvidenceCaptureAuditCheckpointArchiveReader;
  readonly archiveTrustedKeys: LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver;
  readonly outbox: LotteryEvidenceCaptureIndependentRecoveryAnchorOutboxReader;
}): Promise<LotteryEvidenceCaptureIndependentRecoveryAnchorReconciliationResult> {
  const anchorHead = await input.anchorProvider.readLatest();
  if (!anchorHead) {
    return {
      status: "anchor_unavailable",
      anchorSequence: null,
      localAuditSequence: null,
      localArchiveSequence: null,
      errors: ["independent_anchor_missing"],
    };
  }

  let anchor;
  try {
    anchor = parseLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(anchorHead.canonicalStatement);
    if (anchor.anchorSequence !== anchorHead.anchorSequence ||
        digestLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(anchor) !== anchorHead.anchorDigest) {
      return {
        status: "anchor_invalid",
        anchorSequence: anchorHead.anchorSequence,
        localAuditSequence: null,
        localArchiveSequence: null,
        errors: ["independent_anchor_head_metadata_mismatch"],
      };
    }
  } catch (error) {
    return {
      status: "anchor_invalid",
      anchorSequence: anchorHead.anchorSequence,
      localAuditSequence: null,
      localArchiveSequence: null,
      errors: [error instanceof Error ? error.message : "independent_anchor_malformed"],
    };
  }

  const anchorVerification = await verifyLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
    statement: anchor,
    trustedKeys: input.anchorTrustedKeys,
  });
  if (!anchorVerification.valid) {
    return {
      status: "anchor_invalid",
      anchorSequence: anchor.anchorSequence,
      localAuditSequence: null,
      localArchiveSequence: null,
      errors: anchorVerification.errors,
    };
  }

  const [audit, archiveIds, outbox] = await Promise.all([
    input.audit.verifyChain(),
    input.archiveReader.list(),
    input.outbox.listPendingCheckpointBatches(),
  ]);
  const anchoredAuditPrefixHash = audit.headSequence >= anchor.auditEventSequence
    ? await input.audit.getChainHashAtSequence(anchor.auditEventSequence)
    : null;
  const archiveVerification = archiveIds.length === 0
    ? {
        valid: true,
        verifiedRecordCount: 0,
        headArchiveSequence: 0,
        headCheckpointDigest: null as string | null,
        loadedRecordIds: [] as readonly string[],
        errors: [] as readonly string[],
      }
    : await readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
        reader: input.archiveReader,
        trustedKeys: input.archiveTrustedKeys,
      });

  const localErrors: string[] = [];
  const outboxRollbackErrors: string[] = [];
  let localCheckpointSequence = 0;
  let localCheckpointDigest: string | null = null;
  if (!audit.valid) localErrors.push(...audit.errors.map(error => "audit_" + error));
  if (!archiveVerification.valid) {
    localErrors.push(...archiveVerification.errors.map(error => "archive_" + error));
  }

  const archivedOutboxBySequence = new Map<number, LotteryEvidenceCaptureIndependentRecoveryAnchorOutboxBatch>();
  for (const batch of outbox) {
    if (archivedOutboxBySequence.has(batch.checkpointSequence)) {
      localErrors.push("duplicate_outbox_checkpoint_sequence_" + batch.checkpointSequence);
      continue;
    }
    if (batch.state === "archived_verified") {
      archivedOutboxBySequence.set(batch.checkpointSequence, batch);
      if (!batch.archiveEntryJson || !batch.archiveRecordId) {
        localErrors.push("archived_outbox_identity_missing_" + batch.checkpointSequence);
      }
    }
  }

  if (archiveVerification.valid) {
    for (let index = 0; index < archiveIds.length; index += 1) {
      const archiveRecordId = archiveIds[index];
      const serialized = await input.archiveReader.get(archiveRecordId);
      if (serialized === null) {
        localErrors.push("archive_readback_missing_" + archiveRecordId);
        continue;
      }
      try {
        const entry = parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(serialized);
        const batch = archivedOutboxBySequence.get(entry.record.checkpoint.sequence);
        if (!batch || batch.archiveRecordId !== archiveRecordId || batch.archiveEntryJson !== serialized) {
          outboxRollbackErrors.push("outbox_archive_binding_mismatch_" + entry.record.checkpoint.sequence);
        }
        localCheckpointSequence = entry.record.checkpoint.sequence;
        localCheckpointDigest = entry.record.checkpointDigest;
      } catch (error) {
        localErrors.push("archive_entry_invalid_" + archiveRecordId + ":" +
          (error instanceof Error ? error.message : "unknown_error"));
      }
    }
    if (archivedOutboxBySequence.size !== archiveIds.length) {
      outboxRollbackErrors.push("outbox_archived_record_count_mismatch");
    }
  }

  if (outboxRollbackErrors.length > 0) {
    return {
      status: "rollback_detected",
      anchorSequence: anchor.anchorSequence,
      localAuditSequence: audit.headSequence,
      localArchiveSequence: archiveVerification.headArchiveSequence,
      errors: outboxRollbackErrors,
    };
  }

  if (localErrors.length > 0) {
    return {
      status: "local_state_invalid",
      anchorSequence: anchor.anchorSequence,
      localAuditSequence: audit.headSequence,
      localArchiveSequence: archiveVerification.headArchiveSequence,
      errors: localErrors,
    };
  }

  const auditBehindOrDiverged =
    audit.headSequence < anchor.auditEventSequence ||
    anchoredAuditPrefixHash !== anchor.auditHeadHash;
  const archiveBehindOrDiverged =
    archiveVerification.headArchiveSequence < anchor.archiveSequence ||
    (archiveVerification.headArchiveSequence === anchor.archiveSequence &&
      archiveVerification.headCheckpointDigest !== anchor.archiveHeadCheckpointDigest);
  const checkpointBehindOrDiverged =
    archiveVerification.headArchiveSequence < anchor.archiveSequence ||
    (archiveVerification.headArchiveSequence === anchor.archiveSequence &&
      (localCheckpointSequence !== anchor.checkpointSequence ||
       localCheckpointDigest !== anchor.checkpointDigest));

  if (auditBehindOrDiverged || archiveBehindOrDiverged || checkpointBehindOrDiverged) {
    return {
      status: "rollback_detected",
      anchorSequence: anchor.anchorSequence,
      localAuditSequence: audit.headSequence,
      localArchiveSequence: archiveVerification.headArchiveSequence,
      errors: [
        ...(auditBehindOrDiverged ? ["local_audit_head_behind_or_diverged_from_anchor"] : []),
        ...(archiveBehindOrDiverged ? ["local_archive_head_behind_or_diverged_from_anchor"] : []),
        ...(checkpointBehindOrDiverged ? ["local_checkpoint_outbox_behind_or_diverged_from_anchor"] : []),
      ],
    };
  }

  const localAhead =
    audit.headSequence > anchor.auditEventSequence ||
    archiveVerification.headArchiveSequence > anchor.archiveSequence;
  return {
    status: localAhead ? "local_ahead_requires_anchor_advance" : "anchored",
    anchorSequence: anchor.anchorSequence,
    localAuditSequence: audit.headSequence,
    localArchiveSequence: archiveVerification.headArchiveSequence,
    errors: localAhead ? ["verified_local_state_is_ahead_of_anchor"] : [],
  };
}
