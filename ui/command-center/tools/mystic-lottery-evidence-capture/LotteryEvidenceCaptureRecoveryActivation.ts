import {
  createLotteryEvidenceCaptureRecoverySnapshot,
  serializeLotteryEvidenceCaptureRecoverySnapshot,
  verifyLotteryEvidenceCaptureRecoverySnapshot,
  type LotteryEvidenceCaptureRecoverySnapshot,
} from "./LotteryEvidenceCaptureRecoverySnapshot.js";
import {
  assertLotteryEvidenceCaptureQuiescenceDependencyGraph,
  type LotteryEvidenceCaptureQuiescenceCoordinatorDependency,
} from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";
import type {
  LotteryEvidenceCaptureSqliteRecoveryAuditStore,
  LotteryEvidenceCaptureSqliteRecoveryArchiveStore,
  LotteryEvidenceCaptureSqliteRecoveryTrust,
} from "./LotteryEvidenceCaptureSqliteRecovery.js";

export interface LotteryEvidenceCaptureRecoveryLiveStatePointer {
  readonly generation: number;
  readonly activationId: string;
  readonly payloadDigest: string;
  readonly auditStoreId: string;
  readonly archiveStoreId: string;
}

export interface LotteryEvidenceCaptureRecoveryActivationStore {
  readCurrent(): Promise<LotteryEvidenceCaptureRecoveryLiveStatePointer | null>;
  /** Must be one atomic compare-and-swap of the single live-state pointer. */
  compareAndSwap(input: {
    readonly expectedGeneration: number;
    readonly next: LotteryEvidenceCaptureRecoveryLiveStatePointer;
  }): Promise<boolean>;
}

export class LotteryEvidenceCaptureRecoveryActivationPostCommitReadBackError extends Error {
  readonly pointer: LotteryEvidenceCaptureRecoveryLiveStatePointer;

  constructor(
    pointer: LotteryEvidenceCaptureRecoveryLiveStatePointer,
    detail: string,
  ) {
    super(
      "Recovery activation committed but exact live-pointer read-back failed; manual reconciliation required: " +
        detail,
    );
    this.name =
      "LotteryEvidenceCaptureRecoveryActivationPostCommitReadBackError";
    this.pointer = pointer;
  }
}

export interface LotteryEvidenceCaptureRecoveryActivationCandidate {
  readonly activationId: string;
  readonly auditStoreId: string;
  readonly archiveStoreId: string;
}

/**
 * Promote a restored pair only after exporting it again, matching the complete
 * canonical snapshot byte-for-byte, and re-verifying the signed anchor.
 *
 * This changes only a provider-owned live-state pointer. It never renames,
 * copies, deletes, or overwrites SQLite files. The local SQLite implementation
 * provides durable single-file CAS, but is not independent custody or WORM.
 * Any production provider still requires a reviewed durability and trust model.
 * The participant scope includes verification, CAS and exact post-commit read-back.
 */
