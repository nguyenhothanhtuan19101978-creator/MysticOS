import { generateKeyPairSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import { createLotteryEvidenceCaptureAuditCheckpoint } from "./LotteryEvidenceCaptureAuditCheckpoint.js";
import {
  createLotteryEvidenceCaptureAuditCheckpointArchiveRecord,
  type LotteryEvidenceCaptureAuditCheckpointArchivePublisher,
  type LotteryEvidenceCaptureAuditCheckpointArchiveReader,
} from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import { createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry } from "./LotteryEvidenceCaptureAuditCheckpointArchiveChain.js";
import { serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry } from "./LotteryEvidenceCaptureAuditCheckpointArchiveStore.js";
import { runLotteryEvidenceCaptureRecoveryDrill } from "./LotteryEvidenceCaptureRecoveryDrill.js";

function fixture() {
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
  private readonly values = new Map<string, string>();
  private readonly order: string[] = [];

  seed(id: string, bytes: string) {
    this.values.set(id, bytes);
    this.order.push(id);
  }

  async append(canonicalRecord: string) {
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
    const destination = new MemoryArchive();
    let clock = 100;
    const result = await runLotteryEvidenceCaptureRecoveryDrill({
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
  });

  it("fails closed when the source is behind the independently anchored head", async () => {
    const data = fixture();
    await expect(
      runLotteryEvidenceCaptureRecoveryDrill({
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
