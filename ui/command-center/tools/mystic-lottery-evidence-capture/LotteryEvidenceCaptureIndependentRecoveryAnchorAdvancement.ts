import {
  assertLotteryEvidenceCaptureIndependentRecoveryAnchorKeySeparation,
  createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  digestLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  parseLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  verifyLotteryEvidenceCaptureIndependentRecoveryAnchorProviderReadback,
  verifyLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  type LotteryEvidenceCaptureIndependentRecoveryAnchorProvider,
  type LotteryEvidenceCaptureIndependentRecoveryAnchorTrustedKeyResolver,
  type LotteryEvidenceCaptureIndependentRecoveryAnchorUnsignedStatement,
} from "./LotteryEvidenceCaptureIndependentRecoveryAnchor.js";
import {
  parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
  readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain,
} from "./LotteryEvidenceCaptureAuditCheckpointArchiveStore.js";
import type {
  LotteryEvidenceCaptureAuditCheckpointArchiveReader,
  LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver,
} from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import {
  assertLotteryEvidenceCaptureQuiescenceDependencyGraph,
  type LotteryEvidenceCaptureQuiescenceCoordinatorDependency,
} from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";
import {
  reconcileLotteryEvidenceCaptureIndependentRecoveryAnchor,
  type LotteryEvidenceCaptureIndependentRecoveryAnchorAuditReader,
  type LotteryEvidenceCaptureIndependentRecoveryAnchorOutboxReader,
} from "./LotteryEvidenceCaptureIndependentRecoveryAnchorReconciliation.js";

export interface LotteryEvidenceCapturePreparedAnchor {
  readonly expectedPreviousSequence: number;
  readonly expectedPreviousDigest: string | null;
  readonly canonicalStatement: string;
}

export interface LotteryEvidenceCapturePreparedAnchorStore {
  /** Durable local storage. Implementations must preserve exact bytes across process restart. */
  readPrepared(): Promise<LotteryEvidenceCapturePreparedAnchor | null>;
  /** Persist once; an existing value may only be returned when every field is byte-identical. */
  persistPrepared(
    prepared: LotteryEvidenceCapturePreparedAnchor,
  ): Promise<void>;
  /** Clear only after exact provider readback and signature verification succeed. */
  clearPrepared(expectedCanonicalStatement: string): Promise<void>;
}

export interface LotteryEvidenceCaptureIndependentRecoveryAnchorAdvancementInput {
  readonly provider: LotteryEvidenceCaptureIndependentRecoveryAnchorProvider;
  readonly anchorTrustedKeys: LotteryEvidenceCaptureIndependentRecoveryAnchorTrustedKeyResolver;
  readonly audit: LotteryEvidenceCaptureIndependentRecoveryAnchorAuditReader;
  readonly archiveReader: LotteryEvidenceCaptureAuditCheckpointArchiveReader;
  readonly archiveTrustedKeys: LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver;
  readonly outbox: LotteryEvidenceCaptureIndependentRecoveryAnchorOutboxReader;
  readonly preparedStore: LotteryEvidenceCapturePreparedAnchorStore;
  readonly anchorPrivateKey: import("node:crypto").KeyObject;
  readonly anchorKeyId: string;
  readonly anchorKeyVersion: number;
  readonly archiveKeyId: string;
  readonly archiveKeyVersion: number;
  readonly archivePublicKey: import("node:crypto").KeyObject;
  readonly now: () => Date;
  readonly dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency;
}

export interface LotteryEvidenceCaptureIndependentRecoveryAnchorAdvancementResult {
  readonly status: "advanced" | "already_anchored";
  readonly anchorSequence: number;
  readonly anchorDigest: string;
}

/**
 * Advance the monotonic anchor only after local audit/archive/outbox verification.
 * Exact signed bytes are persisted before CAS and retained until exact readback
 * and trusted-key signature verification succeed. The prepared store is local
 * crash-recovery state, NOT independent custody.
 */
