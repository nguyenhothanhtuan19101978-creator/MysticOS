import { generateKeyPairSync } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement } from "./LotteryEvidenceCaptureIndependentRecoveryAnchor.js";
import { createLotteryEvidenceCaptureRecoverySnapshot } from "./LotteryEvidenceCaptureRecoverySnapshot.js";
import { SqliteLotteryEvidenceCaptureRecoveryActivationStore } from "./SqliteLotteryEvidenceCaptureRecoveryActivationStore.js";
import { openLotteryEvidenceCaptureQuiescenceHost } from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";
import {
  promoteLotteryEvidenceCaptureRecoveryCandidate,
  type LotteryEvidenceCaptureRecoveryActivationStore,
  type LotteryEvidenceCaptureRecoveryLiveStatePointer,
} from "./LotteryEvidenceCaptureRecoveryActivation.js";
import type {
  LotteryEvidenceCaptureSqliteRecoveryAuditStore,
  LotteryEvidenceCaptureSqliteRecoveryArchiveStore,
  LotteryEvidenceCaptureSqliteRecoveryTrust,
} from "./LotteryEvidenceCaptureSqliteRecovery.js";

const fixtureRoots: string[] = [];
const fixtureHosts: Array<
  ReturnType<typeof openLotteryEvidenceCaptureQuiescenceHost>
> = [];

afterEach(() => {
  for (const host of fixtureHosts.splice(0).reverse()) {
    try {
      host.close();
    } catch {
      /* preserve the test result */
    }
  }
  for (const root of fixtureRoots.splice(0)) {
    rmSync(root, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 100,
    });
  }
});

const createdAt = "2026-12-05T10:00:00.000Z";
const ZERO_HASH = "0".repeat(64);

function fixture(
  options: {
    mismatch?: boolean;
    loseCommitResponse?: boolean;
    conflict?: boolean;
  } = {},
) {
  const fixtureRoot = mkdtempSync(join(tmpdir(), "mystic-activation-fixture-"));
  fixtureRoots.push(fixtureRoot);
  const quiescenceHost = openLotteryEvidenceCaptureQuiescenceHost({
    databasePath: join(fixtureRoot, "quiescence.sqlite"),
  });
  fixtureHosts.push(quiescenceHost);
  const anchorKeys = generateKeyPairSync("ed25519");
  const anchorTrustedKeys = {
    async resolve(keyId: string, keyVersion: number) {
      return keyId === "activation-anchor" && keyVersion === 1
        ? { publicKey: anchorKeys.publicKey, status: "trusted" as const }
        : null;
    },
  };
  const archiveTrustedKeys = {
    async resolve() {
      return null;
    },
  };
  const anchor = createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
    {
      statement: {
        schemaVersion: 1,
        domain: "mystic-lottery-independent-recovery-anchor-v1",
        anchorSequence: 1,
        previousAnchorDigest: null,
        auditEventSequence: 0,
        auditHeadHash: ZERO_HASH,
        archiveSequence: 0,
        archiveHeadCheckpointDigest: null,
        checkpointSequence: 0,
        checkpointDigest: null,
        issuedAt: createdAt,
        keyId: "activation-anchor",
        keyVersion: 1,
      },
      privateKey: anchorKeys.privateKey,
    },
  );
  const trust: LotteryEvidenceCaptureSqliteRecoveryTrust = {
    anchor,
    anchorTrustedKeys,
    archiveTrustedKeys,
  };
  const snapshot = createLotteryEvidenceCaptureRecoverySnapshot({
    schemaVersion: 1,
    createdAt,
    auditEvents: [],
    auditChain: [],
    checkpointOutbox: [],
    archiveEntries: [],
  });
  const auditTarget: LotteryEvidenceCaptureSqliteRecoveryAuditStore = {
    exportRecoverySnapshotParts(value) {
      return {
        createdAt: options.mismatch ? "2026-12-05T10:01:00.000Z" : value,
        auditEvents: [],
        auditChain: [],
        checkpointOutbox: [],
      };
    },
    restoreRecoverySnapshotParts() {
      throw new Error("not_used");
    },
  };
  const archiveTarget: LotteryEvidenceCaptureSqliteRecoveryArchiveStore = {
    async exportCanonicalEntries() {
      return [];
    },
    async list() {
      return [];
    },
    async restoreCanonicalEntries() {
      throw new Error("not_used");
    },
  };

  let current: LotteryEvidenceCaptureRecoveryLiveStatePointer | null = null;
  const activationStore: LotteryEvidenceCaptureRecoveryActivationStore = {
    async readCurrent() {
      return current;
    },
    async compareAndSwap({ expectedGeneration, next }) {
      if (options.conflict || (current?.generation ?? 0) !== expectedGeneration)
        return false;
      current = next;
      if (options.loseCommitResponse)
        throw new Error("synthetic_response_lost");
      return true;
    },
  };
  return {
    snapshot,
    trust,
    auditTarget,
    archiveTarget,
    activationStore,
    dependency: quiescenceHost.dependency,
    readCurrent: () => current,
  };
}

