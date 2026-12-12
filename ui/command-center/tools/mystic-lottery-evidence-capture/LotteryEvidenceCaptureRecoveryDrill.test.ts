import { generateKeyPairSync } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { openLotteryEvidenceCaptureQuiescenceHost } from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";
import { createLotteryEvidenceCaptureAuditCheckpoint } from "./LotteryEvidenceCaptureAuditCheckpoint.js";
import {
  createLotteryEvidenceCaptureAuditCheckpointArchiveRecord,
  type LotteryEvidenceCaptureAuditCheckpointArchivePublisher,
  type LotteryEvidenceCaptureAuditCheckpointArchiveReader,
} from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import { createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry } from "./LotteryEvidenceCaptureAuditCheckpointArchiveChain.js";
import { serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry } from "./LotteryEvidenceCaptureAuditCheckpointArchiveStore.js";
import { runLotteryEvidenceCaptureRecoveryDrill } from "./LotteryEvidenceCaptureRecoveryDrill.js";

const roots: string[] = [];
const hosts: ReturnType<typeof openLotteryEvidenceCaptureQuiescenceHost>[] = [];

afterEach(() => {
  for (const host of hosts.splice(0).reverse()) host.close();
  for (const root of roots.splice(0))
    rmSync(root, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 100,
    });
});

function fixture() {
  const root = mkdtempSync(join(tmpdir(), "mystic-recovery-drill-"));
  roots.push(root);
  const host = openLotteryEvidenceCaptureQuiescenceHost({
    databasePath: join(root, "quiescence.sqlite"),
  });
  hosts.push(host);
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  const trustedKeys = {
    resolve: async (keyId: string, keyVersion: number) =>
      keyId === "synthetic-recovery-key" && keyVersion === 1
        ? { publicKey, status: "trusted" as const }
        : null,
  };
  const auditEntries = [1, 2, 3].map((sequence) => ({
    sequence,
    idempotency_key: "synthetic-recovery-event-" + sequence,
    event_hash: ["a", "b", "c"][sequence - 1].repeat(64),
    previous_chain_hash:
      sequence === 1
        ? "0".repeat(64)
        : ["a", "b", "c"][sequence - 2].repeat(64),
    chain_hash: ["d", "e", "f"][sequence - 1].repeat(64),
    algorithm_version: 1,
  }));
  const records = [0, 1, 2].map((sequence) => {
    const checkpoint = createLotteryEvidenceCaptureAuditCheckpoint(
      auditEntries.slice(0, sequence),
      privateKey,
      new Date(Date.UTC(2026, 11, 5, 8, sequence)).toISOString(),
    );
    return createLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
      archiveRecordId:
        "synthetic-recovery-" + String(sequence + 1).padStart(6, "0"),
      keyId: "synthetic-recovery-key",
      keyVersion: 1,
      archivedAt: new Date(Date.UTC(2026, 11, 5, 8, sequence, 1)).toISOString(),
      checkpoint,
    });
  });
  const entries = records.map((record, index) =>
    createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry({
      archiveSequence: index + 1,
      previousCheckpointDigest:
        index === 0 ? null : records[index - 1].checkpointDigest,
      record,
      privateKey,
    }),
  );
  const source = new MemoryArchive();
  for (const entry of entries) {
    const bytes =
      serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(entry);
    source.seed(entry.record.archiveRecordId, bytes);
  }
  return {
    dependency: host.dependency,
    source,
    trustedKeys,
    expectedHeadCheckpointDigest: records[records.length - 1].checkpointDigest,
  };
}

class MemoryArchive
  implements
    LotteryEvidenceCaptureAuditCheckpointArchivePublisher,
    LotteryEvidenceCaptureAuditCheckpointArchiveReader
{
  private readonly onAppend?: () => void;

  constructor(onAppend?: () => void) {
    this.onAppend = onAppend;
  }

  private readonly values = new Map<string, string>();
  private readonly order: string[] = [];

  seed(id: string, bytes: string) {
    this.values.set(id, bytes);
    this.order.push(id);
  }

  async append(canonicalRecord: string) {
    this.onAppend?.();
    const parsed = JSON.parse(canonicalRecord) as {
      record: { archiveRecordId: string };
    };
    const id = parsed.record.archiveRecordId;
    const existing = this.values.get(id);
    if (existing !== undefined) {
      if (existing !== canonicalRecord)
        throw new Error("archive overwrite forbidden");
      return { archiveRecordId: id };
    }
    this.values.set(id, canonicalRecord);
    this.order.push(id);
    return { archiveRecordId: id };
  }

  async get(id: string) {
    return this.values.get(id) ?? null;
  }
  async list() {
    return [...this.order];
  }
}

