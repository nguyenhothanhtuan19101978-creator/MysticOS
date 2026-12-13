import { generateKeyPairSync } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { existsSync, linkSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createLotteryEvidenceCaptureAuditCheckpointArchiveRecord } from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import {
  createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
  type LotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
} from "./LotteryEvidenceCaptureAuditCheckpointArchiveChain.js";
import {
  parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
  serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
} from "./LotteryEvidenceCaptureAuditCheckpointArchiveStore.js";
import { createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement } from "./LotteryEvidenceCaptureIndependentRecoveryAnchor.js";
import {
  createLotteryEvidenceCaptureRecoverySnapshot,
  serializeLotteryEvidenceCaptureRecoverySnapshot,
} from "./LotteryEvidenceCaptureRecoverySnapshot.js";
import { SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider } from "./SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.js";
import { SqliteLotteryEvidenceCaptureAuditSink } from "./SqliteLotteryEvidenceCaptureAuditSink.js";
import { SqliteLotteryEvidenceCaptureRecoveryActivationStore } from "./SqliteLotteryEvidenceCaptureRecoveryActivationStore.js";
import { openLotteryEvidenceCaptureQuiescenceHost } from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";
import {
  exportLotteryEvidenceCaptureSqliteRecoverySnapshot,
  restoreLotteryEvidenceCaptureSqliteRecoverySnapshot,
  type LotteryEvidenceCaptureSqliteRecoveryTrust,
} from "./LotteryEvidenceCaptureSqliteRecovery.js";
import {
  LotteryEvidenceCaptureRecoveryTargetPairFactory,
  type LotteryEvidenceCaptureRecoveryTargetPair,
} from "./LotteryEvidenceCaptureRecoveryTargetPairFactory.js";
import {
  LotteryEvidenceCaptureRecoveryTargetPairResolver,
  type LotteryEvidenceCaptureRecoveryTargetPairResolverContract,
} from "./LotteryEvidenceCaptureRecoveryTargetPairResolver.js";
import { LotteryEvidenceCaptureRecoveryOrchestrator } from "./LotteryEvidenceCaptureRecoveryOrchestrator.js";
import type {
  LotteryEvidenceCaptureRecoveryActivationStore,
  LotteryEvidenceCaptureRecoveryLiveStatePointer,
} from "./LotteryEvidenceCaptureRecoveryActivation.js";
import type { LotteryEvidenceCaptureRecoveryOrchestratorOptions } from "./LotteryEvidenceCaptureRecoveryOrchestrator.js";
import type { LotteryEvidenceCaptureAttemptLedger } from "./LotteryEvidenceCaptureAttemptLedger.js";
import type {
  LotteryEvidenceCaptureImmutableStore,
  LotteryEvidenceCaptureWorkerResult,
} from "./LotteryEvidenceCaptureWorker.js";
import type { LotteryEvidenceCaptureRequest } from "../../src/features/mystic-number-lab/contracts/LotteryEvidenceCaptureContracts.js";
import { LotteryEvidenceCaptureWorkerRuntime } from "./LotteryEvidenceCaptureWorkerRuntime.js";

const roots: string[] = [];
const cleanups: Array<() => void> = [];
const createdAt = "2026-12-05T10:00:00.000Z";
const eventOccurredAt = "2026-12-05T09:00:00.000Z";

const runtimeRequest: LotteryEvidenceCaptureRequest = {
  schemaVersion: 1,
  requestId: "runtime-integration-request-001",
  sourceId: "runtime-integration-source-001",
  publisherId: "runtime-integration-publisher-001",
  authority: "official_issuer",
  sourceUrl: "https://lottery.example.vn/runtime-integration.pdf",
  requestedBy: "runtime-synthetic-integration",
  requestedAt: "2026-12-05T10:00:00.000Z",
  purpose: "Synthetic SQLite runtime integration",
  targetType: "draw_result",
  targetId: "runtime-integration-target-001",
  expectedMediaTypes: ["application/pdf"],
};

const syntheticEvent = {
  idempotencyKey: "capture-recovery-e2e-001",
  eventType: "lottery.evidence_capture.stored" as const,
  occurredAt: eventOccurredAt,
  requestId: "request-recovery-e2e-001",
  captureId: "capture-recovery-e2e-001",
  sourceRecordId: "sha256-" + "a".repeat(64),
  contentHash: "sha256:" + "a".repeat(64),
  storageKey: "sha256/aa/" + "a".repeat(64),
  manifest: {
    schemaVersion: 1 as const,
    captureId: "capture-recovery-e2e-001",
    requestId: "request-recovery-e2e-001",
    sourceId: "source-recovery-e2e-001",
    sourceRecordId: "sha256-" + "a".repeat(64),
    publisherId: "publisher-recovery-e2e-001",
    declaredAuthority: "official_issuer" as const,
    requestedUrl: "https://lottery.example.vn/synthetic-recovery-e2e.pdf",
    finalUrl: "https://lottery.example.vn/synthetic-recovery-e2e.pdf",
    redirectChain: [] as string[],
    capturedAt: eventOccurredAt,
    httpStatus: 200,
    mediaType: "application/pdf",
    contentLengthBytes: 12,
    contentHash: "sha256:" + "a".repeat(64),
    captureWorkerVersion: "synthetic-recovery-e2e",
    capturePolicyVersion: "synthetic-recovery-policy",
    reviewStatus: "pending_review" as const,
  },
};

afterEach(() => {
  vi.restoreAllMocks();
  for (const cleanup of cleanups.splice(0).reverse()) {
    try {
      cleanup();
    } catch {
      /* cleanup must not hide the test result */
    }
  }
  for (const root of roots.splice(0)) {
    rmSync(root, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 100,
    });
  }
});

function rememberClosable(value: { close(): void }): void {
  cleanups.push(() => {
    try {
      value.close();
    } catch {
      /* already closed or deliberately abandoned */
    }
  });
}

async function createSignedSnapshot(rootDirectory: string): Promise<{
  readonly snapshot: Awaited<
    ReturnType<typeof exportLotteryEvidenceCaptureSqliteRecoverySnapshot>
  >;
  readonly trust: LotteryEvidenceCaptureSqliteRecoveryTrust;
}> {
  const sourceDirectory = join(rootDirectory, "synthetic-source");
  mkdirSync(sourceDirectory, { recursive: true });
  const archiveKeys = generateKeyPairSync("ed25519");
  const anchorKeys = generateKeyPairSync("ed25519");

  const archiveTrustedKeys = {
    async resolve(keyId: string, keyVersion: number) {
      return keyId === "synthetic-recovery-archive" && keyVersion === 1
        ? { publicKey: archiveKeys.publicKey, status: "trusted" as const }
        : null;
    },
  };
  const sourceQuiescenceHost = openLotteryEvidenceCaptureQuiescenceHost({
    databasePath: join(rootDirectory, "source-quiescence.sqlite"),
  });

  const anchorTrustedKeys = {
    async resolve(keyId: string, keyVersion: number) {
      return keyId === "synthetic-recovery-anchor" && keyVersion === 1
        ? { publicKey: anchorKeys.publicKey, status: "trusted" as const }
        : null;
    },
  };

  const audit = new SqliteLotteryEvidenceCaptureAuditSink(
    join(sourceDirectory, "audit.sqlite"),
    sourceQuiescenceHost.dependency,
    {
      batchSize: 1,
      privateKey: archiveKeys.privateKey,
      now: () => new Date("2026-12-05T09:01:00.000Z"),
    },
  );
  const archive =
    new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
      join(sourceDirectory, "archive.sqlite"),
      archiveTrustedKeys,
      sourceQuiescenceHost.dependency,
    );

  try {
    await audit.append(syntheticEvent);
    const [batch] = await audit.listPendingCheckpointBatches();
    if (!batch)
      throw new Error(
        "Synthetic recovery fixture did not create its checkpoint batch",
      );

    const record = createLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
      archiveRecordId: "synthetic-recovery-e2e-checkpoint-001",
      keyId: "synthetic-recovery-archive",
      keyVersion: 1,
      archivedAt: "2026-12-05T09:02:00.000Z",
      checkpoint: batch.checkpoint,
    });
    const entry = createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry({
      archiveSequence: 1,
      previousCheckpointDigest: null,
      record,
      privateKey: archiveKeys.privateKey,
    });
    const entryJson =
      serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(entry);

    await audit.prepareCheckpointBatch({
      checkpointSequence: 1,
      archiveEntryJson: entryJson,
      archiveRecordId: record.archiveRecordId,
    });
    await archive.append(entryJson);
    await audit.markCheckpointBatchArchivedVerified({
      checkpointSequence: 1,
      archiveRecordId: record.archiveRecordId,
      reader: archive,
      trustedKeys: archiveTrustedKeys,
    });

    const parts = audit.exportRecoverySnapshotParts(createdAt);
    const anchor =
      createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
        statement: {
          schemaVersion: 1,
          domain: "mystic-lottery-independent-recovery-anchor-v1",
          anchorSequence: 1,
          previousAnchorDigest: null,
          auditEventSequence: 1,
          auditHeadHash: parts.auditChain[0].chainHash,
          archiveSequence: 1,
          archiveHeadCheckpointDigest: record.checkpointDigest,
          checkpointSequence: 1,
          checkpointDigest: record.checkpointDigest,
          issuedAt: createdAt,
          keyId: "synthetic-recovery-anchor",
          keyVersion: 1,
        },
        privateKey: anchorKeys.privateKey,
      });
    const trust: LotteryEvidenceCaptureSqliteRecoveryTrust = {
      anchor,
      anchorTrustedKeys,
      archiveTrustedKeys,
    };
    const snapshot = await exportLotteryEvidenceCaptureSqliteRecoverySnapshot({
      auditStore: audit,
      archiveStore: archive,
      createdAt,
      trust,
    });
    return { snapshot, trust };
  } finally {
    archive.close();
    audit.close();
    sourceQuiescenceHost.close();
  }
}