const candidate = {
  activationId: "restore-drill-001",
  auditStoreId: "audit-target-001",
  archiveStoreId: "archive-target-001",
};

describe("LotteryEvidenceCaptureRecoveryActivation", () => {
  it("holds one direct activation.cas lease across verification, CAS and exact read-back", async () => {
    const value = fixture();
    const coordinator = value.dependency.coordinator;
    const observations: Array<{
      readonly leaseId: string;
      readonly operationKind: string;
      readonly participantIds: readonly string[];
    }> = [];
    const recordLease = () => {
      const snapshot = coordinator.getCurrentOperationSnapshot();
      if (!snapshot)
        throw new Error("Activation callback ran without a quiescence lease");
      observations.push({
        leaseId: snapshot.leaseId,
        operationKind: snapshot.operationKind,
        participantIds: snapshot.participantIds,
      });
    };
    const auditTarget = {
      ...value.auditTarget,
      exportRecoverySnapshotParts(createdAt: string) {
        recordLease();
        return value.auditTarget.exportRecoverySnapshotParts(createdAt);
      },
    };
    const archiveTarget = {
      ...value.archiveTarget,
      async exportCanonicalEntries() {
        recordLease();
        return value.archiveTarget.exportCanonicalEntries();
      },
    };
    const trust = {
      ...value.trust,
      anchorTrustedKeys: {
        async resolve(keyId: string, keyVersion: number) {
          recordLease();
          return value.trust.anchorTrustedKeys.resolve(keyId, keyVersion);
        },
      },
    };
    const activationStore: LotteryEvidenceCaptureRecoveryActivationStore = {
      async readCurrent() {
        recordLease();
        return value.activationStore.readCurrent();
      },
      async compareAndSwap(input) {
        recordLease();
        return value.activationStore.compareAndSwap(input);
      },
    };

    const result = await promoteLotteryEvidenceCaptureRecoveryCandidate({
      ...value,
      auditTarget,
      archiveTarget,
      trust,
      activationStore,
      candidate,
    });

    expect(result.disposition).toBe("promoted");
    expect(observations.length).toBeGreaterThanOrEqual(5);
    expect(new Set(observations.map((item) => item.leaseId)).size).toBe(1);
    expect(
      observations.every(
        (item) => item.operationKind === "direct:activation.cas",
      ),
    ).toBe(true);
    expect(
      observations.every((item) =>
        item.participantIds.includes("activation.cas"),
      ),
    ).toBe(true);
    expect(coordinator.getStatus().activeLeaseCount).toBe(0);
  });

  it("reuses an ambient recovery.orchestrator lease for the complete activation promotion", async () => {
    const value = fixture();
    const coordinator = value.dependency.coordinator;
    const observedLeaseIds: string[] = [];
    const activationStore: LotteryEvidenceCaptureRecoveryActivationStore = {
      async readCurrent() {
        const snapshot = coordinator.getCurrentOperationSnapshot();
        if (!snapshot)
          throw new Error("Activation read ran without a parent lease");
        observedLeaseIds.push(snapshot.leaseId);
        return value.activationStore.readCurrent();
      },
      async compareAndSwap(input) {
        const snapshot = coordinator.getCurrentOperationSnapshot();
        if (!snapshot)
          throw new Error("Activation CAS ran without a parent lease");
        observedLeaseIds.push(snapshot.leaseId);
        return value.activationStore.compareAndSwap(input);
      },
    };

    let parentLeaseId: string | null = null;
    await coordinator.runOperation("recovery.orchestrator", async () => {
      parentLeaseId =
        coordinator.getCurrentOperationSnapshot()?.leaseId ?? null;
      const result = await promoteLotteryEvidenceCaptureRecoveryCandidate({
        ...value,
        activationStore,
        candidate,
      });
      expect(result.disposition).toBe("promoted");
      const current = coordinator.getCurrentOperationSnapshot();
      expect(current?.leaseId).toBe(parentLeaseId);
      expect(current?.operationKind).toBe("recovery.orchestrator");
      expect(current?.participantIds).toContain("activation.cas");
    });

    expect(parentLeaseId).not.toBeNull();
    expect(observedLeaseIds.length).toBeGreaterThanOrEqual(3);
    expect(new Set(observedLeaseIds)).toEqual(new Set([parentLeaseId]));
    expect(coordinator.getStatus().activeLeaseCount).toBe(0);
  });

  it("rejects activation during FREEZING before reading targets or the live pointer", async () => {
    const value = fixture();
    const coordinator = value.dependency.coordinator;
    const readCurrent = vi.fn(() => value.activationStore.readCurrent());
    const auditExport = vi.spyOn(
      value.auditTarget,
      "exportRecoverySnapshotParts",
    );
    const archiveExport = vi.spyOn(
      value.archiveTarget,
      "exportCanonicalEntries",
    );
    const compareAndSwap = vi.spyOn(value.activationStore, "compareAndSwap");
    const activationStore: LotteryEvidenceCaptureRecoveryActivationStore = {
      readCurrent,
      compareAndSwap(input) {
        return value.activationStore.compareAndSwap(input);
      },
    };
    const freeze = coordinator.beginFreeze();

    try {
      await expect(
        promoteLotteryEvidenceCaptureRecoveryCandidate({
          ...value,
          activationStore,
          candidate,
        }),
      ).rejects.toThrow(/rejects new operations while mode is FREEZING/i);
    } finally {
      coordinator.abortFreezeBeforeDiagnostic(freeze, "test_abort");
    }

    expect(readCurrent).not.toHaveBeenCalled();
    expect(auditExport).not.toHaveBeenCalled();
    expect(archiveExport).not.toHaveBeenCalled();
    expect(compareAndSwap).not.toHaveBeenCalled();
    expect(value.readCurrent()).toBeNull();
    expect(coordinator.getStatus().activeLeaseCount).toBe(0);
  });

  it("promotes only an exact snapshot whose signed anchor verifies", async () => {
    const value = fixture();
    const result = await promoteLotteryEvidenceCaptureRecoveryCandidate({
      ...value,
      candidate,
    });
    expect(result.disposition).toBe("promoted");
    expect(result.pointer).toMatchObject({
      generation: 1,
      activationId: candidate.activationId,
      payloadDigest: value.snapshot.payloadDigest,
      auditStoreId: candidate.auditStoreId,
      archiveStoreId: candidate.archiveStoreId,
    });
    expect(value.readCurrent()).toEqual(result.pointer);
  });

  it("refuses promotion when restored target bytes differ from the snapshot", async () => {
    const value = fixture({ mismatch: true });
    await expect(
      promoteLotteryEvidenceCaptureRecoveryCandidate({
        ...value,
        candidate,
      }),
    ).rejects.toThrow(/do not match the verified snapshot/i);
    expect(value.readCurrent()).toBeNull();
  });

  it("refuses promotion when the signed anchor is invalid", async () => {
    const value = fixture();
    const invalidTrust = {
      ...value.trust,
      anchor: { ...value.trust.anchor, auditEventSequence: 1 },
    };
    await expect(
      promoteLotteryEvidenceCaptureRecoveryCandidate({
        ...value,
        trust: invalidTrust,
        candidate,
      }),
    ).rejects.toThrow(/signed anchor verification failed/i);
    expect(value.readCurrent()).toBeNull();
  });

  it("does not accept a schema-extended pointer as exact CAS read-back", async () => {
    const value = fixture({ loseCommitResponse: true });
    const underlying = value.activationStore;
    const activationStore: LotteryEvidenceCaptureRecoveryActivationStore = {
      async readCurrent() {
        const pointer = await underlying.readCurrent();
        return pointer
          ? ({
              ...pointer,
              unexpectedField: "must-not-be-accepted",
            } as unknown as LotteryEvidenceCaptureRecoveryLiveStatePointer)
          : null;
      },
      async compareAndSwap(input) {
        return underlying.compareAndSwap(input);
      },
    };

    await expect(
      promoteLotteryEvidenceCaptureRecoveryCandidate({
        ...value,
        activationStore,
        candidate,
      }),
    ).rejects.toThrow(/outcome is ambiguous/i);
    expect(value.readCurrent()).toMatchObject({
      generation: 1,
      activationId: candidate.activationId,
      auditStoreId: candidate.auditStoreId,
      archiveStoreId: candidate.archiveStoreId,
    });
  });

  it("does not promote after a compare-and-swap conflict", async () => {
    const value = fixture({ conflict: true });
    await expect(
      promoteLotteryEvidenceCaptureRecoveryCandidate({
        ...value,
        candidate,
      }),
    ).rejects.toThrow(/compare-and-swap conflict/i);
    expect(value.readCurrent()).toBeNull();
  });

  it("accepts an ambiguous commit only when exact pointer read-back proves it", async () => {
    const value = fixture({ loseCommitResponse: true });
    const result = await promoteLotteryEvidenceCaptureRecoveryCandidate({
      ...value,
      candidate,
    });
    expect(result.disposition).toBe("promoted");
    expect(value.readCurrent()).toEqual(result.pointer);
  });

  it("treats an exact repeat as already active without incrementing generation", async () => {
    const value = fixture();
    const first = await promoteLotteryEvidenceCaptureRecoveryCandidate({
      ...value,
      candidate,
    });
    const second = await promoteLotteryEvidenceCaptureRecoveryCandidate({
      ...value,
      candidate,
    });
    expect(first.pointer.generation).toBe(1);
    expect(second.disposition).toBe("already_active");
    expect(second.pointer).toEqual(first.pointer);
  });

  it("promotes through the durable store and recovers the active pointer after reopen", async () => {
    const root = mkdtempSync(join(tmpdir(), "mystic-activation-integration-"));
    const path = join(root, "activation.sqlite");
    let quiescenceHost:
      ReturnType<typeof openLotteryEvidenceCaptureQuiescenceHost> | undefined;
    try {
      const value = fixture();
      quiescenceHost = openLotteryEvidenceCaptureQuiescenceHost({
        databasePath: join(root, "quiescence.sqlite"),
      });
      const store = new SqliteLotteryEvidenceCaptureRecoveryActivationStore(
        path,
        quiescenceHost.dependency,
      );
      const result = await promoteLotteryEvidenceCaptureRecoveryCandidate({
        ...value,
        activationStore: store,
        dependency: quiescenceHost.dependency,
        candidate,
      });
      expect(result.disposition).toBe("promoted");
      store.close();

      const reopened = new SqliteLotteryEvidenceCaptureRecoveryActivationStore(
        path,
        quiescenceHost.dependency,
      );
      await expect(reopened.readCurrent()).resolves.toEqual(result.pointer);
      reopened.close();
    } finally {
      quiescenceHost?.close();
      rmSync(root, {
        recursive: true,
        force: true,
        maxRetries: 5,
        retryDelay: 100,
      });
    }
  });

  it("requires distinct store identities", async () => {
    const value = fixture();
    await expect(
      promoteLotteryEvidenceCaptureRecoveryCandidate({
        ...value,
        candidate: { ...candidate, archiveStoreId: candidate.auditStoreId },
      }),
    ).rejects.toThrow(/distinct audit and archive/i);
    expect(value.readCurrent()).toBeNull();
  });
});
