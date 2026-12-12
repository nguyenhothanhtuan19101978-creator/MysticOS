import {
  createLotteryEvidenceCaptureRecoverySnapshot,
  parseLotteryEvidenceCaptureRecoverySnapshot,
  serializeLotteryEvidenceCaptureRecoverySnapshot,
  verifyLotteryEvidenceCaptureRecoverySnapshot,
  type LotteryEvidenceCaptureRecoverySnapshot,
} from "./LotteryEvidenceCaptureRecoverySnapshot.js";
import type {
  LotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  LotteryEvidenceCaptureIndependentRecoveryAnchorTrustedKeyResolver,
} from "./LotteryEvidenceCaptureIndependentRecoveryAnchor.js";
import type { LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver } from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import {
  assertLotteryEvidenceCaptureQuiescenceDependencyGraph,
  type LotteryEvidenceCaptureQuiescenceCoordinatorDependency,
} from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";

export interface LotteryEvidenceCaptureSqliteRecoveryAuditStore {
  exportRecoverySnapshotParts(createdAt: string): {
    readonly createdAt: string;
    readonly auditEvents: LotteryEvidenceCaptureRecoverySnapshot["payload"]["auditEvents"];
    readonly auditChain: LotteryEvidenceCaptureRecoverySnapshot["payload"]["auditChain"];
    readonly checkpointOutbox: LotteryEvidenceCaptureRecoverySnapshot["payload"]["checkpointOutbox"];
  };
  restoreRecoverySnapshotParts(input: {
    readonly auditEvents: LotteryEvidenceCaptureRecoverySnapshot["payload"]["auditEvents"];
    readonly auditChain: LotteryEvidenceCaptureRecoverySnapshot["payload"]["auditChain"];
    readonly checkpointOutbox: LotteryEvidenceCaptureRecoverySnapshot["payload"]["checkpointOutbox"];
  }): void;
}

export interface LotteryEvidenceCaptureSqliteRecoveryArchiveStore {
  exportCanonicalEntries(): Promise<readonly string[]>;
  list(): Promise<readonly string[]>;
  restoreCanonicalEntries(entries: readonly string[]): Promise<void>;
}

export interface LotteryEvidenceCaptureSqliteRecoveryTrust {
  readonly anchor: LotteryEvidenceCaptureIndependentRecoveryAnchorStatement;
  readonly anchorTrustedKeys: LotteryEvidenceCaptureIndependentRecoveryAnchorTrustedKeyResolver;
  readonly archiveTrustedKeys: LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver;
}

async function assertSnapshotTrusted(input: {
  readonly snapshot: LotteryEvidenceCaptureRecoverySnapshot;
  readonly trust: LotteryEvidenceCaptureSqliteRecoveryTrust;
}): Promise<void> {
  const result = await verifyLotteryEvidenceCaptureRecoverySnapshot({
    snapshot: input.snapshot,
    anchor: input.trust.anchor,
    anchorTrustedKeys: input.trust.anchorTrustedKeys,
    archiveTrustedKeys: input.trust.archiveTrustedKeys,
  });
  if (!result.valid) {
    throw new Error(
      "SQLite recovery snapshot failed independent-anchor verification: " +
        result.errors.join(", "),
    );
  }
}

/**
 * Export a consistent audit/outbox view and a fully verified exact-byte archive.
 * The content-addressed envelope must be retained with its separately supplied
 * signed anchor; its local SHA-256 digest alone is not an independent anchor.
 */
export async function exportLotteryEvidenceCaptureSqliteRecoverySnapshot(input: {
  readonly auditStore: LotteryEvidenceCaptureSqliteRecoveryAuditStore;
  readonly archiveStore: LotteryEvidenceCaptureSqliteRecoveryArchiveStore;
  readonly createdAt: string;
  readonly trust: LotteryEvidenceCaptureSqliteRecoveryTrust;
}): Promise<LotteryEvidenceCaptureRecoverySnapshot> {
  const audit = input.auditStore.exportRecoverySnapshotParts(input.createdAt);
  const archiveEntries = await input.archiveStore.exportCanonicalEntries();
  const snapshot = createLotteryEvidenceCaptureRecoverySnapshot({
    schemaVersion: 1,
    createdAt: audit.createdAt,
    auditEvents: audit.auditEvents,
    auditChain: audit.auditChain,
    checkpointOutbox: audit.checkpointOutbox,
    archiveEntries,
  });
  await assertSnapshotTrusted({ snapshot, trust: input.trust });

  return snapshot;
}

/**
 * Restore only into two newly created empty SQLite targets. SQLite cannot
 * atomically commit across these files. If either phase or final read-back
 * fails, BOTH targets are disposable and must never be activated or reused.
 */

