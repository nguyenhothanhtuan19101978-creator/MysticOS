import { performance } from "node:perf_hooks";
import type {
  LotteryEvidenceCaptureRecoveryActivationStore,
  LotteryEvidenceCaptureRecoveryLiveStatePointer,
} from "./LotteryEvidenceCaptureRecoveryActivation.js";
import type {
  LotteryEvidenceCaptureRecoveryOrchestrator,
  LotteryEvidenceCaptureRecoveryStartupResolution,
} from "./LotteryEvidenceCaptureRecoveryOrchestrator.js";
import type { LotteryEvidenceCaptureResolvedRecoveryTargetPair } from "./LotteryEvidenceCaptureRecoveryTargetPairResolver.js";
import type { LotteryEvidenceCaptureAttemptLedger } from "./LotteryEvidenceCaptureAttemptLedger.js";
import {
  assertLotteryEvidenceCaptureQuiescenceDependencyGraph,
  type LotteryEvidenceCaptureQuiescenceCoordinatorDependency,
} from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";
import type { LotteryEvidenceCaptureRequest } from "../../src/features/mystic-number-lab/contracts/LotteryEvidenceCaptureContracts.js";
import {
  LotteryEvidenceCaptureWorker,
  type LotteryEvidenceCaptureCheckpointArchiveRecovery,
  type LotteryEvidenceCaptureImmutableStore,
  type LotteryEvidenceCaptureWorkerOptions,
  type LotteryEvidenceCaptureWorkerResult,
} from "./LotteryEvidenceCaptureWorker.js";

export const LOTTERY_EVIDENCE_CAPTURE_RUNTIME_DEFAULT_DRAIN_TIMEOUT_MS = 5_000;

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const DIGEST_PATTERN = /^[a-f0-9]{64}$/;

/**
 * These resources deliberately outlive any one audit/archive pair generation.
 * A runtime instance keeps this exact object and passes the same references to
 * every Worker factory invocation.
 */
export interface LotteryEvidenceCaptureRuntimeSharedDependencies {
  readonly attemptLedger: LotteryEvidenceCaptureAttemptLedger;
  readonly immutableObjectStore: LotteryEvidenceCaptureImmutableStore;
}

/** The runtime intentionally exposes only the operation it can generation-pin. */
export interface LotteryEvidenceCaptureRuntimeWorker {
  capture(
    requestValue: LotteryEvidenceCaptureRequest,
    captureAttemptId: string,
  ): Promise<LotteryEvidenceCaptureWorkerResult>;
}

export interface LotteryEvidenceCaptureRuntimeWorkerFactoryInput<
  TShared extends LotteryEvidenceCaptureRuntimeSharedDependencies,
> {
  readonly dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency;
  readonly targetPair: LotteryEvidenceCaptureResolvedRecoveryTargetPair;
  readonly sharedDependencies: TShared;
}

export type LotteryEvidenceCaptureRuntimeWorkerFactory<
  TShared extends LotteryEvidenceCaptureRuntimeSharedDependencies,
> = (
  input: LotteryEvidenceCaptureRuntimeWorkerFactoryInput<TShared>,
) =>
  | LotteryEvidenceCaptureRuntimeWorker
  | Promise<LotteryEvidenceCaptureRuntimeWorker>;

/**
 * Stable Worker configuration excludes the four generation-bound dependencies.
 * Archive signing identity, trusted-key resolution and independent-anchor
 * authority remain stable runtime configuration; only archive readers/writers
 * and the audit sink are rebound from the resolved generation.
 */
export type LotteryEvidenceCaptureRuntimeStableWorkerOptions = Omit<
  LotteryEvidenceCaptureWorkerOptions,
  "audit" | "ledger" | "store" | "checkpointArchive"
> & {
  readonly checkpointArchive?: Omit<
    LotteryEvidenceCaptureCheckpointArchiveRecovery,
    "outbox" | "publisher" | "reader"
  >;
};

/**
 * Build a complete Worker options object without allowing pair-bound handles or
 * shared durable resources to be supplied as unrelated caller values.
 */
