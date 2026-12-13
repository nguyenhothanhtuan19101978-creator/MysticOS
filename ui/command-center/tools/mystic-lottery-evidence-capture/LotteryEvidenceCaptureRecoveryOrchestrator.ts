import {
  createLotteryEvidenceCaptureRecoverySnapshot,
  parseLotteryEvidenceCaptureRecoverySnapshot,
  serializeLotteryEvidenceCaptureRecoverySnapshot,
  verifyLotteryEvidenceCaptureRecoverySnapshot,
  type LotteryEvidenceCaptureRecoverySnapshot,
} from "./LotteryEvidenceCaptureRecoverySnapshot.js";
import {
  LotteryEvidenceCaptureRecoveryActivationPostCommitReadBackError,
  promoteLotteryEvidenceCaptureRecoveryCandidate,
  type LotteryEvidenceCaptureRecoveryActivationStore,
  type LotteryEvidenceCaptureRecoveryLiveStatePointer,
} from "./LotteryEvidenceCaptureRecoveryActivation.js";
import {
  restoreLotteryEvidenceCaptureSqliteRecoverySnapshot,
  type LotteryEvidenceCaptureSqliteRecoveryTrust,
} from "./LotteryEvidenceCaptureSqliteRecovery.js";
import {
  isFactoryIssuedLotteryEvidenceCaptureRecoveryTargetPair,
  type LotteryEvidenceCaptureRecoveryTargetPair,
  type LotteryEvidenceCaptureRecoveryTargetPairFactory,
} from "./LotteryEvidenceCaptureRecoveryTargetPairFactory.js";
import {
  assertLotteryEvidenceCaptureQuiescenceDependencyGraph,
  type LotteryEvidenceCaptureQuiescenceCoordinatorDependency,
} from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";
import type {
  LotteryEvidenceCaptureRecoveryTargetPairResolverContract,
  LotteryEvidenceCaptureResolvedRecoveryTargetPair,
} from "./LotteryEvidenceCaptureRecoveryTargetPairResolver.js";

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const DIGEST_PATTERN = /^[a-f0-9]{64}$/;

export interface LotteryEvidenceCaptureRecoveryOrchestratorOptions {
  readonly targetPairFactory: Pick<
    LotteryEvidenceCaptureRecoveryTargetPairFactory,
    "create"
  >;
  readonly targetPairResolver: LotteryEvidenceCaptureRecoveryTargetPairResolverContract;
  readonly activationStore: LotteryEvidenceCaptureRecoveryActivationStore;
  readonly trust: LotteryEvidenceCaptureSqliteRecoveryTrust;
  readonly dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency;
}

export type LotteryEvidenceCaptureRecoveryOrchestrationResult =
  | {
      readonly disposition: "active-and-verified" | "already-active";
      readonly pointer: LotteryEvidenceCaptureRecoveryLiveStatePointer;
      readonly snapshot: LotteryEvidenceCaptureRecoverySnapshot;
      readonly targetPair: LotteryEvidenceCaptureResolvedRecoveryTargetPair;
    }
  | {
      readonly disposition: "rejected-before-write";
      readonly stage: string;
      readonly error: string;
    }
  | {
      readonly disposition: "restore-abandoned";
      readonly pairIdentity: string;
      readonly auditStoreId: string;
      readonly archiveStoreId: string;
      readonly directoryPath: string;
      readonly error: string;
    }
  | {
      readonly disposition: "cas-conflict";
      readonly pairIdentity: string;
      readonly auditStoreId: string;
      readonly archiveStoreId: string;
      readonly error: string;
    }
  | {
      readonly disposition: "ambiguous-commit";
      readonly pairIdentity: string;
      readonly auditStoreId: string;
      readonly archiveStoreId: string;
      readonly error: string;
    }
  | {
      readonly disposition: "committed-but-unresolvable";
      readonly pointer: LotteryEvidenceCaptureRecoveryLiveStatePointer;
      readonly error: string;
    };