async function makeHarness() {
  const rootDirectory = mkdtempSync(
    join(tmpdir(), "mystic-recovery-orchestrator-"),
  );
  roots.push(rootDirectory);
  const { snapshot, trust } = await createSignedSnapshot(rootDirectory);
  const targetRoot = join(rootDirectory, "targets");
  const quiescenceHost = openLotteryEvidenceCaptureQuiescenceHost({
    databasePath: join(rootDirectory, "quiescence.sqlite"),
  });
  rememberClosable(quiescenceHost);
  const baseFactory = new LotteryEvidenceCaptureRecoveryTargetPairFactory({
    rootDirectory: targetRoot,
    archiveTrustedKeys: trust.archiveTrustedKeys,
    dependency: quiescenceHost.dependency,
  });
  const resolver = new LotteryEvidenceCaptureRecoveryTargetPairResolver({
    rootDirectory: targetRoot,
    archiveTrustedKeys: trust.archiveTrustedKeys,
    dependency: quiescenceHost.dependency,
  });
  const activationStore =
    new SqliteLotteryEvidenceCaptureRecoveryActivationStore(
      join(rootDirectory, "activation.sqlite"),
      quiescenceHost.dependency,
    );
  rememberClosable(resolver);
  rememberClosable(activationStore);

  let allocationCount = 0;
  const targetPairFactory = {
    async create() {
      allocationCount += 1;
      const pair = await baseFactory.create();
      rememberClosable(pair);
      return pair;
    },
  };

  function createOrchestrator(
    overrides: Partial<LotteryEvidenceCaptureRecoveryOrchestratorOptions> = {},
  ): LotteryEvidenceCaptureRecoveryOrchestrator {
    return new LotteryEvidenceCaptureRecoveryOrchestrator({
      targetPairFactory: overrides.targetPairFactory ?? targetPairFactory,
      targetPairResolver: overrides.targetPairResolver ?? resolver,
      activationStore: overrides.activationStore ?? activationStore,
      trust: overrides.trust ?? trust,
      dependency: overrides.dependency ?? quiescenceHost.dependency,
    });
  }

  return {
    rootDirectory,
    quiescenceHost,
    targetRoot,
    snapshot,
    trust,
    baseFactory,
    resolver,
    activationStore,
    targetPairFactory,
    createOrchestrator,
    allocationCount: () => allocationCount,
  };
}

function pointerFor(
  pair: LotteryEvidenceCaptureRecoveryTargetPair,
  payloadDigest: string,
  activationId = "synthetic-startup-check",
): LotteryEvidenceCaptureRecoveryLiveStatePointer {
  return {
    generation: 1,
    activationId,
    payloadDigest,
    auditStoreId: pair.auditStoreId,
    archiveStoreId: pair.archiveStoreId,
  };
}

function isSuccessful(
  value: Awaited<
    ReturnType<LotteryEvidenceCaptureRecoveryOrchestrator["recover"]>
  >,
): value is Extract<
  Awaited<ReturnType<LotteryEvidenceCaptureRecoveryOrchestrator["recover"]>>,
  { disposition: "active-and-verified" | "already-active" }
> {
  return (
    value.disposition === "active-and-verified" ||
    value.disposition === "already-active"
  );
}