export function bindLotteryEvidenceCaptureWorkerRuntimeDependencies(input: {
  readonly stableOptions: LotteryEvidenceCaptureRuntimeStableWorkerOptions;
  readonly targetPair: LotteryEvidenceCaptureResolvedRecoveryTargetPair;
  readonly sharedDependencies: LotteryEvidenceCaptureRuntimeSharedDependencies;
}): LotteryEvidenceCaptureWorkerOptions {
  const {
    checkpointArchive: archiveSigningConfiguration,
    ...stableWorkerOptions
  } = input.stableOptions;
  const checkpointArchive = archiveSigningConfiguration
    ? {
        ...archiveSigningConfiguration,
        outbox: input.targetPair.auditStore,
        publisher: input.targetPair.archiveStore,
        reader: input.targetPair.archiveStore,
      }
    : undefined;

  return {
    ...stableWorkerOptions,
    audit: input.targetPair.auditStore,
    ledger: input.sharedDependencies.attemptLedger,
    store: input.sharedDependencies.immutableObjectStore,
    ...(checkpointArchive ? { checkpointArchive } : {}),
  };
}

/** Convenience factory for the real Worker; existing constructors remain untouched. */
export function createLotteryEvidenceCaptureWorkerRuntimeFactory(
  stableOptions: LotteryEvidenceCaptureRuntimeStableWorkerOptions,
): LotteryEvidenceCaptureRuntimeWorkerFactory<LotteryEvidenceCaptureRuntimeSharedDependencies> {
  return ({ dependency, targetPair, sharedDependencies }) => {
    assertLotteryEvidenceCaptureQuiescenceDependencyGraph([
      dependency,
      stableOptions.dependency,
    ]);
    return new LotteryEvidenceCaptureWorker(
      bindLotteryEvidenceCaptureWorkerRuntimeDependencies({
        stableOptions,
        targetPair,
        sharedDependencies,
      }),
    );
  };
}

export interface LotteryEvidenceCaptureWorkerRuntimeOptions<
  TShared extends LotteryEvidenceCaptureRuntimeSharedDependencies,
> {
  /** The canonical coordinator shared by runtime admission and every generated Worker. */
  readonly dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency;
  /** Explicit opt-in: constructing this runtime does not alter existing Worker callers. */
  readonly orchestrator: Pick<
    LotteryEvidenceCaptureRecoveryOrchestrator,
    "resolveCurrent"
  >;
  readonly activationStore: Pick<
    LotteryEvidenceCaptureRecoveryActivationStore,
    "readCurrent"
  >;
  readonly sharedDependencies: TShared;
  readonly createWorker: LotteryEvidenceCaptureRuntimeWorkerFactory<TShared>;
  /** Defaults to 5000ms. A timeout never force-closes a busy target pair. */
  readonly drainTimeoutMs?: number;
  readonly onWarning?: (message: string) => void;
}

export type LotteryEvidenceCaptureWorkerRuntimeState =
  | "created"
  | "starting"
  | "active"
  | "refreshing"
  | "recovery-required"
  | "closed";

export type LotteryEvidenceCaptureWorkerRuntimeStartResult =
  | {
      readonly disposition: "started";
      readonly generation: number;
      readonly pairIdentity: string;
    }
  | {
      readonly disposition: "recovery-required";
      readonly reason: string;
      readonly error?: string;
    };

export type LotteryEvidenceCaptureWorkerRuntimeRefreshResult =
  | {
      readonly disposition: "unchanged";
      readonly generation: number;
    }
  | {
      readonly disposition: "refreshed";
      readonly generation: number;
      readonly previousGeneration: number;
      readonly previousPairClosed: true;
    }
  | {
      readonly disposition: "recovered";
      readonly generation: number;
    }
  | {
      readonly disposition: "refreshed-close-failed";
      readonly generation: number;
      readonly previousGeneration: number;
      readonly previousPairClosed: false;
      readonly error: string;
    }
  | {
      readonly disposition: "refreshed-drain-pending";
      readonly generation: number;
      readonly previousGeneration: number;
      readonly previousPairClosed: false;
      readonly drainTimeoutMs: number;
    }
  | {
      readonly disposition: "recovery-required";
      readonly reason: string;
      readonly error?: string;
    };

export type LotteryEvidenceCaptureWorkerRuntimeStopResult =
  | { readonly disposition: "stopped" }
  | {
      readonly disposition: "drain-pending";
      readonly pendingGenerations: readonly number[];
      readonly pendingPairIdentities?: readonly string[];
      readonly drainTimeoutMs: number;
    };

