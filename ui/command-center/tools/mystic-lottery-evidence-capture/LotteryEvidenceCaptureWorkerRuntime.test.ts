import { generateKeyPairSync } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LotteryEvidenceCaptureRequest } from "../../src/features/mystic-number-lab/contracts/LotteryEvidenceCaptureContracts.js";
import type { LotteryEvidenceCaptureRecoveryLiveStatePointer } from "./LotteryEvidenceCaptureRecoveryActivation.js";
import type {
  LotteryEvidenceCaptureRecoveryOrchestrator,
  LotteryEvidenceCaptureRecoveryStartupResolution,
} from "./LotteryEvidenceCaptureRecoveryOrchestrator.js";
import type { LotteryEvidenceCaptureResolvedRecoveryTargetPair } from "./LotteryEvidenceCaptureRecoveryTargetPairResolver.js";
import type { LotteryEvidenceCaptureAttemptLedger } from "./LotteryEvidenceCaptureAttemptLedger.js";
import type {
  LotteryEvidenceCaptureImmutableStore,
  LotteryEvidenceCaptureWorkerResult,
} from "./LotteryEvidenceCaptureWorker.js";
import {
  bindLotteryEvidenceCaptureWorkerRuntimeDependencies,
  createLotteryEvidenceCaptureWorkerRuntimeFactory,
  LOTTERY_EVIDENCE_CAPTURE_RUNTIME_DEFAULT_DRAIN_TIMEOUT_MS,
  LotteryEvidenceCaptureWorkerRuntime,
  type LotteryEvidenceCaptureRuntimeStableWorkerOptions,
} from "./LotteryEvidenceCaptureWorkerRuntime.js";
import { LotteryEvidenceCaptureWorker } from "./LotteryEvidenceCaptureWorker.js";
import { openLotteryEvidenceCaptureAttemptLedgerTestHost } from "./LotteryEvidenceCaptureAttemptLedgerTestSupport.js";

const runtimeTestHosts: Array<{
  readonly directory: string;
  readonly host: ReturnType<
    typeof openLotteryEvidenceCaptureAttemptLedgerTestHost
  >;
}> = [];

afterEach(() => {
  for (const { directory, host } of runtimeTestHosts.splice(0)) {
    host.close();
    rmSync(directory, { recursive: true, force: true });
  }
});

type ActiveResolution = Extract<
  LotteryEvidenceCaptureRecoveryStartupResolution,
  {
    disposition: "active-and-verified";
  }
>;

function makePointer(
  generation: number,
  suffix: string,
): LotteryEvidenceCaptureRecoveryLiveStatePointer {
  return {
    generation,
    activationId: "activation-" + suffix,
    auditStoreId: "audit-" + suffix,
    archiveStoreId: "archive-" + suffix,
    payloadDigest: generation.toString(16).repeat(64).slice(0, 64),
  };
}

function makePair(
  pointer: LotteryEvidenceCaptureRecoveryLiveStatePointer,
  pairIdentity = "pair-" + pointer.generation,
): LotteryEvidenceCaptureResolvedRecoveryTargetPair {
  return {
    pairIdentity,
    auditStoreId: pointer.auditStoreId,
    archiveStoreId: pointer.archiveStoreId,
    directoryPath: "/synthetic/" + pairIdentity,
    snapshotCreatedAt: "2026-12-05T00:00:00.000Z",
    payloadDigest: pointer.payloadDigest,
    auditStore:
      {} as LotteryEvidenceCaptureResolvedRecoveryTargetPair["auditStore"],
    archiveStore:
      {} as LotteryEvidenceCaptureResolvedRecoveryTargetPair["archiveStore"],
    close: vi.fn(),
  };
}

function makeResolution(
  pointer: LotteryEvidenceCaptureRecoveryLiveStatePointer,
  targetPair = makePair(pointer),
): ActiveResolution {
  return {
    disposition: "active-and-verified",
    pointer,
    snapshot: {} as ActiveResolution["snapshot"],
    targetPair,
  };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
}

const runtimeRequest: LotteryEvidenceCaptureRequest = {
  schemaVersion: 1,
  requestId: "runtime-test-request-001",
  sourceId: "runtime-test-source-001",
  publisherId: "runtime-test-publisher-001",
  authority: "official_issuer",
  sourceUrl: "https://lottery.example.vn/runtime-test.pdf",
  requestedBy: "runtime-synthetic-test",
  requestedAt: "2026-12-05T10:00:00.000Z",
  purpose: "Synthetic Worker runtime generation-lease test",
  targetType: "draw_result",
  targetId: "runtime-test-target-001",
  expectedMediaTypes: ["application/pdf"],
};

const resultOne: LotteryEvidenceCaptureWorkerResult = {
  manifest: {} as LotteryEvidenceCaptureWorkerResult["manifest"],
  storageKey: "sha256/aa/" + "a".repeat(64),
};

const resultTwo: LotteryEvidenceCaptureWorkerResult = {
  manifest: {} as LotteryEvidenceCaptureWorkerResult["manifest"],
  storageKey: "sha256/bb/" + "b".repeat(64),
};

function createRuntimeHarness(
  options: {
    readonly initialPointer?: LotteryEvidenceCaptureRecoveryLiveStatePointer | null;
    readonly initialResolution?: LotteryEvidenceCaptureRecoveryStartupResolution;
    readonly drainTimeoutMs?: number;
    readonly createWorker?: (
      pair: LotteryEvidenceCaptureResolvedRecoveryTargetPair,
    ) =>
      | {
          capture(
            requestValue: unknown,
            captureAttemptId: string,
          ): Promise<LotteryEvidenceCaptureWorkerResult>;
        }
      | Promise<{
          capture(
            requestValue: unknown,
            captureAttemptId: string,
          ): Promise<LotteryEvidenceCaptureWorkerResult>;
        }>;
  } = {},
) {
  let authoritativePointer =
    options.initialPointer === undefined
      ? makePointer(1, "one")
      : options.initialPointer;
  let nextResolution: LotteryEvidenceCaptureRecoveryStartupResolution =
    options.initialResolution ??
    makeResolution(authoritativePointer ?? makePointer(1, "one"));
  const initialPair =
    nextResolution.disposition === "active-and-verified"
      ? nextResolution.targetPair
      : null;
  const activationStore = {
    readCurrent: vi.fn(async () => authoritativePointer),
  };
  const orchestrator = {
    resolveCurrent: vi.fn(async () => nextResolution),
  };
  const directory = mkdtempSync(join(tmpdir(), "mystic-worker-runtime-"));
  const host = openLotteryEvidenceCaptureAttemptLedgerTestHost(directory);
  runtimeTestHosts.push({ directory, host });
  const dependency = host.dependency;
  const sharedDependencies = {
    attemptLedger: {} as LotteryEvidenceCaptureAttemptLedger,
    immutableObjectStore: {} as LotteryEvidenceCaptureImmutableStore,
  };
  const createdWorkers: Array<{
    readonly pairIdentity: string;
    readonly sharedDependencies: typeof sharedDependencies;
    readonly worker: {
      capture(
        requestValue: unknown,
        captureAttemptId: string,
      ): Promise<LotteryEvidenceCaptureWorkerResult>;
    };
  }> = [];
  const createWorker = vi.fn(
    async ({
      targetPair,
      sharedDependencies: generationSharedDependencies,
    }: {
      readonly targetPair: LotteryEvidenceCaptureResolvedRecoveryTargetPair;
      readonly sharedDependencies: typeof sharedDependencies;
    }) => {
      const worker = options.createWorker
        ? await options.createWorker(targetPair)
        : {
            capture: vi.fn(async () => resultOne),
          };
      createdWorkers.push({
        pairIdentity: targetPair.pairIdentity,
        worker,
        sharedDependencies: generationSharedDependencies,
      });
      return worker;
    },
  );
  const warnings: string[] = [];
  const runtime = new LotteryEvidenceCaptureWorkerRuntime({
    dependency,
    orchestrator: orchestrator as unknown as Pick<
      LotteryEvidenceCaptureRecoveryOrchestrator,
      "resolveCurrent"
    >,
    activationStore,
    sharedDependencies,
    createWorker,
    drainTimeoutMs: options.drainTimeoutMs,
    onWarning: (message) => warnings.push(message),
  });

  return {
    runtime,
    dependency,
    activationStore,
    orchestrator,
    sharedDependencies,
    createdWorkers,
    createWorker,
    warnings,
    initialPair,
    setAuthoritativePointer(
      pointer: LotteryEvidenceCaptureRecoveryLiveStatePointer | null,
    ) {
      authoritativePointer = pointer;
    },
    setNextResolution(
      resolution: LotteryEvidenceCaptureRecoveryStartupResolution,
    ) {
      nextResolution = resolution;
    },
  };
}