export async function promoteLotteryEvidenceCaptureRecoveryCandidate(input: {
  readonly snapshot: LotteryEvidenceCaptureRecoverySnapshot;
  readonly auditTarget: LotteryEvidenceCaptureSqliteRecoveryAuditStore;
  readonly archiveTarget: LotteryEvidenceCaptureSqliteRecoveryArchiveStore;
  readonly trust: LotteryEvidenceCaptureSqliteRecoveryTrust;
  readonly activationStore: LotteryEvidenceCaptureRecoveryActivationStore;
  readonly candidate: LotteryEvidenceCaptureRecoveryActivationCandidate;
  readonly dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency;
}): Promise<{
  readonly disposition: "promoted" | "already_active";
  readonly pointer: LotteryEvidenceCaptureRecoveryLiveStatePointer;
}> {
  const coordinator = assertLotteryEvidenceCaptureQuiescenceDependencyGraph([
    input.dependency,
  ]).coordinator;
  return coordinator.runParticipant("activation.cas", async () => {
    for (const [name, value] of Object.entries(input.candidate)) {
      if (
        typeof value !== "string" ||
        !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value)
      ) {
        throw new Error(
          "Recovery activation candidate " + name + " is malformed",
        );
      }
    }
    if (input.candidate.auditStoreId === input.candidate.archiveStoreId) {
      throw new Error(
        "Recovery activation requires distinct audit and archive store identities",
      );
    }

    const current = await input.activationStore.readCurrent();
    const currentGeneration = current?.generation ?? 0;
    if (
      !Number.isSafeInteger(currentGeneration) ||
      currentGeneration < 0 ||
      (current !== null && !isValidPointer(current))
    ) {
      throw new Error(
        "Live-state pointer is malformed or has an invalid generation",
      );
    }
    if (!Number.isSafeInteger(currentGeneration + 1)) {
      throw new Error("Live-state pointer generation is exhausted");
    }

    const audit = input.auditTarget.exportRecoverySnapshotParts(
      input.snapshot.payload.createdAt,
    );
    const archiveEntries = await input.archiveTarget.exportCanonicalEntries();
    const observed = createLotteryEvidenceCaptureRecoverySnapshot({
      schemaVersion: 1,
      createdAt: audit.createdAt,
      auditEvents: audit.auditEvents,
      auditChain: audit.auditChain,
      checkpointOutbox: audit.checkpointOutbox,
      archiveEntries,
    });
    if (
      serializeLotteryEvidenceCaptureRecoverySnapshot(observed) !==
      serializeLotteryEvidenceCaptureRecoverySnapshot(input.snapshot)
    ) {
      throw new Error(
        "Recovery activation refused: restored target bytes do not match the verified snapshot",
      );
    }

    const verification = await verifyLotteryEvidenceCaptureRecoverySnapshot({
      snapshot: observed,
      anchor: input.trust.anchor,
      anchorTrustedKeys: input.trust.anchorTrustedKeys,
      archiveTrustedKeys: input.trust.archiveTrustedKeys,
    });
    if (!verification.valid) {
      throw new Error(
        "Recovery activation refused: signed anchor verification failed: " +
          verification.errors.join(", "),
      );
    }

    const next: LotteryEvidenceCaptureRecoveryLiveStatePointer = Object.freeze({
      generation: currentGeneration + 1,
      activationId: input.candidate.activationId,
      payloadDigest: observed.payloadDigest,
      auditStoreId: input.candidate.auditStoreId,
      archiveStoreId: input.candidate.archiveStoreId,
    });

    if (
      current &&
      current.activationId === next.activationId &&
      current.payloadDigest === next.payloadDigest &&
      current.auditStoreId === next.auditStoreId &&
      current.archiveStoreId === next.archiveStoreId
    ) {
      return Object.freeze({ disposition: "already_active", pointer: current });
    }

    let committed: boolean;
    try {
      committed = await input.activationStore.compareAndSwap({
        expectedGeneration: currentGeneration,
        next,
      });
    } catch (error) {
      // A lost response is ambiguous. Accept only an exact read-back of our
      // intended pointer; never issue a second generation or blind retry.
      let readBack: LotteryEvidenceCaptureRecoveryLiveStatePointer | null = null;
      let readBackError: string | null = null;
      try {
        readBack = await input.activationStore.readCurrent();
      } catch (failure) {
        readBackError =
          failure instanceof Error ? failure.message : "unknown read-back error";
      }
      if (readBack && isValidPointer(readBack) && samePointer(readBack, next)) {
        return Object.freeze({ disposition: "promoted", pointer: readBack });
      }
      throw new Error(
        "Recovery activation outcome is ambiguous; live pointer was not confirmed: " +
          (error instanceof Error ? error.message : "unknown activation error") +
          (readBackError ? "; read-back failed: " + readBackError : ""),
        { cause: error },
      );
    }

    if (!committed) {
      let readBack: LotteryEvidenceCaptureRecoveryLiveStatePointer | null = null;
      let readBackError: string | null = null;
      try {
        readBack = await input.activationStore.readCurrent();
      } catch (error) {
        readBackError =
          error instanceof Error ? error.message : "unknown read-back error";
      }
      if (readBack && isValidPointer(readBack) && samePointer(readBack, next)) {
        return Object.freeze({ disposition: "promoted", pointer: readBack });
      }
      throw new Error(
        "Recovery activation compare-and-swap conflict; live state was not changed by this request" +
          (readBackError ? "; pointer read-back failed: " + readBackError : ""),
      );
    }

    let readBack: LotteryEvidenceCaptureRecoveryLiveStatePointer | null = null;
    let readBackError: string | null = null;
    try {
      readBack = await input.activationStore.readCurrent();
    } catch (error) {
      readBackError =
        error instanceof Error ? error.message : "unknown read-back error";
    }
    if (!readBack || !isValidPointer(readBack) || !samePointer(readBack, next)) {
      throw new LotteryEvidenceCaptureRecoveryActivationPostCommitReadBackError(
        next,
        readBackError ??
          "the observed pointer did not exactly match the committed candidate",
      );
    }
    return Object.freeze({ disposition: "promoted", pointer: readBack });
  });
}

function isValidPointer(
  value: unknown,
): value is LotteryEvidenceCaptureRecoveryLiveStatePointer {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const pointer = value as Record<string, unknown>;
  const keys = Object.keys(pointer).sort();
  const expected = [
    "activationId",
    "archiveStoreId",
    "auditStoreId",
    "generation",
    "payloadDigest",
  ];
  return (
    keys.length === expected.length &&
    keys.every((key, index) => key === expected[index]) &&
    Number.isSafeInteger(pointer.generation) &&
    (pointer.generation as number) >= 1 &&
    typeof pointer.activationId === "string" &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(pointer.activationId) &&
    typeof pointer.auditStoreId === "string" &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(pointer.auditStoreId) &&
    typeof pointer.archiveStoreId === "string" &&
    /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(pointer.archiveStoreId) &&
    pointer.auditStoreId !== pointer.archiveStoreId &&
    typeof pointer.payloadDigest === "string" &&
    /^[a-f0-9]{64}$/.test(pointer.payloadDigest)
  );
}

function samePointer(
  left: LotteryEvidenceCaptureRecoveryLiveStatePointer,
  right: LotteryEvidenceCaptureRecoveryLiveStatePointer,
): boolean {
  return (
    left.generation === right.generation &&
    left.activationId === right.activationId &&
    left.payloadDigest === right.payloadDigest &&
    left.auditStoreId === right.auditStoreId &&
    left.archiveStoreId === right.archiveStoreId
  );
}