export async function advanceLotteryEvidenceCaptureIndependentRecoveryAnchor(
  input: LotteryEvidenceCaptureIndependentRecoveryAnchorAdvancementInput,
): Promise<LotteryEvidenceCaptureIndependentRecoveryAnchorAdvancementResult> {
  const coordinator = assertLotteryEvidenceCaptureQuiescenceDependencyGraph([
    input.dependency,
  ]).coordinator;
  return coordinator.runOperation("anchor.advance", async () => {
    assertLotteryEvidenceCaptureIndependentRecoveryAnchorKeySeparation({
      anchorKeyId: input.anchorKeyId,
      anchorKeyVersion: input.anchorKeyVersion,
      anchorPrivateKey: input.anchorPrivateKey,
      archiveKeyId: input.archiveKeyId,
      archiveKeyVersion: input.archiveKeyVersion,
      archivePublicKey: input.archivePublicKey,
    });

    let prepared = await input.preparedStore.readPrepared();
    let current = await input.provider.readLatest();

    // Recover the commit-response-lost case before normal reconciliation: the
    // provider may already hold the exact prepared statement from the prior run.
    if (prepared && current?.canonicalStatement === prepared.canonicalStatement) {
      const statement =
        parseLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
          prepared.canonicalStatement,
        );
      if (
        statement.anchorSequence !== prepared.expectedPreviousSequence + 1 ||
        statement.previousAnchorDigest !== prepared.expectedPreviousDigest
      ) {
        throw new Error(
          "Committed prepared anchor does not match its persisted CAS base",
        );
      }
      const digest =
        digestLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(statement);
      await verifyLotteryEvidenceCaptureIndependentRecoveryAnchorProviderReadback(
        {
          provider: input.provider,
          expectedCanonicalStatement: prepared.canonicalStatement,
          expectedDigest: digest,
        },
      );
      const verified =
        await verifyLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
          statement,
          trustedKeys: input.anchorTrustedKeys,
        });
      if (!verified.valid)
        throw new Error(
          "Committed prepared anchor signature verification failed: " +
            verified.errors.join(", "),
        );
      const committedReconciliation =
        await reconcileLotteryEvidenceCaptureIndependentRecoveryAnchor({
          anchorProvider: input.provider,
          anchorTrustedKeys: input.anchorTrustedKeys,
          audit: input.audit,
          archiveReader: input.archiveReader,
          archiveTrustedKeys: input.archiveTrustedKeys,
          outbox: input.outbox,
        });
      if (committedReconciliation.status === "anchored") {
        await input.preparedStore.clearPrepared(prepared.canonicalStatement);
        return {
          status: "advanced",
          anchorSequence: statement.anchorSequence,
          anchorDigest: digest,
        };
      }
      if (
        committedReconciliation.status !== "local_ahead_requires_anchor_advance"
      ) {
        throw new Error(
          "Committed anchor retry is blocked by local reconciliation status " +
            committedReconciliation.status +
            ": " +
            committedReconciliation.errors.join(", "),
        );
      }
      // The prepared anchor committed, but verified local state advanced again.
      // Retire only these exact committed bytes, then prepare the next successor.
      await input.preparedStore.clearPrepared(prepared.canonicalStatement);
      prepared = null;
    }

    let checkpointSequence = 0;
    let checkpointDigest: string | null = null;
    const [auditVerification, archiveIds, outbox] = await Promise.all([
      input.audit.verifyChain(),
      input.archiveReader.list(),
      input.outbox.listPendingCheckpointBatches(),
    ]);
    const localAudit = auditVerification;
    if (!localAudit.valid) {
      throw new Error(
        "Cannot anchor an invalid audit chain: " + localAudit.errors.join(", "),
      );
    }

    const archiveVerification =
      archiveIds.length === 0
        ? {
            valid: true,
            headArchiveSequence: 0,
            headCheckpointDigest: null as string | null,
            loadedRecordIds: [] as readonly string[],
            errors: [] as readonly string[],
          }
        : await readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
            reader: input.archiveReader,
            trustedKeys: input.archiveTrustedKeys,
          });
    if (!archiveVerification.valid) {
      throw new Error(
        "Cannot anchor an invalid archive chain: " +
          archiveVerification.errors.join(", "),
      );
    }
    const archiveSequence = archiveVerification.headArchiveSequence;
    const archiveHeadCheckpointDigest = archiveVerification.headCheckpointDigest;

    if (
      outbox.some(
        (batch) =>
          batch.state !== "archived_verified" ||
          !batch.archiveEntryJson ||
          !batch.archiveRecordId,
      )
    ) {
      throw new Error(
        "Cannot advance anchor while checkpoint outbox contains unarchived or incomplete batches",
      );
    }
    if (outbox.length !== archiveIds.length) {
      throw new Error(
        "Cannot advance anchor because archive and acknowledged outbox counts differ",
      );
    }

    if (archiveIds.length > 0) {
      const lastId = archiveIds[archiveIds.length - 1];
      const lastJson = await input.archiveReader.get(lastId);
      if (lastJson === null)
        throw new Error(
          "Latest archive entry is missing during anchor preparation",
        );
      const lastEntry =
        parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(lastJson);
      if (
        lastEntry.record.archiveRecordId !== lastId ||
        lastEntry.archiveSequence !== archiveSequence ||
        lastEntry.record.checkpointDigest !== archiveHeadCheckpointDigest
      ) {
        throw new Error(
          "Latest archive entry does not match the verified archive head",
        );
      }
      checkpointSequence = lastEntry.record.checkpoint.sequence;
      checkpointDigest = lastEntry.record.checkpointDigest;
    }

    if (current) {
      const reconciliation =
        await reconcileLotteryEvidenceCaptureIndependentRecoveryAnchor({
          anchorProvider: input.provider,
          anchorTrustedKeys: input.anchorTrustedKeys,
          audit: input.audit,
          archiveReader: input.archiveReader,
          archiveTrustedKeys: input.archiveTrustedKeys,
          outbox: input.outbox,
        });
      if (reconciliation.status === "anchored") {
        if (prepared)
          throw new Error(
            "A stale prepared anchor exists while local state is already anchored",
          );
        return {
          status: "already_anchored",
          anchorSequence: current.anchorSequence,
          anchorDigest: current.anchorDigest,
        };
      }
      if (reconciliation.status !== "local_ahead_requires_anchor_advance") {
        throw new Error(
          "Anchor advancement blocked by reconciliation status " +
            reconciliation.status +
            ": " +
            reconciliation.errors.join(", "),
        );
      }
      // Do not silently switch CAS bases if another writer advances during
      // reconciliation. Reconcile again on the next invocation instead.
      const reconciledHead = current;
      current = await input.provider.readLatest();
      if (
        !current ||
        current.anchorSequence !== reconciledHead.anchorSequence ||
        current.anchorDigest !== reconciledHead.anchorDigest ||
        current.canonicalStatement !== reconciledHead.canonicalStatement
      ) {
        throw new Error(
          "Independent anchor head changed during reconciliation; retry required",
        );
      }
    } else if (
      localAudit.headSequence !== 0 ||
      archiveSequence !== 0 ||
      outbox.length !== 0
    ) {
      throw new Error(
        "Independent anchor is missing while local evidence state is non-empty; refusing implicit reset",
      );
    }

    const expectedPreviousSequence = current?.anchorSequence ?? 0;
    const expectedPreviousDigest = current?.anchorDigest ?? null;
    let exactPrepared = prepared;
    if (exactPrepared) {
      if (
        exactPrepared.expectedPreviousSequence !== expectedPreviousSequence ||
        exactPrepared.expectedPreviousDigest !== expectedPreviousDigest
      ) {
        throw new Error(
          "Prepared anchor CAS base is stale or conflicts with the current provider head",
        );
      }
    } else {
      const issuedAt = input.now();
      if (!(issuedAt instanceof Date) || !Number.isFinite(issuedAt.getTime())) {
        throw new Error("Anchor clock returned an invalid date");
      }
      const unsigned: LotteryEvidenceCaptureIndependentRecoveryAnchorUnsignedStatement =
        {
          schemaVersion: 1,
          domain: "mystic-lottery-independent-recovery-anchor-v1",
          anchorSequence: expectedPreviousSequence + 1,
          previousAnchorDigest: expectedPreviousDigest,
          auditEventSequence: localAudit.headSequence,
          auditHeadHash: localAudit.headHash,
          archiveSequence,
          archiveHeadCheckpointDigest,
          checkpointSequence,
          checkpointDigest,
          issuedAt: issuedAt.toISOString(),
          keyId: input.anchorKeyId,
          keyVersion: input.anchorKeyVersion,
        };
      const signed =
        createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
          statement: unsigned,
          privateKey: input.anchorPrivateKey,
        });
      exactPrepared = {
        expectedPreviousSequence,
        expectedPreviousDigest,
        canonicalStatement:
          serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
            signed,
          ),
      };
      await input.preparedStore.persistPrepared(exactPrepared);
      const persisted = await input.preparedStore.readPrepared();
      if (
        !persisted ||
        persisted.expectedPreviousSequence !==
          exactPrepared.expectedPreviousSequence ||
        persisted.expectedPreviousDigest !==
          exactPrepared.expectedPreviousDigest ||
        persisted.canonicalStatement !== exactPrepared.canonicalStatement
      ) {
        throw new Error("Prepared anchor persistence readback mismatch");
      }
    }

    const candidate =
      parseLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
        exactPrepared.canonicalStatement,
      );
    if (
      candidate.anchorSequence !== expectedPreviousSequence + 1 ||
      candidate.previousAnchorDigest !== expectedPreviousDigest ||
      candidate.auditEventSequence !== localAudit.headSequence ||
      candidate.auditHeadHash !== localAudit.headHash ||
      candidate.archiveSequence !== archiveSequence ||
      candidate.archiveHeadCheckpointDigest !== archiveHeadCheckpointDigest ||
      candidate.checkpointSequence !== checkpointSequence ||
      candidate.checkpointDigest !== checkpointDigest
    ) {
      throw new Error(
        "Prepared anchor bytes do not bind the currently verified local state",
      );
    }

    const digest =
      digestLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(candidate);
    await coordinator.runParticipant("anchor.provider.cas", async () =>
      input.provider.compareAndAppend({
        expectedPreviousSequence,
        expectedPreviousDigest,
        canonicalStatement: exactPrepared.canonicalStatement,
      }),
    );
    await verifyLotteryEvidenceCaptureIndependentRecoveryAnchorProviderReadback({
      provider: input.provider,
      expectedCanonicalStatement: exactPrepared.canonicalStatement,
      expectedDigest: digest,
    });
    const signature =
      await verifyLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
        statement: candidate,
        trustedKeys: input.anchorTrustedKeys,
      });
    if (!signature.valid) {
      throw new Error(
        "Independent anchor signature verification failed after readback: " +
          signature.errors.join(", "),
      );
    }
    await input.preparedStore.clearPrepared(exactPrepared.canonicalStatement);
    return {
      status: "advanced",
      anchorSequence: candidate.anchorSequence,
      anchorDigest: digest,
    };
  });
}