describe("LotteryEvidenceCaptureWorkerRuntime", () => {
  it("binds generation-owned audit/archive stores and preserves shared durable resources", () => {
    const directory = mkdtempSync(
      join(tmpdir(), "mystic-worker-runtime-binding-"),
    );
    const host = openLotteryEvidenceCaptureAttemptLedgerTestHost(directory);
    runtimeTestHosts.push({ directory, host });
    const pointer = makePointer(1, "one");
    const pair = makePair(pointer);
    const sharedDependencies = {
      attemptLedger: {} as LotteryEvidenceCaptureAttemptLedger,
      immutableObjectStore: {} as LotteryEvidenceCaptureImmutableStore,
    };
    const archiveKeys = generateKeyPairSync("ed25519");
    const stableOptions: LotteryEvidenceCaptureRuntimeStableWorkerOptions = {
      dependency: host.dependency,
      transport: {
        capture: async () => {
          throw new Error("the binding test must not perform network access");
        },
      },
      maxResponseBytes: 1024,
      timeoutMs: 5000,
      leaseOwner: "runtime-binding-test",
      createLeaseToken: () => "runtime-binding-token",
      leaseDurationMs: 10_000,
      workerVersion: "runtime-binding-test-1",
      policyVersion: "runtime-binding-policy-1",
      now: () => new Date("2026-12-05T00:00:00.000Z"),
      checkpointArchive: {
        trustedKeys: {
          resolve: async () => ({
            publicKey: archiveKeys.publicKey,
            status: "trusted" as const,
          }),
        },
        privateKey: archiveKeys.privateKey,
        keyId: "runtime-archive-key",
        keyVersion: 1,
      },
    };

    const bound = bindLotteryEvidenceCaptureWorkerRuntimeDependencies({
      stableOptions,
      targetPair: pair,
      sharedDependencies,
    });
    expect(bound.audit).toBe(pair.auditStore);
    expect(bound.ledger).toBe(sharedDependencies.attemptLedger);
    expect(bound.store).toBe(sharedDependencies.immutableObjectStore);
    expect(bound.checkpointArchive?.outbox).toBe(pair.auditStore);
    expect(bound.checkpointArchive?.publisher).toBe(pair.archiveStore);
    expect(bound.checkpointArchive?.reader).toBe(pair.archiveStore);
    expect(bound.checkpointArchive?.privateKey).toBe(
      stableOptions.checkpointArchive?.privateKey,
    );
    expect(bound.checkpointArchive?.trustedKeys).toBe(
      stableOptions.checkpointArchive?.trustedKeys,
    );

    const factory =
      createLotteryEvidenceCaptureWorkerRuntimeFactory(stableOptions);
    const worker = factory({
      dependency: host.dependency,
      targetPair: pair,
      sharedDependencies,
    });
    expect(worker).toBeInstanceOf(LotteryEvidenceCaptureWorker);
  });

  it("starts only from a verified pointer and generation-pins capture", async () => {
    const pointer = makePointer(1, "one");
    const pair = makePair(pointer);
    const harness = createRuntimeHarness({
      initialPointer: pointer,
      initialResolution: makeResolution(pointer, pair),
    });

    await expect(harness.runtime.start()).resolves.toEqual({
      disposition: "started",
      generation: 1,
      pairIdentity: pair.pairIdentity,
    });
    await expect(
      harness.runtime.capture(runtimeRequest, "attempt-1"),
    ).resolves.toBe(resultOne);

    expect(harness.createdWorkers).toHaveLength(1);
    expect(harness.createdWorkers[0].pairIdentity).toBe(pair.pairIdentity);
    expect(harness.activationStore.readCurrent).toHaveBeenCalledTimes(1);
    expect(harness.runtime.state).toBe("active");
  });

  it("holds a coordinator lease until initial Worker construction and pointer verification finish", async () => {
    const pointer = makePointer(1, "startup-lease");
    const pair = makePair(pointer);
    const factoryEntered = deferred<void>();
    const pendingWorker = deferred<{
      capture(
        requestValue: unknown,
        captureAttemptId: string,
      ): Promise<LotteryEvidenceCaptureWorkerResult>;
    }>();
    const harness = createRuntimeHarness({
      initialPointer: pointer,
      initialResolution: makeResolution(pointer, pair),
      createWorker: () => {
        factoryEntered.resolve();
        return pendingWorker.promise;
      },
    });
    const coordinator = harness.dependency.coordinator;
    const starting = harness.runtime.start();
    await factoryEntered.promise;

    expect(coordinator.getStatus().activeLeaseCount).toBe(1);
    const freezeAttempt = coordinator.beginFreeze();
    try {
      const drainWhileStarting = await coordinator.waitForDrain(
        freezeAttempt,
        25,
        2,
      );
      pendingWorker.resolve({ capture: async () => resultOne });
      await expect(starting).resolves.toEqual({
        disposition: "started",
        generation: 1,
        pairIdentity: pair.pairIdentity,
      });

      expect(drainWhileStarting).toMatchObject({
        disposition: "drain-pending",
        activeLeaseCount: 1,
      });
      const drained = await coordinator.waitForDrain(freezeAttempt, 1000, 2);
      expect(drained.disposition).toBe("frozen");
      if (drained.disposition === "frozen") {
        coordinator.completeFreeze(drained.capability, "b".repeat(64));
      }
      expect(coordinator.getStatus().activeLeaseCount).toBe(0);
    } finally {
      if (coordinator.getStatus().mode === "FREEZING") {
        coordinator.abortFreezeBeforeDiagnostic(
          freezeAttempt,
          "test_startup_lease_cleanup",
        );
      }
    }
  });

  it("holds a coordinator lease until refreshed Worker construction and pointer verification finish", async () => {
    const pointerOne = makePointer(1, "refresh-lease-one");
    const pointerTwo = makePointer(2, "refresh-lease-two");
    const pairOne = makePair(pointerOne);
    const pairTwo = makePair(pointerTwo);
    const factoryEntered = deferred<void>();
    const pendingWorker = deferred<{
      capture(
        requestValue: unknown,
        captureAttemptId: string,
      ): Promise<LotteryEvidenceCaptureWorkerResult>;
    }>();
    const harness = createRuntimeHarness({
      initialPointer: pointerOne,
      initialResolution: makeResolution(pointerOne, pairOne),
      createWorker: (pair) => {
        if (pair.pairIdentity === pairTwo.pairIdentity) {
          factoryEntered.resolve();
          return pendingWorker.promise;
        }
        return { capture: async () => resultOne };
      },
    });

    await harness.runtime.start();
    harness.setAuthoritativePointer(pointerTwo);
    harness.setNextResolution(makeResolution(pointerTwo, pairTwo));

    const coordinator = harness.dependency.coordinator;
    const refreshing = harness.runtime.refresh();
    await factoryEntered.promise;

    expect(coordinator.getStatus().activeLeaseCount).toBe(1);
    const freezeAttempt = coordinator.beginFreeze();
    try {
      const drainWhileRefreshing = await coordinator.waitForDrain(
        freezeAttempt,
        25,
        2,
      );
      pendingWorker.resolve({ capture: async () => resultTwo });

      await expect(refreshing).resolves.toEqual({
        disposition: "refreshed",
        generation: 2,
        previousGeneration: 1,
        previousPairClosed: true,
      });

      expect(drainWhileRefreshing).toMatchObject({
        disposition: "drain-pending",
        activeLeaseCount: 1,
      });
      const drained = await coordinator.waitForDrain(freezeAttempt, 1000, 2);
      expect(drained.disposition).toBe("frozen");
      if (drained.disposition === "frozen") {
        coordinator.completeFreeze(drained.capability, "c".repeat(64));
      }
      expect(coordinator.getStatus().activeLeaseCount).toBe(0);
    } finally {
      if (coordinator.getStatus().mode === "FREEZING") {
        coordinator.abortFreezeBeforeDiagnostic(
          freezeAttempt,
          "test_refresh_lease_cleanup",
        );
      }
    }

    expect(pairOne.close).toHaveBeenCalledOnce();
    expect(harness.runtime.activeGeneration).toBe(2);
  });

  it("holds one coordinator lease across runtime admission, generation pinning and nested Worker capture", async () => {
    const pointer = makePointer(1, "coordinated");
    const pair = makePair(pointer);
    let runtimeLeaseId: string | null = null;
    let workerLeaseId: string | null = null;
    const harness = createRuntimeHarness({
      initialPointer: pointer,
      initialResolution: makeResolution(pointer, pair),
      createWorker: () => ({
        capture: async () => {
          const coordinator = harness.dependency.coordinator;
          const runtimeScope = coordinator.getCurrentOperationSnapshot();
          runtimeLeaseId = runtimeScope?.leaseId ?? null;
          expect(runtimeScope?.operationKind).toBe(
            "lottery-worker.runtime-capture",
          );
          expect(runtimeScope?.participantIds).toContain(
            "capture.worker.runtime",
          );
          return coordinator.runOperation("lottery-worker.capture", () =>
            coordinator.runParticipant("capture.worker.direct", () => {
              workerLeaseId =
                coordinator.getCurrentOperationSnapshot()?.leaseId ?? null;
              return resultOne;
            }),
          );
        },
      }),
    });
    await harness.runtime.start();
    await expect(
      harness.runtime.capture(runtimeRequest, "attempt-coordinated"),
    ).resolves.toBe(resultOne);
    expect(runtimeLeaseId).not.toBeNull();
    expect(workerLeaseId).toBe(runtimeLeaseId);
    expect(harness.dependency.coordinator.getStatus().activeLeaseCount).toBe(0);
  });

  it("keeps runtime fail-closed when refresh admission is rejected during FREEZING", async () => {
    const pointer = makePointer(1, "refresh-freezing");
    const pair = makePair(pointer);
    const capture = vi.fn(async () => resultOne);
    const harness = createRuntimeHarness({
      initialPointer: pointer,
      initialResolution: makeResolution(pointer, pair),
      createWorker: () => ({ capture }),
    });

    await harness.runtime.start();
    const coordinator = harness.dependency.coordinator;
    const freezeAttempt = coordinator.beginFreeze();
    try {
      await expect(harness.runtime.refresh()).resolves.toMatchObject({
        disposition: "recovery-required",
        reason: "refresh-operation-failed",
        error: expect.stringContaining(
          "Quiescence coordinator rejects new operations while mode is FREEZING",
        ),
      });

      expect(harness.runtime.state).toBe("recovery-required");
      expect(harness.runtime.activeGeneration).toBe(1);
      expect(pair.close).not.toHaveBeenCalled();
      expect(harness.orchestrator.resolveCurrent).toHaveBeenCalledOnce();
      expect(harness.createWorker).toHaveBeenCalledOnce();
      expect(coordinator.getStatus().activeLeaseCount).toBe(0);
      await expect(
        harness.runtime.capture(runtimeRequest, "attempt-refresh-freezing"),
      ).rejects.toThrow(/rejects new operations while mode is FREEZING/);
      expect(capture).not.toHaveBeenCalled();
    } finally {
      coordinator.abortFreezeBeforeDiagnostic(
        freezeAttempt,
        "test_runtime_refresh_freezing",
      );
    }

    await expect(harness.runtime.refresh()).resolves.toEqual({
      disposition: "unchanged",
      generation: 1,
    });
    expect(harness.runtime.state).toBe("active");
    await expect(
      harness.runtime.capture(runtimeRequest, "attempt-refresh-after-abort"),
    ).resolves.toBe(resultOne);
    expect(pair.close).not.toHaveBeenCalled();
  });
  it("rejects runtime capture during FREEZING before generation admission or Worker effects", async () => {
    const pointer = makePointer(1, "freezing");
    const pair = makePair(pointer);
    const capture = vi.fn(async () => resultOne);
    const harness = createRuntimeHarness({
      initialPointer: pointer,
      initialResolution: makeResolution(pointer, pair),
      createWorker: () => ({ capture }),
    });
    await harness.runtime.start();
    const freezeAttempt = harness.dependency.coordinator.beginFreeze();
    try {
      await expect(
        harness.runtime.capture(runtimeRequest, "attempt-freezing"),
      ).rejects.toThrow(/rejects new operations while mode is FREEZING/);
      expect(capture).not.toHaveBeenCalled();
      expect(harness.dependency.coordinator.getStatus().activeLeaseCount).toBe(
        0,
      );
    } finally {
      harness.dependency.coordinator.abortFreezeBeforeDiagnostic(
        freezeAttempt,
        "test_runtime_capture_freezing",
      );
    }
  });

  it("retains and retries an uninstalled startup pair when close fails during shutdown", async () => {
    const pointer = makePointer(1, "startup-close-retry");
    const pairBase = makePair(pointer);
    const pair = {
      ...pairBase,
      close: vi
        .fn()
        .mockImplementationOnce(() => {
          throw new Error("synthetic startup candidate close failure");
        })
        .mockImplementationOnce(() => {
          throw new Error("synthetic shutdown candidate close retry failure");
        })
        .mockImplementation(() => undefined),
    } satisfies LotteryEvidenceCaptureResolvedRecoveryTargetPair;
    const pendingResolution =
      deferred<LotteryEvidenceCaptureRecoveryStartupResolution>();
    const harness = createRuntimeHarness({
      initialPointer: pointer,
      initialResolution: makeResolution(pointer, pair),
    });
    harness.orchestrator.resolveCurrent.mockImplementationOnce(
      () => pendingResolution.promise,
    );

    const starting = harness.runtime.start();
    await vi.waitFor(() => {
      expect(harness.orchestrator.resolveCurrent).toHaveBeenCalledOnce();
    });
    const stopping = harness.runtime.stop();
    pendingResolution.resolve(makeResolution(pointer, pair));

    await expect(starting).resolves.toEqual({
      disposition: "recovery-required",
      reason: "runtime-stopped-during-startup",
    });
    await expect(stopping).resolves.toEqual({
      disposition: "drain-pending",
      pendingGenerations: [],
      pendingPairIdentities: [pair.pairIdentity],
      drainTimeoutMs: 5_000,
    });
    expect(pair.close).toHaveBeenCalledTimes(2);

    await expect(harness.runtime.stop()).resolves.toEqual({
      disposition: "stopped",
    });
    expect(pair.close).toHaveBeenCalledTimes(3);
  });

  it("closes an unresolved startup pair when shutdown races startup", async () => {
    const pointer = makePointer(1, "one");
    const pair = makePair(pointer);
    const pendingResolution =
      deferred<LotteryEvidenceCaptureRecoveryStartupResolution>();
    const orchestrator = {
      resolveCurrent: vi.fn(() => pendingResolution.promise),
    };
    const activationStore = {
      readCurrent: vi.fn(async () => pointer),
    };
    const sharedDependencies = {
      attemptLedger: {} as LotteryEvidenceCaptureAttemptLedger,
      immutableObjectStore: {} as LotteryEvidenceCaptureImmutableStore,
    };
    const directory = mkdtempSync(
      join(tmpdir(), "mystic-worker-runtime-start-stop-"),
    );
    const host = openLotteryEvidenceCaptureAttemptLedgerTestHost(directory);
    runtimeTestHosts.push({ directory, host });
    const runtime = new LotteryEvidenceCaptureWorkerRuntime({
      dependency: host.dependency,
      orchestrator: orchestrator as unknown as Pick<
        LotteryEvidenceCaptureRecoveryOrchestrator,
        "resolveCurrent"
      >,
      activationStore,
      sharedDependencies,
      createWorker: vi.fn(async () => ({ capture: async () => resultOne })),
      drainTimeoutMs: 10,
    });

    const starting = runtime.start();
    const stopping = runtime.stop();
    pendingResolution.resolve(makeResolution(pointer, pair));

    await expect(starting).resolves.toEqual({
      disposition: "recovery-required",
      reason: "runtime-stopped-during-startup",
    });
    await expect(stopping).resolves.toEqual({ disposition: "stopped" });
    expect(pair.close).toHaveBeenCalledOnce();
    expect(runtime.state).toBe("closed");
  });

  it("closes the initial startup pair when shutdown races Worker construction", async () => {
    const pointer = makePointer(1, "startup-worker-stop-race");
    const pair = makePair(pointer);
    const pendingWorker = deferred<{
      capture(
        requestValue: unknown,
        captureAttemptId: string,
      ): Promise<LotteryEvidenceCaptureWorkerResult>;
    }>();
    const harness = createRuntimeHarness({
      initialPointer: pointer,
      initialResolution: makeResolution(pointer, pair),
      createWorker: () => pendingWorker.promise,
    });

    const starting = harness.runtime.start();
    await vi.waitFor(() => {
      expect(harness.createWorker).toHaveBeenCalledOnce();
    });

    const stopping = harness.runtime.stop();
    pendingWorker.resolve({
      capture: vi.fn(async () => resultOne),
    });

    await expect(starting).resolves.toMatchObject({
      disposition: "recovery-required",
      reason: "startup-worker-construction-failed",
      error: "Runtime stopped while the initial Worker was being constructed",
    });
    await expect(stopping).resolves.toEqual({ disposition: "stopped" });

    expect(harness.activationStore.readCurrent).toHaveBeenCalledOnce();
    expect(harness.orchestrator.resolveCurrent).toHaveBeenCalledOnce();
    expect(harness.createdWorkers).toHaveLength(1);
    expect(pair.close).toHaveBeenCalledOnce();
    expect(harness.runtime.state).toBe("closed");
    expect(harness.runtime.activeGeneration).toBeNull();
    expect(harness.runtime.pendingRetiredGenerations).toEqual([]);
    await expect(
      harness.runtime.capture(runtimeRequest, "attempt-after-startup-stop"),
    ).rejects.toThrow(/fail-closed/);
  });
  it("closes the initial startup pair when shutdown races pointer read-back", async () => {
    const pointer = makePointer(1, "startup-pointer-stop-race");
    const pair = makePair(pointer);
    const pendingPointer =
      deferred<LotteryEvidenceCaptureRecoveryLiveStatePointer | null>();
    const harness = createRuntimeHarness({
      initialPointer: pointer,
      initialResolution: makeResolution(pointer, pair),
      createWorker: () => ({ capture: vi.fn(async () => resultOne) }),
    });
    harness.activationStore.readCurrent.mockImplementationOnce(
      () => pendingPointer.promise,
    );

    const starting = harness.runtime.start();
    await vi.waitFor(() => {
      expect(harness.activationStore.readCurrent).toHaveBeenCalledOnce();
    });

    const stopping = harness.runtime.stop();
    pendingPointer.resolve(pointer);

    await expect(starting).resolves.toMatchObject({
      disposition: "recovery-required",
      reason: "startup-worker-construction-failed",
      error: "Runtime stopped while the initial Worker was being constructed",
    });
    await expect(stopping).resolves.toEqual({ disposition: "stopped" });

    expect(harness.createWorker).toHaveBeenCalledOnce();
    expect(pair.close).toHaveBeenCalledOnce();
    expect(harness.runtime.state).toBe("closed");
    expect(harness.runtime.activeGeneration).toBeNull();
    expect(harness.runtime.pendingRetiredGenerations).toEqual([]);
    await expect(
      harness.runtime.capture(runtimeRequest, "attempt-after-pointer-stop"),
    ).rejects.toThrow(/fail-closed/);
  });
  it("fails startup closed when the authoritative pointer read-back fails after Worker construction", async () => {
    const pointer = makePointer(1, "read-back-failure");
    const pair = makePair(pointer);
    const capture = vi.fn(async () => resultOne);
    const harness = createRuntimeHarness({
      initialPointer: pointer,
      initialResolution: makeResolution(pointer, pair),
      createWorker: () => ({ capture }),
    });

    harness.activationStore.readCurrent.mockRejectedValueOnce(
      new Error("Injected authoritative pointer read-back failure"),
    );

    await expect(harness.runtime.start()).resolves.toMatchObject({
      disposition: "recovery-required",
      reason: "startup-worker-construction-failed",
      error: "Injected authoritative pointer read-back failure",
    });

    expect(harness.activationStore.readCurrent).toHaveBeenCalledOnce();
    expect(harness.createdWorkers).toHaveLength(1);
    expect(harness.runtime.state).toBe("recovery-required");
    expect(harness.runtime.activeGeneration).toBeNull();
    expect(pair.close).toHaveBeenCalledOnce();
    await expect(
      harness.runtime.capture(runtimeRequest, "attempt-read-back-failure"),
    ).rejects.toThrow(/fail-closed/);
    expect(capture).not.toHaveBeenCalled();
  });
  it("fails closed at startup when the pointer cannot be resolved", async () => {
    const harness = createRuntimeHarness({
      initialPointer: null,
      initialResolution: {
        disposition: "recovery-required",
        reason: "live-pointer-missing",
      },
    });

    await expect(harness.runtime.start()).resolves.toEqual({
      disposition: "recovery-required",
      reason: "live-pointer-missing",
    });
    await expect(
      harness.runtime.capture(runtimeRequest, "attempt-1"),
    ).rejects.toThrow(/fail-closed/);
    expect(harness.createdWorkers).toHaveLength(0);
  });

  it("uses a 5000ms default drain timeout and rejects invalid values", () => {
    expect(LOTTERY_EVIDENCE_CAPTURE_RUNTIME_DEFAULT_DRAIN_TIMEOUT_MS).toBe(
      5_000,
    );
    const pointer = makePointer(1, "one");
    const pair = makePair(pointer);
    const harness = createRuntimeHarness({
      initialPointer: pointer,
      initialResolution: makeResolution(pointer, pair),
    });

    const defaultRuntime = new LotteryEvidenceCaptureWorkerRuntime({
      dependency: harness.dependency,
      orchestrator: harness.orchestrator as unknown as Pick<
        LotteryEvidenceCaptureRecoveryOrchestrator,
        "resolveCurrent"
      >,
      activationStore: harness.activationStore,
      sharedDependencies: harness.sharedDependencies,
      createWorker: vi.fn() as never,
    });
    expect(
      (defaultRuntime as unknown as { drainTimeoutMs: number }).drainTimeoutMs,
    ).toBe(5_000);

    expect(
      () =>
        new LotteryEvidenceCaptureWorkerRuntime({
          dependency: harness.dependency,
          orchestrator: harness.orchestrator as unknown as Pick<
            LotteryEvidenceCaptureRecoveryOrchestrator,
            "resolveCurrent"
          >,
          activationStore: harness.activationStore,
          sharedDependencies: harness.sharedDependencies,
          createWorker: vi.fn() as never,
          drainTimeoutMs: -1,
        }),
    ).toThrow(/drainTimeoutMs/);
  });

  it("keeps the current generation when a manual refresh observes the same exact pointer", async () => {
    const pointer = makePointer(1, "one");
    const pair = makePair(pointer);
    const harness = createRuntimeHarness({
      initialPointer: pointer,
      initialResolution: makeResolution(pointer, pair),
    });

    await harness.runtime.start();
    await expect(harness.runtime.refresh()).resolves.toEqual({
      disposition: "unchanged",
      generation: 1,
    });
    expect(harness.orchestrator.resolveCurrent).toHaveBeenCalledTimes(1);
    expect(harness.createdWorkers).toHaveLength(1);
    expect(pair.close).not.toHaveBeenCalled();
    await expect(
      harness.runtime.capture(runtimeRequest, "attempt-unchanged"),
    ).resolves.toBe(resultOne);
  });

  it("does not close a busy old pair after drain timeout and closes it when its lease releases", async () => {
    const pointerOne = makePointer(1, "one");
    const pointerTwo = makePointer(2, "two");
    const pairOne = makePair(pointerOne);
    const pairTwo = makePair(pointerTwo);
    const oldEntered = deferred<void>();
    const oldCapture = deferred<LotteryEvidenceCaptureWorkerResult>();
    const harness = createRuntimeHarness({
      initialPointer: pointerOne,
      initialResolution: makeResolution(pointerOne, pairOne),
      drainTimeoutMs: 10,
      createWorker: (pair) => ({
        capture: async () => {
          if (pair.pairIdentity === pairOne.pairIdentity) {
            oldEntered.resolve();
            return oldCapture.promise;
          }
          return resultTwo;
        },
      }),
    });

    await harness.runtime.start();
    const pendingOldOperation = harness.runtime.capture(
      runtimeRequest,
      "attempt-old",
    );
    await oldEntered.promise;

    harness.setAuthoritativePointer(pointerTwo);
    harness.setNextResolution(makeResolution(pointerTwo, pairTwo));
    await expect(harness.runtime.refresh()).resolves.toEqual({
      disposition: "refreshed-drain-pending",
      generation: 2,
      previousGeneration: 1,
      previousPairClosed: false,
      drainTimeoutMs: 10,
    });

    expect(pairOne.close).not.toHaveBeenCalled();
    expect(harness.runtime.activeGeneration).toBe(2);
    expect(
      harness.warnings.some((message) => /handles remain open/.test(message)),
    ).toBe(true);
    await expect(
      harness.runtime.capture(runtimeRequest, "attempt-new"),
    ).resolves.toBe(resultTwo);

    oldCapture.resolve(resultOne);
    await expect(pendingOldOperation).resolves.toBe(resultOne);
    expect(pairOne.close).toHaveBeenCalledOnce();
    expect(harness.runtime.pendingRetiredGenerations).toEqual([]);
  });

  it("retries a retired refresh pair after final-lease close fails", async () => {
    const pointerOne = makePointer(1, "one");
    const pointerTwo = makePointer(2, "two");
    const pairOneBase = makePair(pointerOne);
    const pairOne = {
      ...pairOneBase,
      close: vi
        .fn()
        .mockImplementationOnce(() => {
          throw new Error("synthetic final-lease close failure");
        })
        .mockImplementation(() => undefined),
    } satisfies LotteryEvidenceCaptureResolvedRecoveryTargetPair;
    const pairTwo = makePair(pointerTwo);
    const oldEntered = deferred<void>();
    const oldCapture = deferred<LotteryEvidenceCaptureWorkerResult>();
    const harness = createRuntimeHarness({
      initialPointer: pointerOne,
      initialResolution: makeResolution(pointerOne, pairOne),
      drainTimeoutMs: 10,
      createWorker: (pair) => ({
        capture:
          pair.pairIdentity === pairOne.pairIdentity
            ? async () => {
                oldEntered.resolve();
                return oldCapture.promise;
              }
            : async () => resultTwo,
      }),
    });

    await harness.runtime.start();
    const pendingOldOperation = harness.runtime.capture(
      runtimeRequest,
      "attempt-final-lease-close-failure",
    );
    await oldEntered.promise;

    harness.setAuthoritativePointer(pointerTwo);
    harness.setNextResolution(makeResolution(pointerTwo, pairTwo));
    await expect(harness.runtime.refresh()).resolves.toEqual({
      disposition: "refreshed-drain-pending",
      generation: 2,
      previousGeneration: 1,
      previousPairClosed: false,
      drainTimeoutMs: 10,
    });

    expect(pairOne.close).not.toHaveBeenCalled();
    expect(harness.runtime.pendingRetiredGenerations).toEqual([1]);

    oldCapture.resolve(resultOne);
    await expect(pendingOldOperation).resolves.toBe(resultOne);

    expect(pairOne.close).toHaveBeenCalledOnce();
    expect(harness.runtime.pendingRetiredGenerations).toEqual([1]);

    await expect(harness.runtime.stop()).resolves.toEqual({
      disposition: "stopped",
    });
    expect(pairOne.close).toHaveBeenCalledTimes(2);
    expect(pairTwo.close).toHaveBeenCalledOnce();
    expect(harness.runtime.pendingRetiredGenerations).toEqual([]);
  });

  it("keeps ledger and immutable object store references stable across generations", async () => {
    const pointerOne = makePointer(1, "one");
    const pointerTwo = makePointer(2, "two");
    const pairOne = makePair(pointerOne);
    const pairTwo = makePair(pointerTwo);
    const harness = createRuntimeHarness({
      initialPointer: pointerOne,
      initialResolution: makeResolution(pointerOne, pairOne),
    });

    await harness.runtime.start();
    harness.setAuthoritativePointer(pointerTwo);
    harness.setNextResolution(makeResolution(pointerTwo, pairTwo));
    await expect(harness.runtime.refresh()).resolves.toMatchObject({
      disposition: "refreshed",
      generation: 2,
      previousGeneration: 1,
      previousPairClosed: true,
    });

    expect(harness.createdWorkers).toHaveLength(2);
    const [firstCall, secondCall] = harness.createdWorkers;
    expect(firstCall.pairIdentity).toBe(pairOne.pairIdentity);
    expect(secondCall.pairIdentity).toBe(pairTwo.pairIdentity);
    expect(firstCall.sharedDependencies).toBe(harness.sharedDependencies);
    expect(secondCall.sharedDependencies).toBe(harness.sharedDependencies);
    expect(firstCall.sharedDependencies.attemptLedger).toBe(
      secondCall.sharedDependencies.attemptLedger,
    );
    expect(firstCall.sharedDependencies.immutableObjectStore).toBe(
      secondCall.sharedDependencies.immutableObjectStore,
    );
    expect(pairOne.close).toHaveBeenCalledOnce();
    expect(pairTwo.close).not.toHaveBeenCalled();
  });

  it("blocks capture and never falls back when the authoritative generation is unresolvable", async () => {
    const pointerOne = makePointer(1, "one");
    const pointerTwo = makePointer(2, "two");
    const pairOne = makePair(pointerOne);
    const harness = createRuntimeHarness({
      initialPointer: pointerOne,
      initialResolution: makeResolution(pointerOne, pairOne),
    });

    await harness.runtime.start();
    harness.setAuthoritativePointer(pointerTwo);
    harness.setNextResolution({
      disposition: "recovery-required",
      reason: "target-pair-unknown",
    });

    await expect(harness.runtime.refresh()).resolves.toEqual({
      disposition: "recovery-required",
      reason: "target-pair-unknown",
    });
    expect(harness.runtime.state).toBe("recovery-required");
    expect(harness.runtime.activeGeneration).toBeNull();
    await expect(
      harness.runtime.capture(runtimeRequest, "attempt-stale"),
    ).rejects.toThrow(/fail-closed/);
    expect(pairOne.close).toHaveBeenCalledOnce();
    expect(harness.createdWorkers).toHaveLength(1);
  });

  it("preserves a busy old generation when refresh fails and closes it only after release", async () => {
    const pointerOne = makePointer(1, "one");
    const pointerTwo = makePointer(2, "two");
    const pairOne = makePair(pointerOne);
    const entered = deferred<void>();
    const operation = deferred<LotteryEvidenceCaptureWorkerResult>();
    const harness = createRuntimeHarness({
      initialPointer: pointerOne,
      initialResolution: makeResolution(pointerOne, pairOne),
      drainTimeoutMs: 10,
      createWorker: () => ({
        capture: async () => {
          entered.resolve();
          return operation.promise;
        },
      }),
    });

    await harness.runtime.start();
    const pending = harness.runtime.capture(runtimeRequest, "attempt-inflight");
    await entered.promise;
    harness.setAuthoritativePointer(pointerTwo);
    harness.setNextResolution({
      disposition: "recovery-required",
      reason: "pointer-resolution-failed",
    });

    await expect(harness.runtime.refresh()).resolves.toMatchObject({
      disposition: "recovery-required",
      reason: "pointer-resolution-failed",
    });
    expect(pairOne.close).not.toHaveBeenCalled();
    expect(
      harness.warnings.some((message) =>
        /fail-closed drain timeout/.test(message),
      ),
    ).toBe(true);
    await expect(
      harness.runtime.capture(runtimeRequest, "attempt-blocked"),
    ).rejects.toThrow(/fail-closed/);

    operation.resolve(resultOne);
    await expect(pending).resolves.toBe(resultOne);
    expect(pairOne.close).toHaveBeenCalledOnce();
  });

  it("rejects same-generation pointer substitution and lower-generation rollback", async () => {
    const pointerOne = makePointer(1, "one");
    const pairOne = makePair(pointerOne);
    const harness = createRuntimeHarness({
      initialPointer: pointerOne,
      initialResolution: makeResolution(pointerOne, pairOne),
    });

    await harness.runtime.start();
    harness.setAuthoritativePointer({
      ...pointerOne,
      activationId: "substituted-without-generation",
    });
    await expect(harness.runtime.refresh()).resolves.toMatchObject({
      disposition: "recovery-required",
      reason: "authoritative-pointer-rollback-or-same-generation-substitution",
    });
    await expect(
      harness.runtime.capture(runtimeRequest, "attempt-substitution"),
    ).rejects.toThrow(/fail-closed/);
    expect(pairOne.close).toHaveBeenCalledOnce();
    expect(harness.orchestrator.resolveCurrent).toHaveBeenCalledTimes(1);

    const pointerTwo = makePointer(2, "two");
    const pairTwo = makePair(pointerTwo);
    const rollbackHarness = createRuntimeHarness({
      initialPointer: pointerTwo,
      initialResolution: makeResolution(pointerTwo, pairTwo),
    });
    await rollbackHarness.runtime.start();
    rollbackHarness.setAuthoritativePointer(pointerOne);
    await expect(rollbackHarness.runtime.refresh()).resolves.toMatchObject({
      disposition: "recovery-required",
      reason: "authoritative-pointer-rollback-or-same-generation-substitution",
    });
    expect(pairTwo.close).toHaveBeenCalledOnce();
  });

  it("closes an uninstalled refresh pair when shutdown races authoritative pointer read-back", async () => {
    const pointerOne = makePointer(1, "one");
    const pointerTwo = makePointer(2, "two");
    const pairOne = makePair(pointerOne);
    const pairTwo = makePair(pointerTwo);
    const pointerReadBackEntered = deferred<void>();
    const pendingPointerRead =
      deferred<LotteryEvidenceCaptureRecoveryLiveStatePointer | null>();
    const candidateCapture = vi.fn(async () => resultTwo);
    const harness = createRuntimeHarness({
      initialPointer: pointerOne,
      initialResolution: makeResolution(pointerOne, pairOne),
      createWorker: (pair) => ({
        capture:
          pair.pairIdentity === pairTwo.pairIdentity
            ? candidateCapture
            : vi.fn(async () => resultOne),
      }),
    });

    await harness.runtime.start();
    harness.setAuthoritativePointer(pointerTwo);
    harness.setNextResolution(makeResolution(pointerTwo, pairTwo));
    harness.activationStore.readCurrent
      .mockResolvedValueOnce(pointerTwo)
      .mockImplementationOnce(() => {
        pointerReadBackEntered.resolve();
        return pendingPointerRead.promise;
      });

    const refreshing = harness.runtime.refresh();
    await pointerReadBackEntered.promise;

    expect(harness.createdWorkers).toHaveLength(2);
    expect(harness.activationStore.readCurrent).toHaveBeenCalledTimes(3);

    const stopping = harness.runtime.stop();
    pendingPointerRead.resolve(pointerTwo);

    await expect(refreshing).resolves.toMatchObject({
      disposition: "recovery-required",
      reason: "refreshed-worker-construction-failed",
      error: "Runtime stopped while the refreshed Worker was being constructed",
    });
    await expect(stopping).resolves.toEqual({ disposition: "stopped" });

    expect(harness.activationStore.readCurrent).toHaveBeenCalledTimes(3);
    expect(harness.orchestrator.resolveCurrent).toHaveBeenCalledTimes(2);
    expect(harness.createdWorkers).toHaveLength(2);
    expect(pairOne.close).toHaveBeenCalledOnce();
    expect(pairTwo.close).toHaveBeenCalledOnce();
    expect(candidateCapture).not.toHaveBeenCalled();
    expect(harness.runtime.state).toBe("closed");
    expect(harness.runtime.activeGeneration).toBeNull();
    expect(harness.runtime.pendingRetiredGenerations).toEqual([]);
    await expect(
      harness.runtime.capture(
        runtimeRequest,
        "attempt-refresh-read-back-stop-race",
      ),
    ).rejects.toThrow(/fail-closed/);
  });
  it("fails refresh closed when the authoritative pointer read-back fails after Worker construction", async () => {
    const pointerOne = makePointer(1, "one");
    const pointerTwo = makePointer(2, "two");
    const pairOne = makePair(pointerOne);
    const pairTwo = makePair(pointerTwo);
    const candidateCapture = vi.fn(async () => resultTwo);
    const harness = createRuntimeHarness({
      initialPointer: pointerOne,
      initialResolution: makeResolution(pointerOne, pairOne),
      createWorker: (pair) => ({
        capture:
          pair.pairIdentity === pairTwo.pairIdentity
            ? candidateCapture
            : vi.fn(async () => resultOne),
      }),
    });

    await harness.runtime.start();
    harness.setAuthoritativePointer(pointerTwo);
    harness.setNextResolution(makeResolution(pointerTwo, pairTwo));
    harness.activationStore.readCurrent
      .mockResolvedValueOnce(pointerTwo)
      .mockRejectedValueOnce(
        new Error("Injected refresh pointer read-back failure"),
      );

    await expect(harness.runtime.refresh()).resolves.toMatchObject({
      disposition: "recovery-required",
      reason: "refreshed-worker-construction-failed",
      error: "Injected refresh pointer read-back failure",
    });

    expect(harness.activationStore.readCurrent).toHaveBeenCalledTimes(3);
    expect(harness.orchestrator.resolveCurrent).toHaveBeenCalledTimes(2);
    expect(harness.createdWorkers).toHaveLength(2);
    expect(harness.runtime.state).toBe("recovery-required");
    expect(harness.runtime.activeGeneration).toBeNull();
    expect(pairOne.close).toHaveBeenCalledOnce();
    expect(pairTwo.close).toHaveBeenCalledOnce();
    await expect(
      harness.runtime.capture(
        runtimeRequest,
        "attempt-refresh-read-back-failure",
      ),
    ).rejects.toThrow(/fail-closed/);
    expect(candidateCapture).not.toHaveBeenCalled();
  });
  it("closes the refresh candidate when shutdown races a rejected pointer read-back", async () => {
    const pointerOne = makePointer(1, "one");
    const pointerTwo = makePointer(2, "two");
    const pairOne = makePair(pointerOne);
    const pairTwo = makePair(pointerTwo);
    let rejectReadBack!: (reason?: unknown) => void;
    const pendingReadBack =
      new Promise<LotteryEvidenceCaptureRecoveryLiveStatePointer | null>(
        (_resolve, reject) => {
          rejectReadBack = reject;
        },
      );
    const candidateCapture = vi.fn(async () => resultTwo);
    const harness = createRuntimeHarness({
      initialPointer: pointerOne,
      initialResolution: makeResolution(pointerOne, pairOne),
      createWorker: (pair) => ({
        capture:
          pair.pairIdentity === pairTwo.pairIdentity
            ? candidateCapture
            : vi.fn(async () => resultOne),
      }),
    });

    await harness.runtime.start();
    harness.setAuthoritativePointer(pointerTwo);
    harness.setNextResolution(makeResolution(pointerTwo, pairTwo));
    harness.activationStore.readCurrent
      .mockResolvedValueOnce(pointerTwo)
      .mockImplementationOnce(() => pendingReadBack);

    const refreshing = harness.runtime.refresh();
    await vi.waitFor(() => {
      expect(harness.activationStore.readCurrent).toHaveBeenCalledTimes(3);
    });

    const stopping = harness.runtime.stop();
    rejectReadBack(
      new Error("Injected refresh pointer read-back failure during shutdown"),
    );

    await expect(refreshing).resolves.toMatchObject({
      disposition: "recovery-required",
      reason: "refreshed-worker-construction-failed",
      error: "Injected refresh pointer read-back failure during shutdown",
    });
    await expect(stopping).resolves.toEqual({ disposition: "stopped" });

    expect(harness.activationStore.readCurrent).toHaveBeenCalledTimes(3);
    expect(harness.orchestrator.resolveCurrent).toHaveBeenCalledTimes(2);
    expect(harness.createdWorkers).toHaveLength(2);
    expect(pairOne.close).toHaveBeenCalledOnce();
    expect(pairTwo.close).toHaveBeenCalledOnce();
    expect(harness.runtime.state).toBe("closed");
    expect(harness.runtime.activeGeneration).toBeNull();
    expect(harness.runtime.pendingRetiredGenerations).toEqual([]);
    expect(candidateCapture).not.toHaveBeenCalled();
    await expect(
      harness.runtime.capture(
        runtimeRequest,
        "attempt-refresh-read-back-reject-stop-race",
      ),
    ).rejects.toThrow(/fail-closed/);
  });
  it("fails closed when shutdown races a rejected refresh recovery resolution", async () => {
    const pointerOne = makePointer(1, "one");
    const pointerTwo = makePointer(2, "two");
    const pairOne = makePair(pointerOne);
    let rejectResolution!: (reason?: unknown) => void;
    const pendingResolution =
      new Promise<LotteryEvidenceCaptureRecoveryStartupResolution>(
        (_resolve, reject) => {
          rejectResolution = reject;
        },
      );
    const harness = createRuntimeHarness({
      initialPointer: pointerOne,
      initialResolution: makeResolution(pointerOne, pairOne),
    });

    await harness.runtime.start();
    harness.orchestrator.resolveCurrent.mockImplementationOnce(
      () => pendingResolution,
    );
    harness.setAuthoritativePointer(pointerTwo);

    const refreshing = harness.runtime.refresh();
    await vi.waitFor(() => {
      expect(harness.orchestrator.resolveCurrent).toHaveBeenCalledTimes(2);
    });

    const stopping = harness.runtime.stop();
    rejectResolution(new Error("Injected refresh recovery resolution failure"));

    await expect(refreshing).resolves.toEqual({
      disposition: "recovery-required",
      reason: "pointer-refresh-resolution-threw",
      error: "Injected refresh recovery resolution failure",
    });
    await expect(stopping).resolves.toEqual({ disposition: "stopped" });

    expect(harness.activationStore.readCurrent).toHaveBeenCalledTimes(2);
    expect(harness.orchestrator.resolveCurrent).toHaveBeenCalledTimes(2);
    expect(harness.createdWorkers).toHaveLength(1);
    expect(pairOne.close).toHaveBeenCalledOnce();
    expect(harness.runtime.state).toBe("closed");
    expect(harness.runtime.activeGeneration).toBeNull();
    expect(harness.runtime.pendingRetiredGenerations).toEqual([]);
    await expect(
      harness.runtime.capture(
        runtimeRequest,
        "attempt-refresh-resolution-reject-stop-race",
      ),
    ).rejects.toThrow(/fail-closed/);
  });
  it("prefers shutdown when refresh recovery resolution returns recovery-required", async () => {
    const pointerOne = makePointer(1, "one");
    const pointerTwo = makePointer(2, "two");
    const pairOne = makePair(pointerOne);
    const pendingResolution =
      deferred<LotteryEvidenceCaptureRecoveryStartupResolution>();
    const harness = createRuntimeHarness({
      initialPointer: pointerOne,
      initialResolution: makeResolution(pointerOne, pairOne),
    });

    await harness.runtime.start();
    harness.orchestrator.resolveCurrent.mockImplementationOnce(
      () => pendingResolution.promise,
    );
    harness.setAuthoritativePointer(pointerTwo);

    const refreshing = harness.runtime.refresh();
    await vi.waitFor(() => {
      expect(harness.orchestrator.resolveCurrent).toHaveBeenCalledTimes(2);
    });

    const stopping = harness.runtime.stop();
    pendingResolution.resolve({
      disposition: "recovery-required",
      reason: "Injected recovery verification failure",
    });

    await expect(refreshing).resolves.toEqual({
      disposition: "recovery-required",
      reason: "runtime-closed-during-refresh",
    });
    await expect(stopping).resolves.toEqual({ disposition: "stopped" });

    expect(harness.activationStore.readCurrent).toHaveBeenCalledTimes(2);
    expect(harness.orchestrator.resolveCurrent).toHaveBeenCalledTimes(2);
    expect(harness.createdWorkers).toHaveLength(1);
    expect(pairOne.close).toHaveBeenCalledOnce();
    expect(harness.runtime.state).toBe("closed");
    expect(harness.runtime.activeGeneration).toBeNull();
    expect(harness.runtime.pendingRetiredGenerations).toEqual([]);
    await expect(
      harness.runtime.capture(
        runtimeRequest,
        "attempt-refresh-recovery-required-stop-race",
      ),
    ).rejects.toThrow(/fail-closed/);
  });
  it("closes a resolved refresh pair when shutdown races recovery resolution", async () => {
    const pointerOne = makePointer(1, "one");
    const pointerTwo = makePointer(2, "two");
    const pairOne = makePair(pointerOne);
    const pairTwo = makePair(pointerTwo);
    const pendingResolution =
      deferred<LotteryEvidenceCaptureRecoveryStartupResolution>();
    const harness = createRuntimeHarness({
      initialPointer: pointerOne,
      initialResolution: makeResolution(pointerOne, pairOne),
    });

    await harness.runtime.start();
    harness.orchestrator.resolveCurrent.mockImplementationOnce(
      () => pendingResolution.promise,
    );
    harness.setAuthoritativePointer(pointerTwo);

    const refreshing = harness.runtime.refresh();
    await vi.waitFor(() => {
      expect(harness.orchestrator.resolveCurrent).toHaveBeenCalledTimes(2);
    });

    const stopping = harness.runtime.stop();
    pendingResolution.resolve(makeResolution(pointerTwo, pairTwo));

    await expect(refreshing).resolves.toEqual({
      disposition: "recovery-required",
      reason: "runtime-closed-during-refresh",
    });
    await expect(stopping).resolves.toEqual({ disposition: "stopped" });

    expect(harness.activationStore.readCurrent).toHaveBeenCalledTimes(2);
    expect(harness.orchestrator.resolveCurrent).toHaveBeenCalledTimes(2);
    expect(harness.createdWorkers).toHaveLength(1);
    expect(pairOne.close).toHaveBeenCalledOnce();
    expect(pairTwo.close).toHaveBeenCalledOnce();
    expect(harness.runtime.state).toBe("closed");
    expect(harness.runtime.activeGeneration).toBeNull();
    await expect(
      harness.runtime.capture(
        runtimeRequest,
        "attempt-refresh-resolution-stop-race",
      ),
    ).rejects.toThrow(/fail-closed/);
  });
  it("closes an uninstalled refresh pair when shutdown races Worker construction", async () => {
    const pointerOne = makePointer(1, "one");
    const pointerTwo = makePointer(2, "two");
    const pairOne = makePair(pointerOne);
    const pairTwo = makePair(pointerTwo);
    const factoryEntered = deferred<void>();
    const pendingWorker = deferred<{
      capture(
        requestValue: unknown,
        captureAttemptId: string,
      ): Promise<LotteryEvidenceCaptureWorkerResult>;
    }>();
    const candidateCapture = vi.fn(async () => resultTwo);
    const harness = createRuntimeHarness({
      initialPointer: pointerOne,
      initialResolution: makeResolution(pointerOne, pairOne),
      createWorker: (pair) => {
        if (pair.pairIdentity === pairTwo.pairIdentity) {
          factoryEntered.resolve();
          return pendingWorker.promise;
        }
        return { capture: vi.fn(async () => resultOne) };
      },
    });

    await harness.runtime.start();
    harness.setAuthoritativePointer(pointerTwo);
    harness.setNextResolution(makeResolution(pointerTwo, pairTwo));

    const refreshing = harness.runtime.refresh();
    await factoryEntered.promise;
    const stopping = harness.runtime.stop();
    pendingWorker.resolve({ capture: candidateCapture });

    await expect(refreshing).resolves.toEqual({
      disposition: "recovery-required",
      reason: "refreshed-worker-construction-failed",
      error: "Runtime stopped while the refreshed Worker was being constructed",
    });
    await expect(stopping).resolves.toEqual({ disposition: "stopped" });

    expect(harness.createdWorkers).toHaveLength(2);
    expect(harness.activationStore.readCurrent).toHaveBeenCalledTimes(3);
    expect(pairOne.close).toHaveBeenCalledOnce();
    expect(pairTwo.close).toHaveBeenCalledOnce();
    expect(harness.runtime.state).toBe("closed");
    expect(harness.runtime.activeGeneration).toBeNull();
    await expect(
      harness.runtime.capture(runtimeRequest, "attempt-refresh-stop-race"),
    ).rejects.toThrow(/fail-closed/);
    expect(candidateCapture).not.toHaveBeenCalled();
  });
  it("retries a failed candidate construction only against the same authoritative generation", async () => {
    const pointerOne = makePointer(1, "one");
    const pointerTwo = makePointer(2, "two");
    const pairOne = makePair(pointerOne);
    const pairTwo = makePair(pointerTwo);
    const pairTwoRetry = makePair(pointerTwo, "pair-2-retry");
    let factoryCall = 0;
    const harness = createRuntimeHarness({
      initialPointer: pointerOne,
      initialResolution: makeResolution(pointerOne, pairOne),
      createWorker: () => {
        factoryCall += 1;
        if (factoryCall === 2)
          throw new Error("synthetic construction failure");
        return { capture: async () => resultOne };
      },
    });

    await harness.runtime.start();
    harness.setAuthoritativePointer(pointerTwo);
    harness.setNextResolution(makeResolution(pointerTwo, pairTwo));
    await expect(harness.runtime.refresh()).resolves.toMatchObject({
      disposition: "recovery-required",
      reason: "refreshed-worker-construction-failed",
    });
    expect(pairOne.close).toHaveBeenCalledOnce();
    expect(pairTwo.close).toHaveBeenCalledOnce();
    await expect(
      harness.runtime.capture(runtimeRequest, "attempt-no-fallback"),
    ).rejects.toThrow(/fail-closed/);

    // Manual retry is permitted only because the same authoritative pointer is
    // still current; it must resolve and verify the pair again before admission.
    harness.setNextResolution(makeResolution(pointerTwo, pairTwoRetry));
    await expect(harness.runtime.refresh()).resolves.toEqual({
      disposition: "recovered",
      generation: 2,
    });
    await expect(
      harness.runtime.capture(runtimeRequest, "attempt-recovered"),
    ).resolves.toBe(resultOne);
  });

  it("retains and retries an uninstalled refresh pair when candidate close fails", async () => {
    const pointerOne = makePointer(1, "one");
    const pointerTwo = makePointer(2, "two");
    const pairOne = makePair(pointerOne);
    const pairTwoBase = makePair(pointerTwo);
    const pairTwo = {
      ...pairTwoBase,
      close: vi
        .fn()
        .mockImplementationOnce(() => {
          throw new Error("synthetic refresh candidate close failure");
        })
        .mockImplementation(() => undefined),
    } satisfies LotteryEvidenceCaptureResolvedRecoveryTargetPair;
    const harness = createRuntimeHarness({
      initialPointer: pointerOne,
      initialResolution: makeResolution(pointerOne, pairOne),
      createWorker: (pair) => {
        if (pair.pairIdentity === pairTwo.pairIdentity) {
          throw new Error("synthetic refresh Worker construction failure");
        }
        return { capture: async () => resultOne };
      },
    });

    await harness.runtime.start();
    harness.setAuthoritativePointer(pointerTwo);
    harness.setNextResolution(makeResolution(pointerTwo, pairTwo));

    await expect(harness.runtime.refresh()).resolves.toMatchObject({
      disposition: "recovery-required",
      reason: "refreshed-worker-construction-failed",
    });
    expect(pairOne.close).toHaveBeenCalledOnce();
    expect(pairTwo.close).toHaveBeenCalledOnce();
    expect(harness.runtime.state).toBe("recovery-required");

    await expect(harness.runtime.stop()).resolves.toEqual({
      disposition: "stopped",
    });
    expect(pairTwo.close).toHaveBeenCalledTimes(2);
  });

  it("rejects a stale candidate when the pointer changes during Worker construction", async () => {
    const pointerOne = makePointer(1, "one");
    const pointerTwo = makePointer(2, "two");
    const pointerThree = makePointer(3, "three");
    const pairOne = makePair(pointerOne);
    const pairTwo = makePair(pointerTwo);
    const factoryEntered = deferred<void>();
    const pendingWorker = deferred<{
      capture(
        requestValue: unknown,
        captureAttemptId: string,
      ): Promise<LotteryEvidenceCaptureWorkerResult>;
    }>();
    const harness = createRuntimeHarness({
      initialPointer: pointerOne,
      initialResolution: makeResolution(pointerOne, pairOne),
      createWorker: (pair) => {
        if (pair.pairIdentity === pairTwo.pairIdentity) {
          factoryEntered.resolve();
          return pendingWorker.promise;
        }
        return { capture: async () => resultOne };
      },
    });

    await harness.runtime.start();
    harness.setAuthoritativePointer(pointerTwo);
    harness.setNextResolution(makeResolution(pointerTwo, pairTwo));
    const refreshing = harness.runtime.refresh();
    await factoryEntered.promise;

    harness.setAuthoritativePointer(pointerThree);
    pendingWorker.resolve({ capture: async () => resultTwo });
    await expect(refreshing).resolves.toMatchObject({
      disposition: "recovery-required",
      reason: "refreshed-worker-construction-failed",
    });
    expect(pairOne.close).toHaveBeenCalledOnce();
    expect(pairTwo.close).toHaveBeenCalledOnce();
    expect(harness.runtime.activeGeneration).toBeNull();
    await expect(
      harness.runtime.capture(runtimeRequest, "attempt-stale-refresh"),
    ).rejects.toThrow(/fail-closed/);
  });

  it("coalesces concurrent stop calls when retired pair close fails", async () => {
    const pointer = makePointer(1, "concurrent-stop-close-failure");
    const pairBase = makePair(pointer);
    const pair = {
      ...pairBase,
      close: vi
        .fn()
        .mockImplementationOnce(() => {
          throw new Error("synthetic concurrent close failure 1");
        })
        .mockImplementationOnce(() => {
          throw new Error("synthetic concurrent close failure 2");
        })
        .mockImplementation(() => undefined),
    } satisfies LotteryEvidenceCaptureResolvedRecoveryTargetPair;
    const harness = createRuntimeHarness({
      initialPointer: pointer,
      initialResolution: makeResolution(pointer, pair),
    });

    await harness.runtime.start();

    const firstStop = harness.runtime.stop();
    const secondStop = harness.runtime.stop();
    expect(secondStop).toBe(firstStop);

    const expectedPending = {
      disposition: "drain-pending",
      pendingGenerations: [1],
      drainTimeoutMs: 5_000,
    } as const;
    await expect(Promise.all([firstStop, secondStop])).resolves.toEqual([
      expectedPending,
      expectedPending,
    ]);
    expect(pair.close).toHaveBeenCalledTimes(2);
    expect(harness.runtime.pendingRetiredGenerations).toEqual([1]);

    await expect(harness.runtime.stop()).resolves.toEqual({
      disposition: "stopped",
    });
    expect(pair.close).toHaveBeenCalledTimes(3);
    expect(harness.runtime.pendingRetiredGenerations).toEqual([]);
  });
  it("retries a failed stop close without dropping the retired generation", async () => {
    const pointer = makePointer(1, "stop-close-retry");
    const pairBase = makePair(pointer);
    const pair = {
      ...pairBase,
      close: vi
        .fn()
        .mockImplementationOnce(() => {
          throw new Error("synthetic stop close failure 1");
        })
        .mockImplementationOnce(() => {
          throw new Error("synthetic stop close failure 2");
        })
        .mockImplementation(() => undefined),
    } satisfies LotteryEvidenceCaptureResolvedRecoveryTargetPair;
    const harness = createRuntimeHarness({
      initialPointer: pointer,
      initialResolution: makeResolution(pointer, pair),
    });

    await harness.runtime.start();

    await expect(harness.runtime.stop()).resolves.toEqual({
      disposition: "drain-pending",
      pendingGenerations: [1],
      drainTimeoutMs: 5_000,
    });
    expect(pair.close).toHaveBeenCalledTimes(2);
    expect(harness.runtime.pendingRetiredGenerations).toEqual([1]);
    expect(harness.runtime.state).toBe("closed");

    await expect(harness.runtime.stop()).resolves.toEqual({
      disposition: "stopped",
    });
    expect(pair.close).toHaveBeenCalledTimes(3);
    expect(harness.runtime.pendingRetiredGenerations).toEqual([]);
  });
  it("surfaces close failures and retries cleanup without deleting the retired pair", async () => {
    const pointerOne = makePointer(1, "one");
    const pointerTwo = makePointer(2, "two");
    const pairOneBase = makePair(pointerOne);
    const pairOne = {
      ...pairOneBase,
      close: vi
        .fn()
        .mockImplementationOnce(() => {
          throw new Error("synthetic close failure 1");
        })
        .mockImplementationOnce(() => {
          throw new Error("synthetic close failure 2");
        })
        .mockImplementation(() => undefined),
    } satisfies LotteryEvidenceCaptureResolvedRecoveryTargetPair;
    const pairTwo = makePair(pointerTwo);
    const harness = createRuntimeHarness({
      initialPointer: pointerOne,
      initialResolution: makeResolution(pointerOne, pairOne),
    });

    await harness.runtime.start();
    harness.setAuthoritativePointer(pointerTwo);
    harness.setNextResolution(makeResolution(pointerTwo, pairTwo));
    await expect(harness.runtime.refresh()).resolves.toMatchObject({
      disposition: "refreshed-close-failed",
      generation: 2,
      previousGeneration: 1,
      previousPairClosed: false,
    });
    expect(pairOne.close).toHaveBeenCalledTimes(2);
    expect(harness.runtime.pendingRetiredGenerations).toEqual([1]);

    await expect(harness.runtime.stop()).resolves.toEqual({
      disposition: "stopped",
    });
    expect(pairOne.close).toHaveBeenCalledTimes(3);
    expect(pairTwo.close).toHaveBeenCalledOnce();
    expect(harness.runtime.pendingRetiredGenerations).toEqual([]);
  });

  it("coalesces concurrent manual refresh calls", async () => {
    const pointer = makePointer(1, "one");
    const pair = makePair(pointer);
    const harness = createRuntimeHarness({
      initialPointer: pointer,
      initialResolution: makeResolution(pointer, pair),
    });

    await harness.runtime.start();
    const first = harness.runtime.refresh();
    const second = harness.runtime.refresh();
    expect(second).toBe(first);
    await expect(first).resolves.toEqual({
      disposition: "unchanged",
      generation: 1,
    });
  });

  it("coalesces shutdown with an unchanged refresh pointer read", async () => {
    const pointer = makePointer(1, "refresh-stop-read");
    const pair = makePair(pointer);
    const pendingPointer =
      deferred<LotteryEvidenceCaptureRecoveryLiveStatePointer | null>();
    const harness = createRuntimeHarness({
      initialPointer: pointer,
      initialResolution: makeResolution(pointer, pair),
    });

    await harness.runtime.start();
    harness.activationStore.readCurrent.mockImplementationOnce(
      () => pendingPointer.promise,
    );

    const refreshing = harness.runtime.refresh();
    await vi.waitFor(() => {
      expect(harness.activationStore.readCurrent).toHaveBeenCalledTimes(2);
    });

    const stopping = harness.runtime.stop();
    pendingPointer.resolve(pointer);

    await expect(refreshing).resolves.toEqual({
      disposition: "recovery-required",
      reason: "runtime-closed",
    });
    await expect(stopping).resolves.toEqual({ disposition: "stopped" });

    expect(harness.activationStore.readCurrent).toHaveBeenCalledTimes(2);
    expect(harness.orchestrator.resolveCurrent).toHaveBeenCalledTimes(1);
    expect(harness.createdWorkers).toHaveLength(1);
    expect(pair.close).toHaveBeenCalledOnce();
    expect(harness.runtime.state).toBe("closed");
    expect(harness.runtime.activeGeneration).toBeNull();
    expect(harness.runtime.pendingRetiredGenerations).toEqual([]);
    await expect(
      harness.runtime.capture(runtimeRequest, "attempt-after-refresh-stop"),
    ).rejects.toThrow(/fail-closed/);
  });
  it("fails closed when shutdown races a failed refresh pointer read", async () => {
    const pointer = makePointer(1, "refresh-read-stop-failure");
    const pair = makePair(pointer);
    let rejectPointerRead!: (reason?: unknown) => void;
    const harness = createRuntimeHarness({
      initialPointer: pointer,
      initialResolution: makeResolution(pointer, pair),
    });

    await harness.runtime.start();
    harness.activationStore.readCurrent.mockImplementationOnce(
      () =>
        new Promise<LotteryEvidenceCaptureRecoveryLiveStatePointer | null>(
          (_resolve, reject) => {
            rejectPointerRead = reject;
          },
        ),
    );

    const refreshing = harness.runtime.refresh();
    await vi.waitFor(() => {
      expect(harness.activationStore.readCurrent).toHaveBeenCalledTimes(2);
    });

    const stopping = harness.runtime.stop();
    rejectPointerRead(new Error("Injected refresh pointer read failure"));

    await expect(refreshing).resolves.toMatchObject({
      disposition: "recovery-required",
      reason: "authoritative-pointer-read-failed",
      error: "Injected refresh pointer read failure",
    });
    await expect(stopping).resolves.toEqual({ disposition: "stopped" });

    expect(harness.activationStore.readCurrent).toHaveBeenCalledTimes(2);
    expect(harness.orchestrator.resolveCurrent).toHaveBeenCalledTimes(1);
    expect(harness.createdWorkers).toHaveLength(1);
    expect(pair.close).toHaveBeenCalledOnce();
    expect(harness.runtime.state).toBe("closed");
    expect(harness.runtime.activeGeneration).toBeNull();
    expect(harness.runtime.pendingRetiredGenerations).toEqual([]);
    await expect(
      harness.runtime.capture(
        runtimeRequest,
        "attempt-after-failed-refresh-stop",
      ),
    ).rejects.toThrow(/fail-closed/);
  });
  it("stops a changed-pointer refresh before recovery resolution when shutdown races the pointer read", async () => {
    const pointerOne = makePointer(1, "refresh-stop-changed-read-one");
    const pointerTwo = makePointer(2, "refresh-stop-changed-read-two");
    const pairOne = makePair(pointerOne);
    const pairTwo = makePair(pointerTwo);
    const pendingPointer =
      deferred<LotteryEvidenceCaptureRecoveryLiveStatePointer | null>();
    const harness = createRuntimeHarness({
      initialPointer: pointerOne,
      initialResolution: makeResolution(pointerOne, pairOne),
    });

    await harness.runtime.start();
    harness.activationStore.readCurrent.mockImplementationOnce(
      () => pendingPointer.promise,
    );
    harness.setAuthoritativePointer(pointerTwo);

    const refreshing = harness.runtime.refresh();
    await vi.waitFor(() => {
      expect(harness.activationStore.readCurrent).toHaveBeenCalledTimes(2);
    });

    const stopping = harness.runtime.stop();
    pendingPointer.resolve(pointerTwo);

    await expect(refreshing).resolves.toEqual({
      disposition: "recovery-required",
      reason: "runtime-closed",
    });
    await expect(stopping).resolves.toEqual({ disposition: "stopped" });

    expect(harness.orchestrator.resolveCurrent).toHaveBeenCalledOnce();
    expect(harness.createWorker).toHaveBeenCalledOnce();
    expect(pairOne.close).toHaveBeenCalledOnce();
    expect(pairTwo.close).not.toHaveBeenCalled();
    expect(harness.runtime.state).toBe("closed");
    expect(harness.runtime.activeGeneration).toBeNull();
    expect(harness.runtime.pendingRetiredGenerations).toEqual([]);
    await expect(
      harness.runtime.capture(
        runtimeRequest,
        "attempt-after-changed-read-stop",
      ),
    ).rejects.toThrow(/fail-closed/);
  });
  it("keeps admission blocked when shutdown races refresh drain completion", async () => {
    const pointerOne = makePointer(1, "one");
    const pointerTwo = makePointer(2, "two");
    const pairOne = makePair(pointerOne);
    const pairTwo = makePair(pointerTwo);
    const oldEntered = deferred<void>();
    const oldCapture = deferred<LotteryEvidenceCaptureWorkerResult>();
    const candidateCapture = vi.fn(async () => resultTwo);
    const harness = createRuntimeHarness({
      initialPointer: pointerOne,
      initialResolution: makeResolution(pointerOne, pairOne),
      createWorker: (pair) => ({
        capture:
          pair.pairIdentity === pairOne.pairIdentity
            ? async () => {
                oldEntered.resolve();
                return oldCapture.promise;
              }
            : candidateCapture,
      }),
    });

    await harness.runtime.start();
    const pendingOldCapture = harness.runtime.capture(
      runtimeRequest,
      "attempt-refresh-drain-stop-race",
    );
    await oldEntered.promise;

    harness.setAuthoritativePointer(pointerTwo);
    harness.setNextResolution(makeResolution(pointerTwo, pairTwo));
    const refreshing = harness.runtime.refresh();

    await vi.waitFor(() => {
      expect(harness.runtime.activeGeneration).toBe(2);
    });
    expect(pairOne.close).not.toHaveBeenCalled();
    expect(pairTwo.close).not.toHaveBeenCalled();

    const stopping = harness.runtime.stop();

    await expect(
      harness.runtime.capture(runtimeRequest, "attempt-after-stop-request"),
    ).rejects.toThrow(/fail-closed/);
    expect(candidateCapture).not.toHaveBeenCalled();

    oldCapture.resolve(resultOne);
    await expect(pendingOldCapture).resolves.toBe(resultOne);
    await expect(refreshing).resolves.toEqual({
      disposition: "refreshed",
      generation: 2,
      previousGeneration: 1,
      previousPairClosed: true,
    });
    await expect(stopping).resolves.toEqual({ disposition: "stopped" });

    expect(pairOne.close).toHaveBeenCalledOnce();
    expect(pairTwo.close).toHaveBeenCalledOnce();
    expect(harness.runtime.state).toBe("closed");
    expect(harness.runtime.activeGeneration).toBeNull();
    expect(candidateCapture).not.toHaveBeenCalled();
    await expect(
      harness.runtime.capture(runtimeRequest, "attempt-after-stop-completion"),
    ).rejects.toThrow(/fail-closed/);
  });
  it("preserves the retired refresh pair when shutdown reaches the drain deadline", async () => {
    const pointerOne = makePointer(1, "one");
    const pointerTwo = makePointer(2, "two");
    const pairOne = makePair(pointerOne);
    const pairTwo = makePair(pointerTwo);
    const oldEntered = deferred<void>();
    const oldCapture = deferred<LotteryEvidenceCaptureWorkerResult>();
    const candidateCapture = vi.fn(async () => resultTwo);
    const harness = createRuntimeHarness({
      initialPointer: pointerOne,
      initialResolution: makeResolution(pointerOne, pairOne),
      drainTimeoutMs: 40,
      createWorker: (pair) => ({
        capture:
          pair.pairIdentity === pairOne.pairIdentity
            ? async () => {
                oldEntered.resolve();
                return oldCapture.promise;
              }
            : candidateCapture,
      }),
    });

    await harness.runtime.start();
    const pendingOldCapture = harness.runtime.capture(
      runtimeRequest,
      "attempt-refresh-drain-timeout-stop-race",
    );
    await oldEntered.promise;

    harness.setAuthoritativePointer(pointerTwo);
    harness.setNextResolution(makeResolution(pointerTwo, pairTwo));
    const refreshing = harness.runtime.refresh();

    await vi.waitFor(() => {
      expect(harness.runtime.activeGeneration).toBe(2);
    });
    const stopping = harness.runtime.stop();

    await expect(
      harness.runtime.capture(runtimeRequest, "attempt-after-stop-request"),
    ).rejects.toThrow(/fail-closed/);

    await expect(refreshing).resolves.toEqual({
      disposition: "refreshed-drain-pending",
      generation: 2,
      previousGeneration: 1,
      previousPairClosed: false,
      drainTimeoutMs: 40,
    });
    await expect(stopping).resolves.toEqual({
      disposition: "drain-pending",
      pendingGenerations: [1],
      drainTimeoutMs: 40,
    });

    expect(pairOne.close).not.toHaveBeenCalled();
    expect(pairTwo.close).toHaveBeenCalledOnce();
    expect(harness.runtime.pendingRetiredGenerations).toEqual([1]);
    expect(harness.runtime.state).toBe("closed");
    expect(harness.runtime.activeGeneration).toBeNull();
    expect(candidateCapture).not.toHaveBeenCalled();

    oldCapture.resolve(resultOne);
    await expect(pendingOldCapture).resolves.toBe(resultOne);

    expect(pairOne.close).toHaveBeenCalledOnce();
    expect(pairTwo.close).toHaveBeenCalledOnce();
    expect(harness.runtime.pendingRetiredGenerations).toEqual([]);
    await expect(
      harness.runtime.capture(runtimeRequest, "attempt-after-drain-release"),
    ).rejects.toThrow(/fail-closed/);
  });
  it("coalesces concurrent stop calls while a generation lease is active", async () => {
    const pointer = makePointer(1, "concurrent-stop");
    const pair = makePair(pointer);
    const entered = deferred<void>();
    const operation = deferred<LotteryEvidenceCaptureWorkerResult>();
    const harness = createRuntimeHarness({
      initialPointer: pointer,
      initialResolution: makeResolution(pointer, pair),
      drainTimeoutMs: 5_000,
      createWorker: () => ({
        capture: async () => {
          entered.resolve();
          return operation.promise;
        },
      }),
    });

    await harness.runtime.start();
    const pendingCapture = harness.runtime.capture(
      runtimeRequest,
      "attempt-concurrent-stop",
    );
    await entered.promise;

    const firstStop = harness.runtime.stop();
    const secondStop = harness.runtime.stop();

    expect(secondStop).toBe(firstStop);
    expect(harness.runtime.state).toBe("closed");
    expect(pair.close).not.toHaveBeenCalled();
    await expect(
      harness.runtime.capture(runtimeRequest, "attempt-after-concurrent-stop"),
    ).rejects.toThrow(/fail-closed/);

    operation.resolve(resultOne);
    await expect(pendingCapture).resolves.toBe(resultOne);
    await expect(Promise.all([firstStop, secondStop])).resolves.toEqual([
      { disposition: "stopped" },
      { disposition: "stopped" },
    ]);

    expect(pair.close).toHaveBeenCalledOnce();
    expect(harness.runtime.state).toBe("closed");
    expect(harness.runtime.pendingRetiredGenerations).toEqual([]);
  });
  it("does not force-close a busy pair when stop reaches the drain deadline", async () => {
    const pointer = makePointer(1, "one");
    const pair = makePair(pointer);
    const entered = deferred<void>();
    const operation = deferred<LotteryEvidenceCaptureWorkerResult>();
    const harness = createRuntimeHarness({
      initialPointer: pointer,
      initialResolution: makeResolution(pointer, pair),
      drainTimeoutMs: 10,
      createWorker: () => ({
        capture: async () => {
          entered.resolve();
          return operation.promise;
        },
      }),
    });

    await harness.runtime.start();
    const pending = harness.runtime.capture(runtimeRequest, "attempt-shutdown");
    await entered.promise;
    expect(harness.dependency.coordinator.getStatus().activeLeaseCount).toBe(1);
    await expect(harness.runtime.stop()).resolves.toEqual({
      disposition: "drain-pending",
      pendingGenerations: [1],
      drainTimeoutMs: 10,
    });
    expect(harness.dependency.coordinator.getStatus().activeLeaseCount).toBe(1);
    expect(pair.close).not.toHaveBeenCalled();
    await expect(
      harness.runtime.capture(runtimeRequest, "attempt-after-stop"),
    ).rejects.toThrow(/fail-closed/);

    operation.resolve(resultOne);
    await expect(pending).resolves.toBe(resultOne);
    expect(harness.dependency.coordinator.getStatus().activeLeaseCount).toBe(0);
    expect(pair.close).toHaveBeenCalledOnce();
    expect(harness.runtime.state).toBe("closed");
  });
});