describe("LotteryEvidenceCaptureRecoveryDrill", () => {
  it("restores the complete anchored chain and verifies exact bytes and signatures", async () => {
    const data = fixture();
    const observed: Array<{ leaseId: string; operationKind: string }> = [];
    const destination = new MemoryArchive(() => {
      const scope = data.dependency.coordinator.getCurrentOperationSnapshot();
      if (!scope)
        throw new Error("archive append has no recovery operation scope");
      observed.push({
        leaseId: scope.leaseId,
        operationKind: scope.operationKind,
      });
    });
    let clock = 100;
    const result = await runLotteryEvidenceCaptureRecoveryDrill({
      dependency: data.dependency,
      source: data.source,
      destination,
      trustedKeys: data.trustedKeys,
      expectedArchiveSequence: 3,
      expectedHeadCheckpointDigest: data.expectedHeadCheckpointDigest,
      nowMilliseconds: () => (clock += 25),
    });
    expect(result).toEqual({
      status: "verified",
      restoredRecordCount: 3,
      archiveSequence: 3,
      headCheckpointDigest: data.expectedHeadCheckpointDigest,
      elapsedMilliseconds: 25,
    });
    expect(await destination.list()).toEqual(await data.source.list());
    expect(observed).toHaveLength(3);
    expect(observed.map((scope) => scope.operationKind)).toEqual([
      "recovery.restore",
      "recovery.restore",
      "recovery.restore",
    ]);
    expect(new Set(observed.map((scope) => scope.leaseId)).size).toBe(1);
    expect(data.dependency.coordinator.getStatus().activeLeaseCount).toBe(0);
  });

  it("rejects direct drill admission during FREEZING before destination writes", async () => {
    const data = fixture();
    const destination = new MemoryArchive();
    const coordinator = data.dependency.coordinator;
    const freeze = coordinator.beginFreeze();
    try {
      await expect(
        runLotteryEvidenceCaptureRecoveryDrill({
          dependency: data.dependency,
          source: data.source,
          destination,
          trustedKeys: data.trustedKeys,
          expectedArchiveSequence: 3,
          expectedHeadCheckpointDigest: data.expectedHeadCheckpointDigest,
        }),
      ).rejects.toThrow(/FREEZING/);
      expect(await destination.list()).toEqual([]);
      expect(coordinator.getStatus().activeLeaseCount).toBe(0);
    } finally {
      coordinator.abortFreezeBeforeDiagnostic(
        freeze,
        "test_recovery_drill_freezing",
      );
    }
  });

  it("fails closed when the source is behind the independently anchored head", async () => {
    const data = fixture();
    await expect(
      runLotteryEvidenceCaptureRecoveryDrill({
        dependency: data.dependency,
        source: data.source,
        destination: new MemoryArchive(),
        trustedKeys: data.trustedKeys,
        expectedArchiveSequence: 4,
        expectedHeadCheckpointDigest: "f".repeat(64),
      }),
    ).rejects.toThrow("does not match the independently anchored archive head");
  });

  it("fails closed when the source chain has invalid signatures", async () => {
    const data = fixture();
    const revoked = {
      resolve: async () => ({
        publicKey: generateKeyPairSync("ed25519").publicKey,
        status: "trusted" as const,
      }),
    };
    await expect(
      runLotteryEvidenceCaptureRecoveryDrill({
        dependency: data.dependency,
        source: data.source,
        destination: new MemoryArchive(),
        trustedKeys: revoked,
        expectedArchiveSequence: 3,
        expectedHeadCheckpointDigest: data.expectedHeadCheckpointDigest,
      }),
    ).rejects.toThrow("source chain verification failed");
  });

  it("rejects a non-monotonic drill clock", async () => {
    const data = fixture();
    const times = [200, 199];
    await expect(
      runLotteryEvidenceCaptureRecoveryDrill({
        dependency: data.dependency,
        source: data.source,
        destination: new MemoryArchive(),
        trustedKeys: data.trustedKeys,
        expectedArchiveSequence: 3,
        expectedHeadCheckpointDigest: data.expectedHeadCheckpointDigest,
        nowMilliseconds: () => times.shift()!,
      }),
    ).rejects.toThrow("clock moved backwards");
  });
});