export type LotteryEvidenceCaptureRecoveryStartupResolution =
  | {
      readonly disposition: "active-and-verified";
      readonly pointer: LotteryEvidenceCaptureRecoveryLiveStatePointer;
      readonly snapshot: LotteryEvidenceCaptureRecoverySnapshot;
      readonly targetPair: LotteryEvidenceCaptureResolvedRecoveryTargetPair;
    }
  | {
      readonly disposition: "recovery-required";
      readonly reason: string;
      readonly error?: string;
    };

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "unknown recovery orchestration error";
}

function isReportedNestedOperationFailure(
  error: unknown,
  result: LotteryEvidenceCaptureRecoveryOrchestrationResult | undefined,
): boolean {
  if (
    !(error instanceof AggregateError) ||
    error.message !== "One or more nested quiescence participants failed" ||
    !result ||
    (result.disposition !== "restore-abandoned" &&
      result.disposition !== "cas-conflict" &&
      result.disposition !== "ambiguous-commit" &&
      result.disposition !== "committed-but-unresolvable")
  ) {
    return false;
  }

  return (
    error.errors.length > 0 &&
    error.errors.every((nestedError) => {
      const message = errorMessage(nestedError);
      return result.error.includes(message);
    })
  );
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
    ID_PATTERN.test(pointer.activationId) &&
    typeof pointer.auditStoreId === "string" &&
    ID_PATTERN.test(pointer.auditStoreId) &&
    typeof pointer.archiveStoreId === "string" &&
    ID_PATTERN.test(pointer.archiveStoreId) &&
    pointer.auditStoreId !== pointer.archiveStoreId &&
    typeof pointer.payloadDigest === "string" &&
    DIGEST_PATTERN.test(pointer.payloadDigest)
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

async function verifySnapshotTrust(
  snapshot: LotteryEvidenceCaptureRecoverySnapshot,
  trust: LotteryEvidenceCaptureSqliteRecoveryTrust,
): Promise<void> {
  const result = await verifyLotteryEvidenceCaptureRecoverySnapshot({
    snapshot,
    anchor: trust.anchor,
    anchorTrustedKeys: trust.anchorTrustedKeys,
    archiveTrustedKeys: trust.archiveTrustedKeys,
  });
  if (!result.valid) {
    throw new Error(
      "Recovery snapshot failed signed-anchor verification: " +
        result.errors.join(", "),
    );
  }
}

async function exportResolvedSnapshot(
  pair: LotteryEvidenceCaptureResolvedRecoveryTargetPair,
): Promise<LotteryEvidenceCaptureRecoverySnapshot> {
  const audit = pair.auditStore.exportRecoverySnapshotParts(
    pair.snapshotCreatedAt,
  );
  const archiveEntries = await pair.archiveStore.exportCanonicalEntries();
  return createLotteryEvidenceCaptureRecoverySnapshot({
    schemaVersion: 1,
    createdAt: audit.createdAt,
    auditEvents: audit.auditEvents,
    auditChain: audit.auditChain,
    checkpointOutbox: audit.checkpointOutbox,
    archiveEntries,
  });
}

async function resolveAndVerifyPointer(input: {
  readonly pointer: LotteryEvidenceCaptureRecoveryLiveStatePointer;
  readonly resolver: LotteryEvidenceCaptureRecoveryTargetPairResolverContract;
  readonly activationStore: LotteryEvidenceCaptureRecoveryActivationStore;
  readonly trust: LotteryEvidenceCaptureSqliteRecoveryTrust;
  readonly expectedSnapshot?: LotteryEvidenceCaptureRecoverySnapshot;
}): Promise<{
  readonly targetPair: LotteryEvidenceCaptureResolvedRecoveryTargetPair;
  readonly snapshot: LotteryEvidenceCaptureRecoverySnapshot;
}> {
  const targetPair = await input.resolver.resolve(input.pointer);
  try {
    if (
      targetPair.auditStoreId !== input.pointer.auditStoreId ||
      targetPair.archiveStoreId !== input.pointer.archiveStoreId ||
      targetPair.payloadDigest !== input.pointer.payloadDigest ||
      !ID_PATTERN.test(targetPair.pairIdentity)
    ) {
      throw new Error(
        "Resolved target pair identity does not match the committed live pointer",
      );
    }
    const snapshot = await exportResolvedSnapshot(targetPair);
    // The pointer digest is the immutable seed-snapshot identity registered at
    // activation. The active audit/archive pair is append-only and may advance
    // after Worker operations, so startup must verify the current state against
    // the signed anchor rather than pinning its entire mutable tail to that seed
    // digest. Exact digest/byte equality remains mandatory when an expected
    // snapshot is supplied for recovery idempotency or post-promotion checking.
    if (
      input.expectedSnapshot &&
      (snapshot.payloadDigest !== input.pointer.payloadDigest ||
        serializeLotteryEvidenceCaptureRecoverySnapshot(snapshot) !==
          serializeLotteryEvidenceCaptureRecoverySnapshot(
            input.expectedSnapshot,
          ))
    ) {
      throw new Error(
        "Resolved target pair canonical bytes differ from the requested recovery snapshot",
      );
    }
    await verifySnapshotTrust(snapshot, input.trust);
    const confirmedPointer = await input.activationStore.readCurrent();
    if (
      !confirmedPointer ||
      !isValidPointer(confirmedPointer) ||
      !samePointer(confirmedPointer, input.pointer)
    ) {
      throw new Error(
        "Live-state pointer changed during target resolution; startup must fail closed",
      );
    }
    return { targetPair, snapshot };
  } catch (error) {
    try {
      targetPair.close();
    } catch {
      /* preserve the verification failure */
    }
    throw error;
  }
}

function closeCandidate(
  pair: LotteryEvidenceCaptureRecoveryTargetPair,
): string | null {
  try {
    pair.close();
    return null;
  } catch (error) {
    return errorMessage(error);
  }
}

function abandonCandidate(
  pair: LotteryEvidenceCaptureRecoveryTargetPair,
): string | null {
  try {
    pair.abandon();
    return null;
  } catch (error) {
    return errorMessage(error);
  }
}

export class LotteryEvidenceCaptureRecoveryOrchestrator {
  private readonly targetPairFactory: Pick<
    LotteryEvidenceCaptureRecoveryTargetPairFactory,
    "create"
  >;
  private readonly targetPairResolver: LotteryEvidenceCaptureRecoveryTargetPairResolverContract;
  private readonly activationStore: LotteryEvidenceCaptureRecoveryActivationStore;
  private readonly trust: LotteryEvidenceCaptureSqliteRecoveryTrust;
  private readonly dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency;

  constructor(options: LotteryEvidenceCaptureRecoveryOrchestratorOptions) {
    this.targetPairFactory = options.targetPairFactory;
    this.targetPairResolver = options.targetPairResolver;
    this.activationStore = options.activationStore;
    this.trust = options.trust;
    this.dependency = assertLotteryEvidenceCaptureQuiescenceDependencyGraph([
      options.dependency,
    ]);
  }

  /**
   * Execute one complete local recovery-control-plane activation.
   * Database files are never deleted, renamed, overwritten, or rolled back.
   */
  async recover(input: {
    readonly snapshot: LotteryEvidenceCaptureRecoverySnapshot;
    readonly activationId: string;
  }): Promise<LotteryEvidenceCaptureRecoveryOrchestrationResult> {
    let operationStarted = false;
    let operationResult:
      LotteryEvidenceCaptureRecoveryOrchestrationResult | undefined;
    try {
      return await this.dependency.coordinator.runOperation(
        "recovery.orchestrator",
        async () => {
          operationStarted = true;
          operationResult = await this.recoverWithinOperation(input);
          return operationResult;
        },
      );
    } catch (error) {
      if (operationStarted) {
        if (
          operationResult &&
          isReportedNestedOperationFailure(error, operationResult)
        ) {
          return operationResult;
        }
        if (
          operationResult?.disposition === "active-and-verified" ||
          operationResult?.disposition === "already-active"
        ) {
          try {
            operationResult.targetPair.close();
          } catch (closeError) {
            throw new AggregateError(
              [error, closeError],
              "Recovery completed but its result could not be delivered after quiescence lease release failed, and the resolved target pair could not be closed",
              { cause: closeError },
            );
          }
        }
        throw error;
      }
      return {
        disposition: "rejected-before-write",
        stage: "quiescence-admission",
        error: errorMessage(error),
      };
    }
  }

  private async recoverWithinOperation(input: {
    readonly snapshot: LotteryEvidenceCaptureRecoverySnapshot;
    readonly activationId: string;
  }): Promise<LotteryEvidenceCaptureRecoveryOrchestrationResult> {
    let snapshot: LotteryEvidenceCaptureRecoverySnapshot;
    try {
      if (
        typeof input.activationId !== "string" ||
        !ID_PATTERN.test(input.activationId)
      ) {
        throw new Error("Recovery activation ID is malformed");
      }
      snapshot = parseLotteryEvidenceCaptureRecoverySnapshot(
        serializeLotteryEvidenceCaptureRecoverySnapshot(input.snapshot),
      );
      await verifySnapshotTrust(snapshot, this.trust);
    } catch (error) {
      return {
        disposition: "rejected-before-write",
        stage: "snapshot-validation",
        error: errorMessage(error),
      };
    }

    let current: LotteryEvidenceCaptureRecoveryLiveStatePointer | null;
    try {
      current = await this.activationStore.readCurrent();
    } catch (error) {
      return {
        disposition: "rejected-before-write",
        stage: "activation-pointer-read",
        error: errorMessage(error),
      };
    }
    if (current !== null && !isValidPointer(current)) {
      return {
        disposition: "rejected-before-write",
        stage: "activation-pointer-validation",
        error:
          "Existing live-state pointer is malformed; recovery must fail closed",
      };
    }

    if (current && current.activationId === input.activationId) {
      if (current.payloadDigest !== snapshot.payloadDigest) {
        return {
          disposition: "rejected-before-write",
          stage: "idempotency-check",
          error:
            "An activation ID cannot be reused for a different recovery snapshot",
        };
      }
      try {
        const resolved = await resolveAndVerifyPointer({
          pointer: current,
          resolver: this.targetPairResolver,
          activationStore: this.activationStore,
          trust: this.trust,
        });
        return {
          disposition: "already-active",
          pointer: current,
          snapshot: resolved.snapshot,
          targetPair: resolved.targetPair,
        };
      } catch (error) {
        return {
          disposition: "committed-but-unresolvable",
          pointer: current,
          error: errorMessage(error),
        };
      }
    }

    let pair: LotteryEvidenceCaptureRecoveryTargetPair;
    try {
      pair = await this.targetPairFactory.create();
    } catch (error) {
      return {
        disposition: "rejected-before-write",
        stage: "target-allocation",
        error: errorMessage(error),
      };
    }

    if (!isFactoryIssuedLotteryEvidenceCaptureRecoveryTargetPair(pair)) {
      return {
        disposition: "rejected-before-write",
        stage: "target-identity",
        error:
          "Target factory returned an object that was not issued by the recovery pair factory",
      };
    }

    if (
      pair.state !== "ready" ||
      !ID_PATTERN.test(pair.pairIdentity) ||
      !ID_PATTERN.test(pair.auditStoreId) ||
      !ID_PATTERN.test(pair.archiveStoreId) ||
      pair.auditStoreId === pair.archiveStoreId
    ) {
      const closeError = closeCandidate(pair);
      return {
        disposition: "rejected-before-write",
        stage: "target-identity",
        error:
          "Target factory returned a non-ready or malformed pair" +
          (closeError ? "; close error: " + closeError : ""),
      };
    }

    try {
      const auditState = pair.auditStore.exportRecoverySnapshotParts(
        snapshot.payload.createdAt,
      );
      // The archive verifier intentionally rejects an empty chain. A newly
      // allocated target is expected to be empty, so use its complete ID list
      // here and reserve canonical export for post-restore verification.
      const archiveIds = await pair.archiveStore.list();
      if (
        auditState.auditEvents.length !== 0 ||
        auditState.auditChain.length !== 0 ||
        auditState.checkpointOutbox.length !== 0 ||
        archiveIds.length !== 0
      ) {
        throw new Error("Fresh recovery target pair is not empty");
      }
    } catch (error) {
      const closeError = abandonCandidate(pair);
      return {
        disposition: "restore-abandoned",
        pairIdentity: pair.pairIdentity,
        auditStoreId: pair.auditStoreId,
        archiveStoreId: pair.archiveStoreId,
        directoryPath: pair.directoryPath,
        error:
          errorMessage(error) +
          (closeError ? "; abandon error: " + closeError : ""),
      };
    }

    try {
      await restoreLotteryEvidenceCaptureSqliteRecoverySnapshot({
        dependency: this.dependency,
        snapshot,
        auditTarget: pair.auditStore,
        archiveTarget: pair.archiveStore,
        trust: this.trust,
      });
      const restoredAudit = pair.auditStore.exportRecoverySnapshotParts(
        snapshot.payload.createdAt,
      );
      const restoredArchive = await pair.archiveStore.exportCanonicalEntries();
      const restoredSnapshot = createLotteryEvidenceCaptureRecoverySnapshot({
        schemaVersion: 1,
        createdAt: restoredAudit.createdAt,
        auditEvents: restoredAudit.auditEvents,
        auditChain: restoredAudit.auditChain,
        checkpointOutbox: restoredAudit.checkpointOutbox,
        archiveEntries: restoredArchive,
      });
      if (
        serializeLotteryEvidenceCaptureRecoverySnapshot(restoredSnapshot) !==
        serializeLotteryEvidenceCaptureRecoverySnapshot(snapshot)
      ) {
        throw new Error("Post-restore canonical snapshot read-back mismatch");
      }
      await verifySnapshotTrust(restoredSnapshot, this.trust);
    } catch (error) {
      const abandonError = abandonCandidate(pair);
      return {
        disposition: "restore-abandoned",
        pairIdentity: pair.pairIdentity,
        auditStoreId: pair.auditStoreId,
        archiveStoreId: pair.archiveStoreId,
        directoryPath: pair.directoryPath,
        error:
          errorMessage(error) +
          (abandonError ? "; abandon error: " + abandonError : ""),
      };
    }

    try {
      this.targetPairResolver.register(pair, {
        snapshotCreatedAt: snapshot.payload.createdAt,
        payloadDigest: snapshot.payloadDigest,
      });
    } catch (error) {
      const closeError = closeCandidate(pair);
      return {
        disposition: "rejected-before-write",
        stage: "target-registry-registration",
        error:
          errorMessage(error) +
          (closeError ? "; close error: " + closeError : ""),
      };
    }

    let promotion: Awaited<
      ReturnType<typeof promoteLotteryEvidenceCaptureRecoveryCandidate>
    >;
    try {
      promotion = await promoteLotteryEvidenceCaptureRecoveryCandidate({
        snapshot,
        auditTarget: pair.auditStore,
        archiveTarget: pair.archiveStore,
        trust: this.trust,
        activationStore: this.activationStore,
        dependency: this.dependency,
        candidate: {
          activationId: input.activationId,
          auditStoreId: pair.auditStoreId,
          archiveStoreId: pair.archiveStoreId,
        },
      });
    } catch (error) {
      const message = errorMessage(error);
      const closeError = closeCandidate(pair);
      const combined =
        message + (closeError ? "; close error: " + closeError : "");

      if (/compare-and-swap conflict/i.test(message)) {
        return {
          disposition: "cas-conflict",
          pairIdentity: pair.pairIdentity,
          auditStoreId: pair.auditStoreId,
          archiveStoreId: pair.archiveStoreId,
          error: combined,
        };
      }
      if (/outcome is ambiguous|ambiguous/i.test(message)) {
        return {
          disposition: "ambiguous-commit",
          pairIdentity: pair.pairIdentity,
          auditStoreId: pair.auditStoreId,
          archiveStoreId: pair.archiveStoreId,
          error: combined,
        };
      }
      if (
        error instanceof
        LotteryEvidenceCaptureRecoveryActivationPostCommitReadBackError
      ) {
        return {
          disposition: "committed-but-unresolvable",
          pointer: error.pointer,
          error: combined,
        };
      }
      return {
        disposition: "rejected-before-write",
        stage: "activation-promotion",
        error: combined,
      };
    }

    const candidateCloseError = closeCandidate(pair);
    if (candidateCloseError) {
      return {
        disposition: "committed-but-unresolvable",
        pointer: promotion.pointer,
        error:
          "Activation pointer was committed but candidate handles could not be closed for fresh resolution: " +
          candidateCloseError,
      };
    }

    try {
      const resolved = await resolveAndVerifyPointer({
        pointer: promotion.pointer,
        resolver: this.targetPairResolver,
        activationStore: this.activationStore,
        trust: this.trust,
        expectedSnapshot: snapshot,
      });
      if (resolved.targetPair.pairIdentity !== pair.pairIdentity) {
        resolved.targetPair.close();
        throw new Error(
          "Post-activation resolver returned a different factory-issued pair identity",
        );
      }
      return {
        disposition:
          promotion.disposition === "already_active"
            ? "already-active"
            : "active-and-verified",
        pointer: promotion.pointer,
        snapshot: resolved.snapshot,
        targetPair: resolved.targetPair,
      };
    } catch (error) {
      return {
        disposition: "committed-but-unresolvable",
        pointer: promotion.pointer,
        error: errorMessage(error),
      };
    }
  }

  /**
   * Startup gate. The pointer and registry must agree on the immutable seed
   * snapshot digest and exact store-pair identity. Current SQLite contents may
   * include valid append-only growth, so verify the complete current audit and
   * archive state against the signed anchor and all chain/checkpoint signatures
   * rather than comparing the current snapshot digest to the original seed.
   */
  async resolveCurrent(): Promise<LotteryEvidenceCaptureRecoveryStartupResolution> {
    let operationStarted = false;
    let operationResult:
      LotteryEvidenceCaptureRecoveryStartupResolution | undefined;
    try {
      return await this.dependency.coordinator.runOperation(
        "recovery.orchestrator",
        async () => {
          operationStarted = true;
          operationResult = await this.resolveCurrentWithinOperation();
          return operationResult;
        },
      );
    } catch (error) {
      if (
        operationStarted &&
        operationResult?.disposition === "active-and-verified"
      ) {
        try {
          operationResult.targetPair.close();
        } catch (closeError) {
          return {
            disposition: "recovery-required",
            reason: "startup-pair-close-failed-after-quiescence-error",
            error:
              errorMessage(error) +
              "; target pair close failed: " +
              errorMessage(closeError),
          };
        }
      }
      return {
        disposition: "recovery-required",
        reason: operationStarted
          ? "startup-resolution-operation-failed"
          : "quiescence-admission",
        error: errorMessage(error),
      };
    }
  }
  private async resolveCurrentWithinOperation(): Promise<LotteryEvidenceCaptureRecoveryStartupResolution> {
    let pointer: LotteryEvidenceCaptureRecoveryLiveStatePointer | null;
    try {
      pointer = await this.activationStore.readCurrent();
    } catch (error) {
      return {
        disposition: "recovery-required",
        reason: "live-pointer-read-failed",
        error: errorMessage(error),
      };
    }
    if (pointer === null) {
      return {
        disposition: "recovery-required",
        reason: "live-pointer-missing",
      };
    }
    if (!isValidPointer(pointer)) {
      return {
        disposition: "recovery-required",
        reason: "live-pointer-malformed",
      };
    }

    try {
      const resolved = await resolveAndVerifyPointer({
        pointer,
        resolver: this.targetPairResolver,
        activationStore: this.activationStore,
        trust: this.trust,
      });
      return {
        disposition: "active-and-verified",
        pointer,
        snapshot: resolved.snapshot,
        targetPair: resolved.targetPair,
      };
    } catch (error) {
      return {
        disposition: "recovery-required",
        reason: "active-target-pair-unresolvable-or-untrusted",
        error: errorMessage(error),
      };
    }
  }
}