interface RuntimeGeneration {
  readonly pointer: LotteryEvidenceCaptureRecoveryLiveStatePointer;
  readonly pair: LotteryEvidenceCaptureResolvedRecoveryTargetPair;
  readonly worker: LotteryEvidenceCaptureRuntimeWorker;
  readonly drainWaiters: Set<() => void>;
  leases: number;
  accepting: boolean;
  retiring: boolean;
  closed: boolean;
  closeInProgress: boolean;
  drainDeadlineAt: number | null;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "unknown runtime error";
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

type VerifiedStartupResolution = Extract<
  LotteryEvidenceCaptureRecoveryStartupResolution,
  {
    disposition: "active-and-verified";
  }
>;

function isVerifiedResolution(
  value: LotteryEvidenceCaptureRecoveryStartupResolution,
): value is VerifiedStartupResolution {
  return value.disposition === "active-and-verified";
}

/**
 * Opt-in pointer-based runtime owner.
 *
 * It does not mutate LotteryEvidenceCaptureWorker or change existing dependency
 * injection call sites. The worker factory is invoked once per verified pointer
 * generation. Attempt-ledger and immutable-object-store references are shared
 * unchanged across all invocations; only the resolved audit/archive pair changes.
 *
 * All public capture calls hold one generation lease for the complete Worker
 * capture operation, including its pre/post audit, archive and anchor gates.
 */
export class LotteryEvidenceCaptureWorkerRuntime<
  TShared extends LotteryEvidenceCaptureRuntimeSharedDependencies,
> {
  private readonly dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency;
  private readonly orchestrator: Pick<
    LotteryEvidenceCaptureRecoveryOrchestrator,
    "resolveCurrent"
  >;
  private readonly activationStore: Pick<
    LotteryEvidenceCaptureRecoveryActivationStore,
    "readCurrent"
  >;
  private readonly sharedDependencies: TShared;
  private readonly createWorker: LotteryEvidenceCaptureRuntimeWorkerFactory<TShared>;
  private readonly drainTimeoutMs: number;
  private readonly onWarning: (message: string) => void;

  private current: RuntimeGeneration | null = null;
  private startInFlight: Promise<LotteryEvidenceCaptureWorkerRuntimeStartResult> | null =
    null;
  private stopRequested = false;
  private lastObservedPointer: LotteryEvidenceCaptureRecoveryLiveStatePointer | null =
    null;
  private readonly retired = new Set<RuntimeGeneration>();
  private readonly uninstalledPairsPendingClose =
    new Set<LotteryEvidenceCaptureResolvedRecoveryTargetPair>();
  private stateValue: LotteryEvidenceCaptureWorkerRuntimeState = "created";
  private admissionBlocked = true;
  private refreshInFlight: Promise<LotteryEvidenceCaptureWorkerRuntimeRefreshResult> | null =
    null;
  private stopInFlight: Promise<LotteryEvidenceCaptureWorkerRuntimeStopResult> | null =
    null;

  constructor(options: LotteryEvidenceCaptureWorkerRuntimeOptions<TShared>) {
    assertLotteryEvidenceCaptureQuiescenceDependencyGraph([options.dependency]);
    this.dependency = options.dependency;
    this.orchestrator = options.orchestrator;
    this.activationStore = options.activationStore;
    this.sharedDependencies = options.sharedDependencies;
    this.createWorker = options.createWorker;
    this.drainTimeoutMs =
      options.drainTimeoutMs ??
      LOTTERY_EVIDENCE_CAPTURE_RUNTIME_DEFAULT_DRAIN_TIMEOUT_MS;
    this.onWarning = options.onWarning ?? ((message) => console.warn(message));

    if (!Number.isSafeInteger(this.drainTimeoutMs) || this.drainTimeoutMs < 0) {
      throw new Error(
        "Runtime drainTimeoutMs must be a non-negative safe integer",
      );
    }
    if (
      !this.sharedDependencies ||
      !this.sharedDependencies.attemptLedger ||
      !this.sharedDependencies.immutableObjectStore
    ) {
      throw new Error(
        "Runtime requires shared attempt-ledger and immutable-object-store dependencies",
      );
    }
    if (typeof this.createWorker !== "function") {
      throw new Error("Runtime Worker factory is required");
    }
  }

  get state(): LotteryEvidenceCaptureWorkerRuntimeState {
    return this.stateValue;
  }

  get activeGeneration(): number | null {
    return this.current?.pointer.generation ?? null;
  }

  get activePairIdentity(): string | null {
    return this.current?.pair.pairIdentity ?? null;
  }

  get pendingRetiredGenerations(): readonly number[] {
    return [...this.retired]
      .filter((slot) => !slot.closed)
      .map((slot) => slot.pointer.generation)
      .sort((left, right) => left - right);
  }

  start(): Promise<LotteryEvidenceCaptureWorkerRuntimeStartResult> {
    if (this.stateValue !== "created") {
      throw new Error("Worker runtime can be started only once");
    }
    this.stateValue = "starting";
    const work = this.dependency.coordinator
      .runOperation("recovery.orchestrator", () => this.performStart())
      .catch((error) => {
        if (!this.isStopRequestedOrClosed()) {
          this.stateValue = "recovery-required";
        }
        return {
          disposition: "recovery-required" as const,
          reason: "startup-operation-failed",
          error: errorMessage(error),
        };
      });
    this.startInFlight = work;
    void work
      .finally(() => {
        if (this.startInFlight === work) this.startInFlight = null;
      })
      .catch(() => undefined);
    return work;
  }

  private async performStart(): Promise<LotteryEvidenceCaptureWorkerRuntimeStartResult> {
    let resolution: LotteryEvidenceCaptureRecoveryStartupResolution;
    try {
      resolution = await this.orchestrator.resolveCurrent();
    } catch (error) {
      this.stateValue = "recovery-required";
      return {
        disposition: "recovery-required",
        reason: "startup-resolution-threw",
        error: errorMessage(error),
      };
    }

    if (this.isStopRequestedOrClosed()) {
      if (isVerifiedResolution(resolution)) {
        this.closeUninstalledPair(
          resolution.targetPair,
          "runtime stopped during startup resolution",
        );
      }
      return {
        disposition: "recovery-required",
        reason: "runtime-stopped-during-startup",
      };
    }

    if (!isVerifiedResolution(resolution)) {
      this.stateValue = "recovery-required";
      return {
        disposition: "recovery-required",
        reason: resolution.reason,
        ...("error" in resolution && resolution.error
          ? { error: resolution.error }
          : {}),
      };
    }

    if (
      !isValidPointer(resolution.pointer) ||
      resolution.targetPair.auditStoreId !== resolution.pointer.auditStoreId ||
      resolution.targetPair.archiveStoreId !==
        resolution.pointer.archiveStoreId ||
      !ID_PATTERN.test(resolution.targetPair.pairIdentity)
    ) {
      this.closeUninstalledPair(
        resolution.targetPair,
        "startup target pair identity was inconsistent",
      );
      this.stateValue = "recovery-required";
      return {
        disposition: "recovery-required",
        reason: "startup-pair-identity-mismatch",
      };
    }

    if (
      !this.lastObservedPointer ||
      resolution.pointer.generation > this.lastObservedPointer.generation
    ) {
      this.lastObservedPointer = resolution.pointer;
    }

    let worker: LotteryEvidenceCaptureRuntimeWorker;
    try {
      worker = await this.createWorker({
        dependency: this.dependency,
        targetPair: resolution.targetPair,
        sharedDependencies: this.sharedDependencies,
      });
      this.assertWorker(worker);
      const pointerAfterConstruction = await this.activationStore.readCurrent();
      if (this.isStopRequestedOrClosed()) {
        throw new Error(
          "Runtime stopped while the initial Worker was being constructed",
        );
      }
      if (
        !pointerAfterConstruction ||
        !isValidPointer(pointerAfterConstruction) ||
        !samePointer(pointerAfterConstruction, resolution.pointer)
      ) {
        throw new Error(
          "Authoritative recovery pointer changed while the initial Worker was being constructed",
        );
      }
    } catch (error) {
      this.closeUninstalledPair(
        resolution.targetPair,
        "startup Worker construction failed",
      );
      if (!this.isStopRequestedOrClosed()) {
        this.stateValue = "recovery-required";
      }
      return {
        disposition: "recovery-required",
        reason: "startup-worker-construction-failed",
        error: errorMessage(error),
      };
    }

    this.lastObservedPointer = resolution.pointer;
    this.current = this.createGeneration(
      resolution.pointer,
      resolution.targetPair,
      worker,
    );
    this.current.accepting = true;
    this.admissionBlocked = false;
    this.stateValue = "active";
    return {
      disposition: "started",
      generation: resolution.pointer.generation,
      pairIdentity: resolution.targetPair.pairIdentity,
    };
  }

  /**
   * Manually refresh the active generation from the authoritative pointer.
   * No polling, timer, scheduler or automatic CAS is introduced.
   */
  refresh(): Promise<LotteryEvidenceCaptureWorkerRuntimeRefreshResult> {
    if (this.refreshInFlight) return this.refreshInFlight;
    const work = this.dependency.coordinator
      .runOperation("recovery.orchestrator", () => this.performRefresh())
      .catch((error) => {
        if (!this.isStopRequestedOrClosed()) {
          this.stateValue = "recovery-required";
        }
        return {
          disposition: "recovery-required" as const,
          reason: "refresh-operation-failed",
          error: errorMessage(error),
        };
      });
    this.refreshInFlight = work;
    void work
      .finally(() => {
        if (this.refreshInFlight === work) this.refreshInFlight = null;
      })
      .catch(() => undefined);
    return work;
  }

  async capture(
    requestValue: LotteryEvidenceCaptureRequest,
    captureAttemptId: string,
  ): Promise<LotteryEvidenceCaptureWorkerResult> {
    const coordinator = this.dependency.coordinator;
    return coordinator.runOperation("lottery-worker.runtime-capture", () =>
      coordinator.runParticipant("capture.worker.runtime", async () => {
        const slot = this.acquireGeneration();
        try {
          return await slot.worker.capture(requestValue, captureAttemptId);
        } finally {
          this.releaseGeneration(slot);
        }
      }),
    );
  }

  stop(): Promise<LotteryEvidenceCaptureWorkerRuntimeStopResult> {
    if (this.stopInFlight) return this.stopInFlight;
    this.stopRequested = true;
    this.admissionBlocked = true;
    const pendingStart = this.startInFlight;
    const pendingRefresh = this.refreshInFlight;
    const work = (async () => {
      if (pendingStart) {
        try {
          await pendingStart;
        } catch {
          /* startup reports fail-closed state */
        }
      }
      if (pendingRefresh) {
        try {
          await pendingRefresh;
        } catch {
          /* refresh reports fail-closed state */
        }
      }
      return this.performStop();
    })();
    this.stopInFlight = work;
    void work
      .finally(() => {
        if (this.stopInFlight === work) this.stopInFlight = null;
      })
      .catch(() => undefined);
    return work;
  }

  private async performRefresh(): Promise<LotteryEvidenceCaptureWorkerRuntimeRefreshResult> {
    if (this.stateValue === "created" || this.stateValue === "starting") {
      return {
        disposition: "recovery-required",
        reason: "runtime-not-started",
      };
    }
    if (this.isStopRequestedOrClosed()) {
      return {
        disposition: "recovery-required",
        reason: "runtime-closed",
      };
    }

    // A manual refresh briefly pauses admission while it checks the authoritative
    // pointer. Existing leases continue; an unchanged pointer reopens admission.
    this.admissionBlocked = true;
    this.stateValue = "refreshing";

    let observedPointer: LotteryEvidenceCaptureRecoveryLiveStatePointer | null;
    try {
      observedPointer = await this.activationStore.readCurrent();
    } catch (error) {
      return this.failClosed("authoritative-pointer-read-failed", error);
    }

    if (this.isStopRequestedOrClosed()) {
      return {
        disposition: "recovery-required",
        reason: "runtime-closed",
      };
    }
    if (!observedPointer || !isValidPointer(observedPointer)) {
      return this.failClosed(
        observedPointer === null
          ? "authoritative-pointer-missing"
          : "authoritative-pointer-malformed",
      );
    }

    const previous = this.current;
    if (this.lastObservedPointer) {
      if (
        observedPointer.generation < this.lastObservedPointer.generation ||
        (observedPointer.generation === this.lastObservedPointer.generation &&
          !samePointer(observedPointer, this.lastObservedPointer))
      ) {
        return this.failClosed(
          "authoritative-pointer-rollback-or-same-generation-substitution",
          new Error(
            "The authoritative pointer must be monotonic and immutable within one generation",
          ),
        );
      }
    }
    if (
      !this.lastObservedPointer ||
      observedPointer.generation > this.lastObservedPointer.generation
    ) {
      this.lastObservedPointer = observedPointer;
    }

    if (previous && samePointer(previous.pointer, observedPointer)) {
      if (this.stopRequested) {
        return {
          disposition: "recovery-required",
          reason: "runtime-closed",
        };
      }
      if (!previous.accepting || previous.retiring) {
        return this.failClosed("active-generation-is-not-admitting-operations");
      }
      this.admissionBlocked = false;
      this.stateValue = "active";
      return {
        disposition: "unchanged",
        generation: previous.pointer.generation,
      };
    }

    if (previous && observedPointer.generation <= previous.pointer.generation) {
      return this.failClosed(
        "authoritative-pointer-generation-did-not-advance",
        new Error(
          "A changed pointer must have a strictly greater generation than the active pointer",
        ),
      );
    }

    this.admissionBlocked = true;
    this.stateValue = "refreshing";
    if (previous) {
      this.current = null;
      this.retireGeneration(previous);
    }

    let resolution: LotteryEvidenceCaptureRecoveryStartupResolution;
    try {
      resolution = await this.orchestrator.resolveCurrent();
    } catch (error) {
      return this.failClosed("pointer-refresh-resolution-threw", error);
    }

    if (this.isStopRequestedOrClosed()) {
      if (isVerifiedResolution(resolution)) {
        this.closeUninstalledPair(
          resolution.targetPair,
          "runtime stopped during manual refresh",
        );
      }
      return {
        disposition: "recovery-required",
        reason: "runtime-closed-during-refresh",
      };
    }

    if (!isVerifiedResolution(resolution)) {
      return this.failClosed(
        resolution.reason,
        "error" in resolution ? resolution.error : undefined,
      );
    }

    if (
      !isValidPointer(resolution.pointer) ||
      resolution.pointer.generation <
        (this.lastObservedPointer?.generation ?? 0) ||
      (this.lastObservedPointer &&
        resolution.pointer.generation === this.lastObservedPointer.generation &&
        !samePointer(resolution.pointer, this.lastObservedPointer)) ||
      (previous &&
        resolution.pointer.generation <= previous.pointer.generation) ||
      resolution.targetPair.auditStoreId !== resolution.pointer.auditStoreId ||
      resolution.targetPair.archiveStoreId !==
        resolution.pointer.archiveStoreId ||
      !ID_PATTERN.test(resolution.targetPair.pairIdentity)
    ) {
      this.closeUninstalledPair(
        resolution.targetPair,
        "refreshed target pair identity or generation was invalid",
      );
      return this.failClosed("refreshed-pointer-or-pair-identity-invalid");
    }

    if (
      !this.lastObservedPointer ||
      resolution.pointer.generation > this.lastObservedPointer.generation
    ) {
      this.lastObservedPointer = resolution.pointer;
    }

    let worker: LotteryEvidenceCaptureRuntimeWorker;
    try {
      worker = await this.createWorker({
        dependency: this.dependency,
        targetPair: resolution.targetPair,
        sharedDependencies: this.sharedDependencies,
      });
      this.assertWorker(worker);
      const pointerAfterConstruction = await this.activationStore.readCurrent();
      if (this.isStopRequestedOrClosed()) {
        throw new Error(
          "Runtime stopped while the refreshed Worker was being constructed",
        );
      }
      if (
        !pointerAfterConstruction ||
        !isValidPointer(pointerAfterConstruction) ||
        !samePointer(pointerAfterConstruction, resolution.pointer)
      ) {
        throw new Error(
          "Authoritative recovery pointer changed while the refreshed Worker was being constructed",
        );
      }
    } catch (error) {
      this.closeUninstalledPair(
        resolution.targetPair,
        "refreshed Worker construction failed",
      );
      return this.failClosed("refreshed-worker-construction-failed", error);
    }

    const next = this.createGeneration(
      resolution.pointer,
      resolution.targetPair,
      worker,
    );
    next.accepting = true;
    this.current = next;
    this.admissionBlocked = false;
    this.stateValue = "active";

    if (!previous) {
      return {
        disposition: "recovered",
        generation: next.pointer.generation,
      };
    }

    const drained = await this.waitForDrain(previous, this.drainTimeoutMs);
    if (!drained) {
      const warning =
        "Recovery runtime generation " +
        previous.pointer.generation +
        " is still busy after " +
        this.drainTimeoutMs +
        "ms; its SQLite handles remain open and will close only after the final lease is released";
      this.warn(warning);
      return {
        disposition: "refreshed-drain-pending",
        generation: next.pointer.generation,
        previousGeneration: previous.pointer.generation,
        previousPairClosed: false,
        drainTimeoutMs: this.drainTimeoutMs,
      };
    }

    const closed = this.closeRetiredGeneration(previous);
    if (!closed) {
      return {
        disposition: "refreshed-close-failed",
        generation: next.pointer.generation,
        previousGeneration: previous.pointer.generation,
        previousPairClosed: false,
        error:
          "Previous generation drained but its handles could not be closed; preserve the pair and retry reconciliation",
      };
    }
    return {
      disposition: "refreshed",
      generation: next.pointer.generation,
      previousGeneration: previous.pointer.generation,
      previousPairClosed: true,
    };
  }

  private async performStop(): Promise<LotteryEvidenceCaptureWorkerRuntimeStopResult> {
    if (
      this.stateValue === "closed" &&
      this.retired.size === 0 &&
      this.uninstalledPairsPendingClose.size === 0
    ) {
      return { disposition: "stopped" };
    }
    this.admissionBlocked = true;
    this.stateValue = "closed";

    const active = this.current;
    this.current = null;
    if (active) this.retireGeneration(active);

    const slots = [...this.retired];
    const outcomes = await Promise.all(
      slots.map((slot) => this.waitForDrain(slot, this.drainTimeoutMs)),
    );
    for (let index = 0; index < slots.length; index++) {
      if (outcomes[index]) this.closeRetiredGeneration(slots[index]);
    }

    for (const pair of [...this.uninstalledPairsPendingClose]) {
      this.closeUninstalledPair(pair, "shutdown cleanup retry");
    }

    const pending = this.pendingRetiredGenerations;
    const pendingPairIdentities = [...this.uninstalledPairsPendingClose]
      .map((pair) => pair.pairIdentity)
      .sort();
    if (pending.length > 0 || pendingPairIdentities.length > 0) {
      this.warn(
        "Recovery runtime stop reached its cleanup limit; generations or uninstalled target pairs remain open",
      );
      return {
        disposition: "drain-pending",
        pendingGenerations: pending,
        ...(pendingPairIdentities.length > 0 ? { pendingPairIdentities } : {}),
        drainTimeoutMs: this.drainTimeoutMs,
      };
    }
    return { disposition: "stopped" };
  }

  private async failClosed(
    reason: string,
    error?: unknown,
  ): Promise<LotteryEvidenceCaptureWorkerRuntimeRefreshResult> {
    this.admissionBlocked = true;
    if (this.stateValue !== "closed") this.stateValue = "recovery-required";
    const previous = this.current;
    this.current = null;
    if (previous) this.retireGeneration(previous);

    const retiredSlots = [...this.retired];
    if (retiredSlots.length > 0) {
      const drained = await Promise.all(
        retiredSlots.map((slot) =>
          this.waitForDrain(slot, this.drainTimeoutMs),
        ),
      );
      for (let index = 0; index < retiredSlots.length; index++) {
        const slot = retiredSlots[index];
        if (drained[index]) {
          this.closeRetiredGeneration(slot);
        } else {
          this.warn(
            "Recovery runtime generation " +
              slot.pointer.generation +
              " remains busy after fail-closed drain timeout of " +
              this.drainTimeoutMs +
              "ms; its SQLite handles remain open until the final lease is released",
          );
        }
      }
    }

    return {
      disposition: "recovery-required",
      reason,
      ...(error !== undefined ? { error: errorMessage(error) } : {}),
    };
  }

  private createGeneration(
    pointer: LotteryEvidenceCaptureRecoveryLiveStatePointer,
    pair: LotteryEvidenceCaptureResolvedRecoveryTargetPair,
    worker: LotteryEvidenceCaptureRuntimeWorker,
  ): RuntimeGeneration {
    return {
      pointer,
      pair,
      worker,
      drainWaiters: new Set(),
      leases: 0,
      accepting: false,
      retiring: false,
      closed: false,
      closeInProgress: false,
      drainDeadlineAt: null,
    };
  }

  private assertWorker(
    value: unknown,
  ): asserts value is LotteryEvidenceCaptureRuntimeWorker {
    if (
      !value ||
      typeof value !== "object" ||
      typeof (value as { capture?: unknown }).capture !== "function"
    ) {
      throw new Error(
        "Runtime Worker factory returned an invalid capture worker",
      );
    }
  }

  private acquireGeneration(): RuntimeGeneration {
    const slot = this.current;
    if (
      this.admissionBlocked ||
      this.stateValue !== "active" ||
      !slot ||
      !slot.accepting ||
      slot.retiring ||
      slot.closed
    ) {
      throw new Error(
        "Evidence capture runtime is fail-closed and is not admitting new operations",
      );
    }
    slot.leases += 1;
    return slot;
  }

  private releaseGeneration(slot: RuntimeGeneration): void {
    if (slot.leases < 1) {
      this.warn(
        "Recovery runtime observed an invalid generation-lease release",
      );
      return;
    }
    slot.leases -= 1;
    if (slot.leases === 0) {
      for (const notify of [...slot.drainWaiters]) notify();
      if (slot.retiring) this.closeRetiredGeneration(slot);
    }
  }

  private retireGeneration(slot: RuntimeGeneration): void {
    if (!slot.retiring) {
      slot.drainDeadlineAt = performance.now() + this.drainTimeoutMs;
    }
    slot.accepting = false;
    slot.retiring = true;
    this.retired.add(slot);
    if (slot.leases === 0) this.closeRetiredGeneration(slot);
  }

  private closeRetiredGeneration(slot: RuntimeGeneration): boolean {
    if (slot.closed) return true;
    if (!slot.retiring || slot.leases !== 0 || slot.closeInProgress)
      return false;
    slot.closeInProgress = true;
    try {
      slot.pair.close();
      slot.closed = true;
      this.retired.delete(slot);
      return true;
    } catch (error) {
      this.warn(
        "Recovery runtime could not close retired generation " +
          slot.pointer.generation +
          "; its handles remain preserved: " +
          errorMessage(error),
      );
      return false;
    } finally {
      slot.closeInProgress = false;
    }
  }

  private closeUninstalledPair(
    pair: LotteryEvidenceCaptureResolvedRecoveryTargetPair,
    context: string,
  ): void {
    try {
      pair.close();
      this.uninstalledPairsPendingClose.delete(pair);
    } catch (error) {
      this.uninstalledPairsPendingClose.add(pair);
      this.warn(
        "Recovery runtime could not close uninstalled target pair during " +
          context +
          "; its reference is preserved for shutdown cleanup retry: " +
          errorMessage(error),
      );
    }
  }

  private waitForDrain(
    slot: RuntimeGeneration,
    timeoutMs: number,
  ): Promise<boolean> {
    if (slot.leases === 0) return Promise.resolve(true);
    const deadline = slot.drainDeadlineAt ?? performance.now() + timeoutMs;
    const remainingMs = Math.max(0, deadline - performance.now());
    if (remainingMs === 0) return Promise.resolve(false);
    return new Promise((resolve) => {
      let settled = false;
      const finish = (drained: boolean): void => {
        if (settled) return;
        settled = true;
        if (timer !== undefined) clearTimeout(timer);
        slot.drainWaiters.delete(onDrain);
        resolve(drained);
      };
      const onDrain = (): void => finish(true);
      slot.drainWaiters.add(onDrain);
      const timer = setTimeout(() => finish(slot.leases === 0), remainingMs);
    });
  }

  private isStopRequestedOrClosed(): boolean {
    return this.stopRequested || this.stateValue === "closed";
  }

  private warn(message: string): void {
    try {
      this.onWarning("[LotteryEvidenceCaptureWorkerRuntime] " + message);
    } catch {
      // A diagnostic callback must never change recovery or lease semantics.
    }
  }
}