describe("LotteryEvidenceCaptureRecoveryOrchestrator", () => {
  it("requires a canonical coordinator before creating the target registry root", () => {
    const rootDirectory = mkdtempSync(
      join(tmpdir(), "mystic-recovery-registry-bootstrap-"),
    );
    roots.push(rootDirectory);
    const targetRoot = join(rootDirectory, "targets");
    const archiveTrustedKeys = {
      async resolve() {
        return null;
      },
    };

    expect(
      () =>
        new LotteryEvidenceCaptureRecoveryTargetPairResolver({
          rootDirectory: targetRoot,
          archiveTrustedKeys,
          dependency: undefined as never,
        }),
    ).toThrow(/canonical quiescence coordinator dependency is required/);
    expect(existsSync(targetRoot)).toBe(false);

    const host = openLotteryEvidenceCaptureQuiescenceHost({
      databasePath: join(rootDirectory, "quiescence.sqlite"),
    });
    rememberClosable(host);
    const forgedDependency = {
      ...host.dependency,
      coordinatorId: "forged-coordinator",
    };

    expect(
      () =>
        new LotteryEvidenceCaptureRecoveryTargetPairResolver({
          rootDirectory: targetRoot,
          archiveTrustedKeys,
          dependency: forgedDependency,
        }),
    ).toThrow(/not issued by the canonical host bootstrap/);
    expect(existsSync(targetRoot)).toBe(false);

    const aliasedRoot = join(rootDirectory, "aliased-registry");
    const aliasedHost = openLotteryEvidenceCaptureQuiescenceHost({
      databasePath: join(aliasedRoot, "recovery-target-pair-registry.sqlite"),
    });
    rememberClosable(aliasedHost);
    expect(
      () =>
        new LotteryEvidenceCaptureRecoveryTargetPairResolver({
          rootDirectory: aliasedRoot,
          archiveTrustedKeys,
          dependency: aliasedHost.dependency,
        }),
    ).toThrow(/require distinct database paths/);

    const hardLinkedRoot = join(rootDirectory, "hardlinked-registry");
    mkdirSync(hardLinkedRoot);
    const hardLinkRegistryPath = join(
      hardLinkedRoot,
      "recovery-target-pair-registry.sqlite",
    );
    linkSync(host.dependency.databasePath, hardLinkRegistryPath);

    expect(
      () =>
        new LotteryEvidenceCaptureRecoveryTargetPairResolver({
          rootDirectory: hardLinkedRoot,
          archiveTrustedKeys,
          dependency: host.dependency,
        }),
    ).toThrow(/require distinct database paths/);
    expect(existsSync(hardLinkRegistryPath)).toBe(true);

    const coordinatorDatabase = new DatabaseSync(host.dependency.databasePath);
    try {
      expect(
        coordinatorDatabase
          .prepare(
            "SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?",
          )
          .get("lottery_evidence_capture_recovery_target_pair_registry"),
      ).toBeUndefined();
    } finally {
      coordinatorDatabase.close();
    }

    const resolver = new LotteryEvidenceCaptureRecoveryTargetPairResolver({
      rootDirectory: targetRoot,
      archiveTrustedKeys,
      dependency: host.dependency,
    });
    rememberClosable(resolver);
    expect(
      existsSync(join(targetRoot, "recovery-target-pair-registry.sqlite")),
    ).toBe(true);
    expect(host.dependency.coordinator.getStatus().activeLeaseCount).toBe(0);
  });

  it("guards registry registration and reuses the recovery orchestrator lease", async () => {
    const rootDirectory = mkdtempSync(
      join(tmpdir(), "mystic-recovery-registry-scope-"),
    );
    roots.push(rootDirectory);
    const { trust } = await createSignedSnapshot(rootDirectory);
    const targetRoot = join(rootDirectory, "targets");
    const host = openLotteryEvidenceCaptureQuiescenceHost({
      databasePath: join(rootDirectory, "quiescence.sqlite"),
    });
    rememberClosable(host);
    const resolver = new LotteryEvidenceCaptureRecoveryTargetPairResolver({
      rootDirectory: targetRoot,
      archiveTrustedKeys: trust.archiveTrustedKeys,
      dependency: host.dependency,
    });
    rememberClosable(resolver);
    const factory = new LotteryEvidenceCaptureRecoveryTargetPairFactory({
      rootDirectory: targetRoot,
      archiveTrustedKeys: trust.archiveTrustedKeys,
      dependency: host.dependency,
    });
    const pair = await factory.create();
    rememberClosable(pair);
    const snapshotIdentity = {
      snapshotCreatedAt: createdAt,
      payloadDigest: "a".repeat(64),
    };

    let parentLeaseId: string | null = null;
    await host.dependency.coordinator.runOperation(
      "recovery.orchestrator",
      () => {
        parentLeaseId =
          host.dependency.coordinator.getCurrentOperationSnapshot()?.leaseId ??
          null;
        resolver.register(pair, snapshotIdentity);
        const nested =
          host.dependency.coordinator.getCurrentOperationSnapshot();
        expect(nested?.leaseId).toBe(parentLeaseId);
        expect(nested?.participantIds).toContain("registry.register");
      },
    );
    expect(parentLeaseId).not.toBeNull();
    expect(host.dependency.coordinator.getStatus().activeLeaseCount).toBe(0);

    const blockedPair = await factory.create();
    rememberClosable(blockedPair);
    const freeze = host.dependency.coordinator.beginFreeze();
    expect(() => resolver.register(blockedPair, snapshotIdentity)).toThrow(
      /rejects new operations while mode is FREEZING/,
    );
    host.dependency.coordinator.abortFreezeBeforeDiagnostic(
      freeze,
      "test_abort",
    );

    const registry = new DatabaseSync(
      join(targetRoot, "recovery-target-pair-registry.sqlite"),
    );
    try {
      const row = registry
        .prepare(
          "SELECT COUNT(*) AS count FROM lottery_evidence_capture_recovery_target_pair_registry WHERE pair_identity = ?",
        )
        .get(blockedPair.pairIdentity) as { count: number };
      expect(row.count).toBe(0);
    } finally {
      registry.close();
    }
  });

  it("rejects recovery during FREEZING before validation reads or target allocation", async () => {
    const harness = await makeHarness();
    const freeze = harness.quiescenceHost.dependency.coordinator.beginFreeze();

    const result = await harness.createOrchestrator().recover({
      snapshot: harness.snapshot,
      activationId: "e2e-recovery-blocked-by-freeze-001",
    });

    expect(result).toMatchObject({
      disposition: "rejected-before-write",
      stage: "quiescence-admission",
    });
    expect(harness.allocationCount()).toBe(0);
    expect(
      harness.quiescenceHost.dependency.coordinator.getStatus()
        .activeLeaseCount,
    ).toBe(0);

    harness.quiescenceHost.dependency.coordinator.abortFreezeBeforeDiagnostic(
      freeze,
      "test_abort",
    );
  });

  it("closes the resolved target pair when the parent lease release fails after activation", async () => {
    const harness = await makeHarness();
    const coordinator = harness.quiescenceHost.dependency.coordinator;
    const coordinatorInternals = coordinator as unknown as {
      releaseLease(context: unknown): void;
    };
    vi.spyOn(coordinatorInternals, "releaseLease").mockImplementation(() => {
      throw new Error("synthetic_operation_lease_release_failure");
    });
    let resolvedPairCloseCalls = 0;
    const orchestrator = harness.createOrchestrator({
      targetPairResolver: {
        register(pair, snapshot) {
          return harness.resolver.register(pair, snapshot);
        },
        async resolve(pointer) {
          const resolvedPair = await harness.resolver.resolve(pointer);
          return Object.freeze({
            ...resolvedPair,
            close() {
              resolvedPairCloseCalls += 1;
              resolvedPair.close();
            },
          });
        },
      },
    });

    await expect(
      orchestrator.recover({
        snapshot: harness.snapshot,
        activationId: "e2e-recovery-release-failure-001",
      }),
    ).rejects.toThrow(/synthetic_operation_lease_release_failure/);

    expect(resolvedPairCloseCalls).toBe(1);
    expect(await harness.activationStore.readCurrent()).toMatchObject({
      activationId: "e2e-recovery-release-failure-001",
      generation: 1,
    });
    expect(coordinator.getStatus()).toMatchObject({
      mode: "RECOVERY_REQUIRED",
      activeLeaseCount: 1,
    });
  });

  it("holds one parent recovery lease through nested factory work and releases it", async () => {
    const harness = await makeHarness();
    let parentLeaseId: string | null = null;
    const orchestrator = harness.createOrchestrator({
      targetPairFactory: {
        async create() {
          const operation =
            harness.quiescenceHost.dependency.coordinator.getCurrentOperationSnapshot();
          expect(operation?.operationKind).toBe("recovery.orchestrator");
          parentLeaseId = operation?.leaseId ?? null;
          const pair = await harness.targetPairFactory.create();
          expect(
            harness.quiescenceHost.dependency.coordinator.getCurrentOperationSnapshot()
              ?.leaseId,
          ).toBe(parentLeaseId);
          return pair;
        },
      },
    });

    const result = await orchestrator.recover({
      snapshot: harness.snapshot,
      activationId: "e2e-recovery-parent-lease-001",
    });

    expect(isSuccessful(result)).toBe(true);
    if (isSuccessful(result)) rememberClosable(result.targetPair);
    expect(parentLeaseId).not.toBeNull();
    expect(
      harness.quiescenceHost.dependency.coordinator.getStatus()
        .activeLeaseCount,
    ).toBe(0);
  });

  it("holds the parent recovery lease through nested SQLite restore participants", async () => {
    const harness = await makeHarness();
    const coordinator = harness.quiescenceHost.dependency.coordinator;
    let parentLeaseId: string | null = null;
    const observations: Array<{
      participantId: "audit.restore" | "archive.restore";
      leaseId: string;
      participantIds: readonly string[];
    }> = [];

    const targetPairFactory = {
      async create() {
        const pair = await harness.baseFactory.create();
        rememberClosable(pair);

        const originalAuditRestore =
          pair.auditStore.restoreRecoverySnapshotParts.bind(pair.auditStore);
        Object.defineProperty(pair.auditStore, "restoreRecoverySnapshotParts", {
          value: async (
            parts: Parameters<
              typeof pair.auditStore.restoreRecoverySnapshotParts
            >[0],
          ) => {
            const operation = coordinator.getCurrentOperationSnapshot();
            expect(operation?.operationKind).toBe("recovery.orchestrator");
            if (!operation)
              throw new Error("Missing parent recovery operation");
            parentLeaseId ??= operation.leaseId;
            observations.push({
              participantId: "audit.restore",
              leaseId: operation.leaseId,
              participantIds: operation.participantIds,
            });
            return originalAuditRestore(parts);
          },
        });

        const originalArchiveRestore =
          pair.archiveStore.restoreCanonicalEntries.bind(pair.archiveStore);
        Object.defineProperty(pair.archiveStore, "restoreCanonicalEntries", {
          value: async (
            entries: Parameters<
              typeof pair.archiveStore.restoreCanonicalEntries
            >[0],
          ) => {
            const operation = coordinator.getCurrentOperationSnapshot();
            expect(operation?.operationKind).toBe("recovery.orchestrator");
            if (!operation)
              throw new Error("Missing parent recovery operation");
            parentLeaseId ??= operation.leaseId;
            observations.push({
              participantId: "archive.restore",
              leaseId: operation.leaseId,
              participantIds: operation.participantIds,
            });
            return originalArchiveRestore(entries);
          },
        });

        return pair;
      },
    };

    const result = await harness
      .createOrchestrator({ targetPairFactory })
      .recover({
        snapshot: harness.snapshot,
        activationId: "e2e-recovery-restore-parent-lease-001",
      });

    expect(isSuccessful(result)).toBe(true);
    if (!isSuccessful(result)) {
      throw new Error("Nested SQLite restore did not complete successfully");
    }
    rememberClosable(result.targetPair);

    expect(parentLeaseId).not.toBeNull();
    expect(observations.map(({ participantId }) => participantId)).toEqual([
      "audit.restore",
      "archive.restore",
    ]);
    for (const observation of observations) {
      expect(observation.leaseId).toBe(parentLeaseId);
      expect(observation.participantIds).toContain("recovery.restore");
      expect(observation.participantIds).toContain(observation.participantId);
    }
    expect(coordinator.getStatus().activeLeaseCount).toBe(0);
  });
  it("fails startup closed when the live pointer changes during target resolution", async () => {
    const harness = await makeHarness();
    const activation = await harness.createOrchestrator().recover({
      snapshot: harness.snapshot,
      activationId: "e2e-pointer-change-during-resolution-001",
    });
    if (!isSuccessful(activation)) {
      throw new Error(
        "Synthetic source pair was not activated for the pointer-change test",
      );
    }
    rememberClosable(activation.targetPair);
    activation.targetPair.close();

    const competingPointer: LotteryEvidenceCaptureRecoveryLiveStatePointer = {
      ...activation.pointer,
      generation: activation.pointer.generation + 1,
      activationId: "e2e-competing-pointer-generation-001",
    };
    let readCount = 0;
    const activationStore: LotteryEvidenceCaptureRecoveryActivationStore = {
      async readCurrent() {
        readCount += 1;
        return readCount === 1 ? activation.pointer : competingPointer;
      },
      async compareAndSwap() {
        return false;
      },
    };

    let resolvedPairCloseCalls = 0;
    const targetPairResolver: LotteryEvidenceCaptureRecoveryTargetPairResolverContract =
      {
        register(pair, snapshot) {
          harness.resolver.register(pair, snapshot);
        },
        async resolve(pointer) {
          const resolvedPair = await harness.resolver.resolve(pointer);
          return Object.freeze({
            ...resolvedPair,
            close() {
              resolvedPairCloseCalls += 1;
              resolvedPair.close();
            },
          });
        },
      };

    const resolution = await harness
      .createOrchestrator({ activationStore, targetPairResolver })
      .resolveCurrent();

    expect(readCount).toBe(2);
    expect(resolution).toMatchObject({
      disposition: "recovery-required",
      reason: "active-target-pair-unresolvable-or-untrusted",
    });
    if (resolution.disposition !== "recovery-required") {
      throw new Error("A changed live pointer was exposed as active");
    }
    expect(resolution.error).toMatch(
      /Live-state pointer changed during target resolution/i,
    );
    expect(resolvedPairCloseCalls).toBe(1);
  });
  it("fails startup closed when the pointer confirmation read fails after target resolution", async () => {
    const harness = await makeHarness();
    const activation = await harness.createOrchestrator().recover({
      snapshot: harness.snapshot,
      activationId: "e2e-pointer-confirmation-read-failure-001",
    });
    if (!isSuccessful(activation)) {
      throw new Error(
        "Synthetic source pair was not activated for the pointer-read failure test",
      );
    }
    rememberClosable(activation.targetPair);
    activation.targetPair.close();

    let readCount = 0;
    const activationStore: LotteryEvidenceCaptureRecoveryActivationStore = {
      async readCurrent() {
        readCount += 1;
        if (readCount === 1) return activation.pointer;
        throw new Error(
          "Injected activation pointer confirmation read failure",
        );
      },
      async compareAndSwap() {
        return false;
      },
    };

    let resolvedPairCloseCalls = 0;
    const targetPairResolver: LotteryEvidenceCaptureRecoveryTargetPairResolverContract =
      {
        register(pair, snapshot) {
          harness.resolver.register(pair, snapshot);
        },
        async resolve(pointer) {
          const resolvedPair = await harness.resolver.resolve(pointer);
          return Object.freeze({
            ...resolvedPair,
            close() {
              resolvedPairCloseCalls += 1;
              resolvedPair.close();
            },
          });
        },
      };

    const resolution = await harness
      .createOrchestrator({ activationStore, targetPairResolver })
      .resolveCurrent();

    expect(readCount).toBe(2);
    expect(resolution).toMatchObject({
      disposition: "recovery-required",
      reason: "active-target-pair-unresolvable-or-untrusted",
    });
    if (resolution.disposition !== "recovery-required") {
      throw new Error(
        "A target pair was exposed after pointer confirmation read failure",
      );
    }
    expect(resolution.error).toMatch(
      /Injected activation pointer confirmation read failure/,
    );
    expect(resolvedPairCloseCalls).toBe(1);
  });
  it("fails startup closed when the live SQLite audit chain is broken after activation", async () => {
    const harness = await makeHarness();
    const activation = await harness.createOrchestrator().recover({
      snapshot: harness.snapshot,
      activationId: "e2e-broken-live-audit-chain-001",
    });
    if (!isSuccessful(activation)) {
      throw new Error(
        "Synthetic source pair was not activated for the audit-chain test",
      );
    }
    rememberClosable(activation.targetPair);
    const auditPath = join(activation.targetPair.directoryPath, "audit.sqlite");
    activation.targetPair.close();

    const database = new DatabaseSync(auditPath);
    try {
      database.exec(
        "DROP TRIGGER IF EXISTS lottery_evidence_capture_audit_no_update",
      );
      database
        .prepare(
          "UPDATE lottery_evidence_capture_audit_events SET event_json = ? WHERE idempotency_key = ?",
        )
        .run(
          JSON.stringify({
            ...syntheticEvent,
            requestId: "tampered-after-activation",
          }),
          syntheticEvent.idempotencyKey,
        );
    } finally {
      database.close();
    }

    const resolution = await harness.createOrchestrator().resolveCurrent();
    expect(resolution).toMatchObject({
      disposition: "recovery-required",
      reason: "active-target-pair-unresolvable-or-untrusted",
    });
    if (resolution.disposition !== "recovery-required") {
      throw new Error("A broken live audit chain was exposed to the runtime");
    }
    expect(resolution.error).toMatch(
      /audit target chain is invalid|audit chain.*invalid/i,
    );
  });

  it("fails startup closed when a live SQLite archive signature is invalid after activation", async () => {
    const harness = await makeHarness();
    const activation = await harness.createOrchestrator().recover({
      snapshot: harness.snapshot,
      activationId: "e2e-invalid-live-archive-signature-001",
    });
    if (!isSuccessful(activation)) {
      throw new Error(
        "Synthetic source pair was not activated for the archive-signature test",
      );
    }
    rememberClosable(activation.targetPair);
    const archivePath = join(
      activation.targetPair.directoryPath,
      "archive.sqlite",
    );
    activation.targetPair.close();

    const originalEntry =
      parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
        activation.snapshot.payload.archiveEntries[0],
      );
    const alteredEntry: LotteryEvidenceCaptureAuditCheckpointArchiveChainEntry =
      {
        ...originalEntry,
        linkSignature: Buffer.alloc(64).toString("base64"),
      };
    const alteredBytes =
      serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
        alteredEntry,
      );

    const database = new DatabaseSync(archivePath);
    try {
      database.exec(
        "DROP TRIGGER IF EXISTS lottery_evidence_capture_checkpoint_archive_no_update",
      );
      database
        .prepare(
          "UPDATE lottery_evidence_capture_checkpoint_archive SET canonical_entry = ? WHERE archive_record_id = ?",
        )
        .run(alteredBytes, originalEntry.record.archiveRecordId);
    } finally {
      database.close();
    }

    const resolution = await harness.createOrchestrator().resolveCurrent();
    expect(resolution).toMatchObject({
      disposition: "recovery-required",
      reason: "active-target-pair-unresolvable-or-untrusted",
    });
    if (resolution.disposition !== "recovery-required") {
      throw new Error(
        "An invalidly signed live archive was exposed to the runtime",
      );
    }
    expect(resolution.error).toMatch(
      /archive.*(invalid|signature)|signature.*invalid/i,
    );
  });

  it("starts the pointer runtime against a real SQLite pair and reopens after live audit growth", async () => {
    const harness = await makeHarness();
    const activation = await harness.createOrchestrator().recover({
      snapshot: harness.snapshot,
      activationId: "runtime-live-growth-001",
    });
    if (!isSuccessful(activation)) {
      throw new Error(
        "Synthetic source pair was not activated for the runtime integration test",
      );
    }
    rememberClosable(activation.targetPair);
    const originalPointer = activation.pointer;
    activation.targetPair.close();

    const sharedDependencies = {
      attemptLedger: {} as LotteryEvidenceCaptureAttemptLedger,
      immutableObjectStore: {} as LotteryEvidenceCaptureImmutableStore,
    };
    const runtime = new LotteryEvidenceCaptureWorkerRuntime({
      dependency: harness.quiescenceHost.dependency,
      orchestrator: harness.createOrchestrator(),
      activationStore: harness.activationStore,
      sharedDependencies,
      createWorker: ({ targetPair }) => ({
        async capture() {
          await targetPair.auditStore.append({
            ...syntheticEvent,
            idempotencyKey: "capture-runtime-live-growth-002",
            requestId: "request-runtime-live-growth-002",
            captureId: "capture-runtime-live-growth-002",
            manifest: {
              ...syntheticEvent.manifest,
              requestId: "request-runtime-live-growth-002",
              captureId: "capture-runtime-live-growth-002",
            },
          });
          return {
            manifest:
              syntheticEvent.manifest as LotteryEvidenceCaptureWorkerResult["manifest"],
            storageKey: syntheticEvent.storageKey,
          };
        },
      }),
      drainTimeoutMs: 1000,
    });

    await expect(runtime.start()).resolves.toMatchObject({
      disposition: "started",
      generation: originalPointer.generation,
    });
    const captured = await runtime.capture(
      runtimeRequest,
      "runtime-live-growth-002",
    );
    expect(captured.storageKey).toBe(syntheticEvent.storageKey);
    await expect(runtime.stop()).resolves.toEqual({ disposition: "stopped" });

    const restarted = await harness.createOrchestrator().resolveCurrent();
    expect(restarted.disposition).toBe("active-and-verified");
    if (restarted.disposition !== "active-and-verified") {
      throw new Error(
        "Runtime-modified live pair did not resolve after restart",
      );
    }
    rememberClosable(restarted.targetPair);
    expect(restarted.pointer).toEqual(originalPointer);
    expect(restarted.snapshot.payloadDigest).not.toBe(
      originalPointer.payloadDigest,
    );
    expect(restarted.snapshot.payload.auditEvents).toHaveLength(2);
    expect(
      (
        JSON.parse(restarted.snapshot.payload.auditEvents[1].eventJson) as {
          captureId: string;
        }
      ).captureId,
    ).toBe("capture-runtime-live-growth-002");
    restarted.targetPair.close();

    const idempotentRetry = await harness.createOrchestrator().recover({
      snapshot: harness.snapshot,
      activationId: "runtime-live-growth-001",
    });
    expect(idempotentRetry.disposition).toBe("already-active");
    if (!isSuccessful(idempotentRetry)) {
      throw new Error(
        "An identical activation retry should remain idempotent after valid live growth",
      );
    }
    rememberClosable(idempotentRetry.targetPair);
    expect(idempotentRetry.pointer).toEqual(originalPointer);
    expect(idempotentRetry.snapshot.payloadDigest).toBe(
      restarted.snapshot.payloadDigest,
    );
    idempotentRetry.targetPair.close();
  });

  it("restores a signed synthetic snapshot, activates it, resolves the exact pair and verifies canonical bytes", async () => {
    const harness = await makeHarness();
    const result = await harness.createOrchestrator().recover({
      snapshot: harness.snapshot,
      activationId: "e2e-happy-path-001",
    });

    expect(result.disposition).toBe("active-and-verified");
    if (!isSuccessful(result))
      throw new Error("Expected an active verified recovery result");
    rememberClosable(result.targetPair);

    expect(result.pointer).toMatchObject({
      generation: 1,
      activationId: "e2e-happy-path-001",
      payloadDigest: harness.snapshot.payloadDigest,
      auditStoreId: result.targetPair.auditStoreId,
      archiveStoreId: result.targetPair.archiveStoreId,
    });
    expect(result.targetPair.auditStoreId).not.toBe(
      result.targetPair.archiveStoreId,
    );
    expect(result.targetPair.payloadDigest).toBe(
      harness.snapshot.payloadDigest,
    );
    expect(result.snapshot.payloadDigest).toBe(harness.snapshot.payloadDigest);
    expect(result.snapshot.payload.auditEvents).toHaveLength(1);
    expect(result.snapshot.payload.archiveEntries).toHaveLength(1);
    expect(
      result.targetPair.auditStore.exportRecoverySnapshotParts(createdAt)
        .auditEvents,
    ).toHaveLength(1);
    expect(
      await result.targetPair.archiveStore.exportCanonicalEntries(),
    ).toEqual(harness.snapshot.payload.archiveEntries);
    await expect(harness.activationStore.readCurrent()).resolves.toEqual(
      result.pointer,
    );
    expect(
      serializeLotteryEvidenceCaptureRecoverySnapshot(result.snapshot),
    ).toBe(serializeLotteryEvidenceCaptureRecoverySnapshot(harness.snapshot));
  });

  it("reopens the activation pointer and exact target pair after resolver and process-style store restart", async () => {
    const harness = await makeHarness();
    const first = await harness.createOrchestrator().recover({
      snapshot: harness.snapshot,
      activationId: "e2e-restart-001",
    });
    expect(isSuccessful(first)).toBe(true);
    if (!isSuccessful(first))
      throw new Error("Expected first recovery to activate");
    const expectedPointer = first.pointer;
    const expectedPairIdentity = first.targetPair.pairIdentity;
    const expectedAuditStoreId = first.targetPair.auditStoreId;
    const expectedArchiveStoreId = first.targetPair.archiveStoreId;
    first.targetPair.close();

    harness.resolver.close();
    harness.activationStore.close();

    const reopenedResolver =
      new LotteryEvidenceCaptureRecoveryTargetPairResolver({
        rootDirectory: harness.targetRoot,
        archiveTrustedKeys: harness.trust.archiveTrustedKeys,
        dependency: harness.quiescenceHost.dependency,
      });
    const reopenedActivationStore =
      new SqliteLotteryEvidenceCaptureRecoveryActivationStore(
        join(harness.rootDirectory, "activation.sqlite"),
        harness.quiescenceHost.dependency,
      );
    rememberClosable(reopenedResolver);
    rememberClosable(reopenedActivationStore);

    const restarted = new LotteryEvidenceCaptureRecoveryOrchestrator({
      targetPairFactory: harness.baseFactory,
      targetPairResolver: reopenedResolver,
      activationStore: reopenedActivationStore,
      trust: harness.trust,
      dependency: harness.quiescenceHost.dependency,
    });
    const result = await restarted.resolveCurrent();
    expect(result.disposition).toBe("active-and-verified");
    if (result.disposition !== "active-and-verified") {
      throw new Error("Startup gate did not resolve the committed target pair");
    }
    rememberClosable(result.targetPair);
    expect(result.pointer).toEqual(expectedPointer);
    expect(result.targetPair.pairIdentity).toBe(expectedPairIdentity);
    expect(result.targetPair.auditStoreId).toBe(expectedAuditStoreId);
    expect(result.targetPair.archiveStoreId).toBe(expectedArchiveStoreId);
    expect(result.snapshot.payloadDigest).toBe(expectedPointer.payloadDigest);
    expect(result.snapshot.payload.auditEvents).toHaveLength(1);
  });

  it("abandons both databases after a partial restore and retries only with a fresh pair", async () => {
    const harness = await makeHarness();
    let firstPair: LotteryEvidenceCaptureRecoveryTargetPair | undefined;
    let attempts = 0;
    const failingOnceFactory = {
      async create() {
        attempts += 1;
        const pair = await harness.baseFactory.create();
        rememberClosable(pair);
        if (attempts === 1) {
          firstPair = pair;
          Object.defineProperty(pair.archiveStore, "restoreCanonicalEntries", {
            value: async () => {
              throw new Error("synthetic_archive_restore_interruption");
            },
          });
        }
        return pair;
      },
    };
    const orchestrator = harness.createOrchestrator({
      targetPairFactory: failingOnceFactory,
    });

    const failed = await orchestrator.recover({
      snapshot: harness.snapshot,
      activationId: "e2e-fresh-retry-001",
    });
    if (failed.disposition !== "restore-abandoned") {
      throw new Error("Expected partial restore to abandon its target pair");
    }
    expect(failed.error).toMatch(/synthetic_archive_restore_interruption/i);
    expect(firstPair?.state).toBe("abandoned");
    await expect(harness.activationStore.readCurrent()).resolves.toBeNull();

    const retried = await orchestrator.recover({
      snapshot: harness.snapshot,
      activationId: "e2e-fresh-retry-001",
    });
    expect(retried.disposition).toBe("active-and-verified");
    if (!isSuccessful(retried))
      throw new Error("Fresh target-pair retry did not activate");
    rememberClosable(retried.targetPair);
    expect(retried.targetPair.auditStoreId).not.toBe(firstPair?.auditStoreId);
    expect(retried.targetPair.archiveStoreId).not.toBe(
      firstPair?.archiveStoreId,
    );
    expect(attempts).toBe(2);
  });

  it("rejects a bad signed anchor before allocating a pair or attempting CAS", async () => {
    const harness = await makeHarness();
    const invalidTrust: LotteryEvidenceCaptureSqliteRecoveryTrust = {
      ...harness.trust,
      anchor: { ...harness.trust.anchor, auditEventSequence: 0 },
    };
    let casAttempts = 0;
    const activationStore: LotteryEvidenceCaptureRecoveryActivationStore = {
      async readCurrent() {
        return null;
      },
      async compareAndSwap() {
        casAttempts += 1;
        return false;
      },
    };
    const result = await harness
      .createOrchestrator({ activationStore, trust: invalidTrust })
      .recover({
        snapshot: harness.snapshot,
        activationId: "e2e-invalid-anchor-001",
      });

    if (result.disposition !== "rejected-before-write") {
      throw new Error("Invalid anchor was not rejected before writes");
    }
    expect(result.stage).toBe("snapshot-validation");
    expect(harness.allocationCount()).toBe(0);
    expect(casAttempts).toBe(0);
    await expect(harness.activationStore.readCurrent()).resolves.toBeNull();
  });

  it("abandons a restored pair when its exact-byte read-back mismatches and does not call CAS", async () => {
    const harness = await makeHarness();
    let injectedPair: LotteryEvidenceCaptureRecoveryTargetPair | undefined;
    let casAttempts = 0;
    const activationStore: LotteryEvidenceCaptureRecoveryActivationStore = {
      async readCurrent() {
        return null;
      },
      async compareAndSwap() {
        casAttempts += 1;
        return false;
      },
    };
    const faultingFactory = {
      async create() {
        const pair = await harness.baseFactory.create();
        injectedPair = pair;
        rememberClosable(pair);
        const originalExport = pair.auditStore.exportRecoverySnapshotParts.bind(
          pair.auditStore,
        );
        const originalRestore =
          pair.auditStore.restoreRecoverySnapshotParts.bind(pair.auditStore);
        let restored = false;
        Object.defineProperty(pair.auditStore, "restoreRecoverySnapshotParts", {
          value: (
            value: Parameters<
              typeof pair.auditStore.restoreRecoverySnapshotParts
            >[0],
          ) => {
            originalRestore(value);
            restored = true;
          },
        });
        Object.defineProperty(pair.auditStore, "exportRecoverySnapshotParts", {
          value: (timestamp: string) => {
            const state = originalExport(timestamp);
            return restored
              ? { ...state, createdAt: "2026-12-05T10:01:00.000Z" }
              : state;
          },
        });
        return pair;
      },
    };

    const result = await harness
      .createOrchestrator({
        targetPairFactory: faultingFactory,
        activationStore,
      })
      .recover({
        snapshot: harness.snapshot,
        activationId: "e2e-readback-mismatch-001",
      });

    if (result.disposition !== "restore-abandoned") {
      throw new Error("Mismatched restored bytes were not abandoned");
    }
    expect(result.error).toMatch(/read-back mismatch|canonical/i);
    expect(injectedPair?.state).toBe("abandoned");
    expect(casAttempts).toBe(0);
  });

  it("fails closed on a stale generation CAS conflict and preserves the existing active pair", async () => {
    const harness = await makeHarness();
    const first = await harness.createOrchestrator().recover({
      snapshot: harness.snapshot,
      activationId: "e2e-cas-existing-pointer-001",
    });
    if (!isSuccessful(first))
      throw new Error("Expected an initial active pair");
    rememberClosable(first.targetPair);
    const originalPointer = first.pointer;

    const conflictingActivationStore: LotteryEvidenceCaptureRecoveryActivationStore =
      {
        async readCurrent() {
          return harness.activationStore.readCurrent();
        },
        async compareAndSwap() {
          return false;
        },
      };
    const result = await harness
      .createOrchestrator({
        activationStore: conflictingActivationStore,
      })
      .recover({
        snapshot: harness.snapshot,
        activationId: "e2e-cas-conflict-001",
      });

    if (result.disposition !== "cas-conflict") {
      throw new Error("Stale generation was not reported as a CAS conflict");
    }
    expect(result.error).toMatch(/compare-and-swap conflict/i);
    await expect(harness.activationStore.readCurrent()).resolves.toEqual(
      originalPointer,
    );

    const startup = await harness.createOrchestrator().resolveCurrent();
    expect(startup.disposition).toBe("active-and-verified");
    if (startup.disposition !== "active-and-verified") {
      throw new Error(
        "The pre-existing active pair was lost after the CAS conflict",
      );
    }
    rememberClosable(startup.targetPair);
    expect(startup.targetPair.auditStoreId).toBe(originalPointer.auditStoreId);
    expect(startup.targetPair.archiveStoreId).toBe(
      originalPointer.archiveStoreId,
    );
  });

  it("accepts a lost CAS response only after exact pointer read-back and performs one write", async () => {
    const harness = await makeHarness();
    let current: LotteryEvidenceCaptureRecoveryLiveStatePointer | null = null;
    let writes = 0;
    const activationStore: LotteryEvidenceCaptureRecoveryActivationStore = {
      async readCurrent() {
        return current;
      },
      async compareAndSwap({ expectedGeneration, next }) {
        writes += 1;
        if ((current?.generation ?? 0) !== expectedGeneration) return false;
        current = next;
        throw new Error("synthetic_response_lost_after_commit");
      },
    };
    const result = await harness
      .createOrchestrator({ activationStore })
      .recover({
        snapshot: harness.snapshot,
        activationId: "e2e-lost-response-001",
      });

    expect(result.disposition).toBe("active-and-verified");
    expect(writes).toBe(1);
    if (!isSuccessful(result))
      throw new Error("Exact read-back did not confirm the committed pointer");
    rememberClosable(result.targetPair);
    expect(current).toEqual(result.pointer);
  });

  it("reports a committed pointer as unresolvable when the post-CAS read-back fails", async () => {
    const harness = await makeHarness();
    let reads = 0;
    let writes = 0;
    let committed: LotteryEvidenceCaptureRecoveryLiveStatePointer | null = null;
    const activationStore: LotteryEvidenceCaptureRecoveryActivationStore = {
      async readCurrent() {
        reads += 1;
        if (reads <= 2) return null;
        throw new Error("synthetic_post_commit_readback_unavailable");
      },
      async compareAndSwap({ next }) {
        writes += 1;
        committed = next;
        return true;
      },
    };
    const result = await harness
      .createOrchestrator({ activationStore })
      .recover({
        snapshot: harness.snapshot,
        activationId: "e2e-postcommit-readback-failure-001",
      });

    if (result.disposition !== "committed-but-unresolvable") {
      throw new Error(
        "Committed pointer read-back failure was not classified for reconciliation",
      );
    }
    expect(result.pointer).toEqual(committed);
    expect(result.error).toMatch(/post[-_]commit_readback_unavailable/i);
    expect(reads).toBe(3);
    expect(writes).toBe(1);
  });

  it("reports an ambiguous lost response without retrying or rolling back a competing pointer", async () => {
    const harness = await makeHarness();
    const state: {
      current: LotteryEvidenceCaptureRecoveryLiveStatePointer | null;
    } = { current: null };
    let writes = 0;
    const activationStore: LotteryEvidenceCaptureRecoveryActivationStore = {
      async readCurrent() {
        return state.current;
      },
      async compareAndSwap({ next }) {
        writes += 1;
        state.current = {
          ...next,
          activationId: "competing-activation-001",
          auditStoreId: "audit-competing-001",
          archiveStoreId: "archive-competing-001",
        };
        throw new Error("synthetic_response_lost_after_concurrent_change");
      },
    };
    const result = await harness
      .createOrchestrator({ activationStore })
      .recover({
        snapshot: harness.snapshot,
        activationId: "e2e-ambiguous-commit-001",
      });

    expect(result.disposition).toBe("ambiguous-commit");
    expect(writes).toBe(1);
    expect(state.current?.activationId).toBe("competing-activation-001");
  });

  it("rejects forged pair objects and cross-paired audit/archive identities", async () => {
    const harness = await makeHarness();
    const first = await harness.baseFactory.create();
    const second = await harness.baseFactory.create();
    rememberClosable(first);
    rememberClosable(second);
    const metadata = {
      snapshotCreatedAt: harness.snapshot.payload.createdAt,
      payloadDigest: harness.snapshot.payloadDigest,
    };

    const forged = Object.assign(
      {},
      first,
    ) as LotteryEvidenceCaptureRecoveryTargetPair;
    expect(() => harness.resolver.register(forged, metadata)).toThrow(
      /factory-issued/i,
    );

    harness.resolver.register(first, metadata);
    harness.resolver.register(second, metadata);
    first.close();
    second.close();

    const crossPairedPointer: LotteryEvidenceCaptureRecoveryLiveStatePointer = {
      generation: 1,
      activationId: "cross-pair-identity-001",
      payloadDigest: harness.snapshot.payloadDigest,
      auditStoreId: first.auditStoreId,
      archiveStoreId: second.archiveStoreId,
    };
    await expect(harness.resolver.resolve(crossPairedPointer)).rejects.toThrow(
      /unknown or cross-paired/i,
    );
  });

  it("refuses resolver close while a target pair resolution is active", async () => {
    const harness = await makeHarness();
    const pair = await harness.baseFactory.create();
    rememberClosable(pair);

    await restoreLotteryEvidenceCaptureSqliteRecoverySnapshot({
      dependency: harness.quiescenceHost.dependency,
      snapshot: harness.snapshot,
      auditTarget: pair.auditStore,
      archiveTarget: pair.archiveStore,
      trust: harness.trust,
    });
    harness.resolver.register(pair, {
      snapshotCreatedAt: harness.snapshot.payload.createdAt,
      payloadDigest: harness.snapshot.payloadDigest,
    });
    pair.close();

    let releaseVerification!: () => void;
    let signalVerificationStarted!: () => void;
    const verificationStarted = new Promise<void>((resolve) => {
      signalVerificationStarted = resolve;
    });
    const verificationGate = new Promise<void>((resolve) => {
      releaseVerification = resolve;
    });
    const originalVerifyChain =
      SqliteLotteryEvidenceCaptureAuditSink.prototype.verifyChain;
    const verification = vi
      .spyOn(SqliteLotteryEvidenceCaptureAuditSink.prototype, "verifyChain")
      .mockImplementation(async function (
        this: SqliteLotteryEvidenceCaptureAuditSink,
      ) {
        signalVerificationStarted();
        await verificationGate;
        return originalVerifyChain.call(this);
      });

    let resolving: ReturnType<typeof harness.resolver.resolve> | undefined;
    try {
      resolving = harness.resolver.resolve(
        pointerFor(
          pair,
          harness.snapshot.payloadDigest,
          "resolver-close-during-resolution-001",
        ),
      );
      await verificationStarted;

      expect(() => harness.resolver.close()).toThrow(
        /cannot close while target pair resolutions are active/i,
      );

      releaseVerification();
      const resolved = await resolving;
      expect(resolved.pairIdentity).toBe(pair.pairIdentity);
      resolved.close();
      expect(() => harness.resolver.close()).not.toThrow();
    } finally {
      releaseVerification();
      if (resolving) {
        const cleanupPair = await resolving
          .then((value) => value)
          .catch(() => undefined);
        cleanupPair?.close();
      }
      verification.mockRestore();
    }
  });

  it("retains and retries resolved target stores when pair close fails", async () => {
    const harness = await makeHarness();
    const pair = await harness.baseFactory.create();
    rememberClosable(pair);

    await restoreLotteryEvidenceCaptureSqliteRecoverySnapshot({
      dependency: harness.quiescenceHost.dependency,
      snapshot: harness.snapshot,
      auditTarget: pair.auditStore,
      archiveTarget: pair.archiveStore,
      trust: harness.trust,
    });
    harness.resolver.register(pair, {
      snapshotCreatedAt: harness.snapshot.payload.createdAt,
      payloadDigest: harness.snapshot.payloadDigest,
    });
    pair.close();

    const resolved = await harness.resolver.resolve(
      pointerFor(
        pair,
        harness.snapshot.payloadDigest,
        "resolved-pair-close-retry-001",
      ),
    );
    const archiveClose = vi
      .spyOn(
        SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.prototype,
        "close",
      )
      .mockImplementationOnce(() => {
        throw new Error("synthetic_resolved_pair_close_failure");
      });

    expect(() => resolved.close()).toThrow(
      /synthetic_resolved_pair_close_failure/i,
    );
    expect(archiveClose).toHaveBeenCalledTimes(1);
    expect(() => resolved.close()).not.toThrow();
    expect(archiveClose).toHaveBeenCalledTimes(1);
    expect(() => harness.resolver.close()).not.toThrow();
    expect(archiveClose).toHaveBeenCalledTimes(2);
  });

  it("retains and retries target stores when resolver cleanup close fails", async () => {
    const harness = await makeHarness();
    const pair = await harness.baseFactory.create();
    rememberClosable(pair);
    harness.resolver.register(pair, {
      snapshotCreatedAt: harness.snapshot.payload.createdAt,
      payloadDigest: harness.snapshot.payloadDigest,
    });

    const verification = vi
      .spyOn(SqliteLotteryEvidenceCaptureAuditSink.prototype, "verifyChain")
      .mockRejectedValueOnce(
        new Error("synthetic_resolver_verification_failure"),
      );
    const archiveClose = vi
      .spyOn(
        SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.prototype,
        "close",
      )
      .mockImplementationOnce(() => {
        throw new Error("synthetic_archive_close_failure");
      });

    await expect(
      harness.resolver.resolve(
        pointerFor(
          pair,
          harness.snapshot.payloadDigest,
          "resolver-close-retry-001",
        ),
      ),
    ).rejects.toThrow(
      /could not be reopened.*synthetic_resolver_verification_failure/i,
    );

    expect(verification).toHaveBeenCalledTimes(1);
    expect(archiveClose).toHaveBeenCalledTimes(1);
    expect(() => harness.resolver.close()).not.toThrow();
    expect(archiveClose).toHaveBeenCalledTimes(2);
  });
  it("preserves a committed pair and reports committed-but-unresolvable when post-CAS resolution fails", async () => {
    const harness = await makeHarness();
    let allocatedPair: LotteryEvidenceCaptureRecoveryTargetPair | undefined;
    const captureFactory = {
      async create() {
        const pair = await harness.baseFactory.create();
        allocatedPair = pair;
        rememberClosable(pair);
        return pair;
      },
    };
    const unavailableResolver: LotteryEvidenceCaptureRecoveryTargetPairResolverContract =
      {
        register() {
          /* deterministic fault: registry acknowledgement is simulated */
        },
        async resolve() {
          throw new Error("synthetic_registry_unavailable_after_commit");
        },
      };

    const result = await harness
      .createOrchestrator({
        targetPairFactory: captureFactory,
        targetPairResolver: unavailableResolver,
      })
      .recover({
        snapshot: harness.snapshot,
        activationId: "e2e-committed-unresolvable-001",
      });

    if (result.disposition !== "committed-but-unresolvable") {
      throw new Error(
        "Post-commit resolver failure was not reported explicitly",
      );
    }
    expect(result.error).toMatch(
      /synthetic_registry_unavailable_after_commit/i,
    );
    expect(allocatedPair?.state).toBe("closed");
    expect(
      allocatedPair ? existsSync(allocatedPair.directoryPath) : false,
    ).toBe(true);
    expect(
      allocatedPair
        ? existsSync(join(allocatedPair.directoryPath, "audit.sqlite"))
        : false,
    ).toBe(true);
    expect(
      allocatedPair
        ? existsSync(join(allocatedPair.directoryPath, "archive.sqlite"))
        : false,
    ).toBe(true);
    const pointer = await harness.activationStore.readCurrent();
    expect(pointer?.activationId).toBe("e2e-committed-unresolvable-001");
  });

  it("rejects startup resolution during FREEZING before reading the live pointer", async () => {
    const harness = await makeHarness();
    const coordinator = harness.quiescenceHost.dependency.coordinator;
    const readCurrent = vi.spyOn(harness.activationStore, "readCurrent");
    const resolve = vi.spyOn(harness.resolver, "resolve");
    const attempt = coordinator.beginFreeze();

    try {
      const result = await harness.createOrchestrator().resolveCurrent();
      expect(result).toMatchObject({
        disposition: "recovery-required",
        reason: "quiescence-admission",
      });
      expect(readCurrent).not.toHaveBeenCalled();
      expect(resolve).not.toHaveBeenCalled();
      expect(coordinator.getStatus()).toMatchObject({
        mode: "FREEZING",
        activeLeaseCount: 0,
      });
    } finally {
      coordinator.abortFreezeBeforeDiagnostic(
        attempt,
        "startup_resolution_admission_test",
      );
    }
  });

  it("holds a quiescence lease through asynchronous startup target verification", async () => {
    const harness = await makeHarness();
    const orchestrator = harness.createOrchestrator();
    const coordinator = harness.quiescenceHost.dependency.coordinator;
    const activation = await orchestrator.recover({
      snapshot: harness.snapshot,
      activationId: "startup-resolution-lease-001",
    });
    if (!isSuccessful(activation))
      throw new Error("Expected an active pair before startup resolution");
    rememberClosable(activation.targetPair);
    activation.targetPair.close();

    let releaseVerification!: () => void;
    let signalVerificationStarted!: () => void;
    const verificationGate = new Promise<void>((resolveGate) => {
      releaseVerification = resolveGate;
    });
    const verificationStarted = new Promise<void>((resolveStarted) => {
      signalVerificationStarted = resolveStarted;
    });
    const originalVerifyChain =
      SqliteLotteryEvidenceCaptureAuditSink.prototype.verifyChain;
    const verifySpy = vi
      .spyOn(SqliteLotteryEvidenceCaptureAuditSink.prototype, "verifyChain")
      .mockImplementation(async function (
        this: SqliteLotteryEvidenceCaptureAuditSink,
      ) {
        signalVerificationStarted();
        await verificationGate;
        return originalVerifyChain.call(this);
      });

    let attempt: ReturnType<typeof coordinator.beginFreeze> | undefined;
    try {
      const resolutionPromise = orchestrator.resolveCurrent();
      await verificationStarted;

      attempt = coordinator.beginFreeze();
      const pending = await coordinator.waitForDrain(attempt, 25, 2);
      expect(pending).toMatchObject({
        disposition: "drain-pending",
        activeLeaseCount: 1,
      });

      releaseVerification();
      const resolution = await resolutionPromise;
      if (resolution.disposition !== "active-and-verified")
        throw new Error(
          "Expected startup resolution to verify the active pair",
        );
      rememberClosable(resolution.targetPair);
      resolution.targetPair.close();

      const drained = await coordinator.waitForDrain(attempt, 1_000, 1);
      expect(drained.disposition).toBe("frozen");
      if (drained.disposition !== "frozen")
        throw new Error("Expected startup resolution lease to drain");
      attempt = undefined;
      coordinator.completeFreeze(drained.capability, "a".repeat(64));
      expect(coordinator.getStatus()).toMatchObject({
        mode: "OPEN",
        activeLeaseCount: 0,
      });
    } finally {
      releaseVerification();
      verifySpy.mockRestore();
      if (attempt) {
        coordinator.abortFreezeBeforeDiagnostic(
          attempt,
          "startup_resolution_test_cleanup",
        );
      }
    }
  });

  it("fails the startup gate closed for missing, unknown, digest-mismatched and untrusted pointers", async () => {
    const harness = await makeHarness();

    const missing = await harness.createOrchestrator().resolveCurrent();
    expect(missing).toMatchObject({
      disposition: "recovery-required",
      reason: "live-pointer-missing",
    });

    const malformed = await harness
      .createOrchestrator({
        activationStore: {
          async readCurrent() {
            return {
              generation: 0,
              activationId: "malformed-startup-pointer",
              payloadDigest: harness.snapshot.payloadDigest,
              auditStoreId: "audit-malformed-startup",
              archiveStoreId: "archive-malformed-startup",
            } as unknown as LotteryEvidenceCaptureRecoveryLiveStatePointer;
          },
          async compareAndSwap() {
            return false;
          },
        },
      })
      .resolveCurrent();
    expect(malformed).toMatchObject({
      disposition: "recovery-required",
      reason: "live-pointer-malformed",
    });

    const unknownPointer: LotteryEvidenceCaptureRecoveryLiveStatePointer = {
      generation: 1,
      activationId: "unknown-startup-pointer",
      payloadDigest: harness.snapshot.payloadDigest,
      auditStoreId: "audit-unknown-startup",
      archiveStoreId: "archive-unknown-startup",
    };
    const unknown = await harness
      .createOrchestrator({
        activationStore: {
          async readCurrent() {
            return unknownPointer;
          },
          async compareAndSwap() {
            return false;
          },
        },
      })
      .resolveCurrent();
    expect(unknown.disposition).toBe("recovery-required");

    const pair = await harness.baseFactory.create();
    rememberClosable(pair);
    const emptySnapshot = createLotteryEvidenceCaptureRecoverySnapshot({
      schemaVersion: 1,
      createdAt: harness.snapshot.payload.createdAt,
      auditEvents: [],
      auditChain: [],
      checkpointOutbox: [],
      archiveEntries: [],
    });
    harness.resolver.register(pair, {
      snapshotCreatedAt: emptySnapshot.payload.createdAt,
      payloadDigest: emptySnapshot.payloadDigest,
    });
    pair.close();

    const wrongDigest =
      harness.snapshot.payloadDigest === "f".repeat(64)
        ? "e".repeat(64)
        : "f".repeat(64);
    const digestPointer = pointerFor(
      pair,
      wrongDigest,
      "digest-mismatch-startup",
    );
    const digestMismatch = await harness
      .createOrchestrator({
        activationStore: {
          async readCurrent() {
            return digestPointer;
          },
          async compareAndSwap() {
            return false;
          },
        },
      })
      .resolveCurrent();
    expect(digestMismatch.disposition).toBe("recovery-required");

    const untrustedPointer = pointerFor(
      pair,
      emptySnapshot.payloadDigest,
      "untrusted-startup",
    );
    const invalidTrust: LotteryEvidenceCaptureSqliteRecoveryTrust = {
      ...harness.trust,
      anchor: { ...harness.trust.anchor, auditEventSequence: 0 },
    };
    const untrusted = await harness
      .createOrchestrator({
        activationStore: {
          async readCurrent() {
            return untrustedPointer;
          },
          async compareAndSwap() {
            return false;
          },
        },
        trust: invalidTrust,
      })
      .resolveCurrent();
    expect(untrusted.disposition).toBe("recovery-required");
    expect(untrusted).toMatchObject({
      reason: "active-target-pair-unresolvable-or-untrusted",
    });
  });

  it("treats an identical activation retry as already active without allocating another pair", async () => {
    const harness = await makeHarness();
    const orchestrator = harness.createOrchestrator();
    const first = await orchestrator.recover({
      snapshot: harness.snapshot,
      activationId: "e2e-idempotent-001",
    });
    expect(first.disposition).toBe("active-and-verified");
    if (!isSuccessful(first)) throw new Error("Expected first activation");
    rememberClosable(first.targetPair);
    expect(harness.allocationCount()).toBe(1);
    first.targetPair.close();

    const second = await orchestrator.recover({
      snapshot: harness.snapshot,
      activationId: "e2e-idempotent-001",
    });
    expect(second.disposition).toBe("already-active");
    if (!isSuccessful(second))
      throw new Error("Expected idempotent active resolution");
    rememberClosable(second.targetPair);
    expect(harness.allocationCount()).toBe(1);
    expect(second.pointer).toEqual(first.pointer);
    expect(second.pointer.generation).toBe(1);
  });
});