type LotteryEvidenceCaptureSqliteRecoveryRestoreInput = {
  readonly dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency;
  readonly snapshot: LotteryEvidenceCaptureRecoverySnapshot;
  readonly auditTarget: LotteryEvidenceCaptureSqliteRecoveryAuditStore;
  readonly archiveTarget: LotteryEvidenceCaptureSqliteRecoveryArchiveStore;
  readonly trust: LotteryEvidenceCaptureSqliteRecoveryTrust;
};

type LotteryEvidenceCaptureSqliteRecoveryRestoreResult = {
  readonly payloadDigest: string;
  readonly restoredAuditEvents: number;
  readonly restoredArchiveEntries: number;
};

export async function restoreLotteryEvidenceCaptureSqliteRecoverySnapshot(
  input: LotteryEvidenceCaptureSqliteRecoveryRestoreInput,
): Promise<LotteryEvidenceCaptureSqliteRecoveryRestoreResult> {
  const coordinator = assertLotteryEvidenceCaptureQuiescenceDependencyGraph([
    input.dependency,
  ]).coordinator;
  return coordinator
    .runOperation("recovery.restore", () =>
      coordinator.runParticipant("recovery.restore", () =>
        restoreLotteryEvidenceCaptureSqliteRecoverySnapshotWithinOperation(
          input,
          coordinator,
        ),
      ),
    )
    .catch((error: unknown) => {
      if (
        error instanceof AggregateError &&
        error.message === "One or more nested quiescence participants failed"
      ) {
        const restoreFailure = error.errors.find(
          (nestedError): nestedError is Error =>
            nestedError instanceof Error &&
            nestedError.message.startsWith(
              "SQLite recovery restore failed; discard BOTH target databases and retry with new empty targets:",
            ),
        );
        if (restoreFailure) throw restoreFailure;
      }
      throw error;
    });
}

async function restoreLotteryEvidenceCaptureSqliteRecoverySnapshotWithinOperation(
  input: LotteryEvidenceCaptureSqliteRecoveryRestoreInput,
  coordinator: LotteryEvidenceCaptureQuiescenceCoordinatorDependency["coordinator"],
): Promise<LotteryEvidenceCaptureSqliteRecoveryRestoreResult> {
  const snapshot = parseLotteryEvidenceCaptureRecoverySnapshot(
    serializeLotteryEvidenceCaptureRecoverySnapshot(input.snapshot),
  );
  await assertSnapshotTrusted({ snapshot, trust: input.trust });

  // Preflight BOTH targets before the first write. This avoids a known
  // non-empty second database causing an unnecessary partial restore.
  const auditTargetState = input.auditTarget.exportRecoverySnapshotParts(
    snapshot.payload.createdAt,
  );
  const archiveTargetRecordIds = await input.archiveTarget.list();
  if (
    auditTargetState.auditEvents.length !== 0 ||
    auditTargetState.auditChain.length !== 0 ||
    auditTargetState.checkpointOutbox.length !== 0 ||
    archiveTargetRecordIds.length !== 0
  ) {
    throw new Error(
      "Both SQLite recovery targets must be empty before restore begins",
    );
  }

  try {
    await coordinator.runParticipant("audit.restore", () =>
      input.auditTarget.restoreRecoverySnapshotParts({
        auditEvents: snapshot.payload.auditEvents,
        auditChain: snapshot.payload.auditChain,
        checkpointOutbox: snapshot.payload.checkpointOutbox,
      }),
    );
    await coordinator.runParticipant("archive.restore", () =>
      input.archiveTarget.restoreCanonicalEntries(
        snapshot.payload.archiveEntries,
      ),
    );

    const auditReadback = input.auditTarget.exportRecoverySnapshotParts(
      snapshot.payload.createdAt,
    );
    const archiveReadback = await input.archiveTarget.exportCanonicalEntries();
    const restored = createLotteryEvidenceCaptureRecoverySnapshot({
      schemaVersion: 1,
      createdAt: auditReadback.createdAt,
      auditEvents: auditReadback.auditEvents,
      auditChain: auditReadback.auditChain,
      checkpointOutbox: auditReadback.checkpointOutbox,
      archiveEntries: archiveReadback,
    });
    if (
      serializeLotteryEvidenceCaptureRecoverySnapshot(restored) !==
      serializeLotteryEvidenceCaptureRecoverySnapshot(snapshot)
    ) {
      throw new Error("Restored SQLite snapshot exact-byte read-back mismatch");
    }
    await assertSnapshotTrusted({ snapshot: restored, trust: input.trust });
    return Object.freeze({
      payloadDigest: restored.payloadDigest,
      restoredAuditEvents: restored.payload.auditEvents.length,
      restoredArchiveEntries: restored.payload.archiveEntries.length,
    });
  } catch (error) {
    throw new Error(
      "SQLite recovery restore failed; discard BOTH target databases and retry with new empty targets: " +
        (error instanceof Error ? error.message : "unknown_restore_error"),
      { cause: error },
    );
  }
}
