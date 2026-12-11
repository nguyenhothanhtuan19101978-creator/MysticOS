import { generateKeyPairSync } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { openLotteryEvidenceCaptureAttemptLedgerTestHost } from "./LotteryEvidenceCaptureAttemptLedgerTestSupport.js";
import { createLotteryEvidenceCaptureAuditCheckpoint } from "./LotteryEvidenceCaptureAuditCheckpoint.js";
import {
  createLotteryEvidenceCaptureAuditCheckpointArchiveRecord,
  type LotteryEvidenceCaptureAuditCheckpointArchivePublisher,
  type LotteryEvidenceCaptureAuditCheckpointArchiveReader,
} from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import { createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry } from "./LotteryEvidenceCaptureAuditCheckpointArchiveChain.js";
import {
  appendLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
  parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
  readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain,
  serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
} from "./LotteryEvidenceCaptureAuditCheckpointArchiveStore.js";

let host!: ReturnType<typeof openLotteryEvidenceCaptureAttemptLedgerTestHost>;
let rootDirectory!: string;

beforeEach(() => {
  rootDirectory = mkdtempSync(join(tmpdir(), "mystic-checkpoint-store-test-"));
  host = openLotteryEvidenceCaptureAttemptLedgerTestHost(rootDirectory);
});

afterEach(() => {
  host.close();
  rmSync(rootDirectory, { recursive: true, force: true });
});

function createFixture() {
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  const trustedKeys = {
    resolve: async (keyId: string, keyVersion: number) =>
      keyId === "test-key" && keyVersion === 1
        ? { publicKey, status: "trusted" as const }
        : null,
  };
  const firstCheckpoint = createLotteryEvidenceCaptureAuditCheckpoint(
    [],
    privateKey,
    "2026-12-05T08:00:00.000Z",
  );
  const firstRecord = createLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
    archiveRecordId: "store-checkpoint-000001",
    keyId: "test-key",
    keyVersion: 1,
    archivedAt: "2026-12-05T08:00:01.000Z",
    checkpoint: firstCheckpoint,
  });
  const secondCheckpoint = createLotteryEvidenceCaptureAuditCheckpoint(
    [
      {
        sequence: 1,
        idempotency_key: "store-audit-entry-1",
        event_hash: "a".repeat(64),
        previous_chain_hash: "0".repeat(64),
        chain_hash: "b".repeat(64),
        algorithm_version: 1,
      },
    ],
    privateKey,
    "2026-12-05T08:01:00.000Z",
  );
  const secondRecord = createLotteryEvidenceCaptureAuditCheckpointArchiveRecord(
    {
      archiveRecordId: "store-checkpoint-000002",
      keyId: "test-key",
      keyVersion: 1,
      archivedAt: "2026-12-05T08:01:01.000Z",
      checkpoint: secondCheckpoint,
    },
  );
  const entries = [
    createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry({
      archiveSequence: 1,
      previousCheckpointDigest: null,
      record: firstRecord,
      privateKey,
    }),
    createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry({
      archiveSequence: 2,
      previousCheckpointDigest: firstRecord.checkpointDigest,
      record: secondRecord,
      privateKey,
    }),
  ];
  return { entries, trustedKeys };
}

class FakeArchiveProvider
  implements
    LotteryEvidenceCaptureAuditCheckpointArchivePublisher,
    LotteryEvidenceCaptureAuditCheckpointArchiveReader
{
  private readonly records = new Map<string, string>();
  private readonly orderedIds: string[] = [];

  async append(
    canonicalRecord: string,
  ): Promise<{ readonly archiveRecordId: string }> {
    const entry =
      parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
        canonicalRecord,
      );
    const id = entry.record.archiveRecordId;
    const existing = this.records.get(id);
    if (existing !== undefined) {
      if (existing !== canonicalRecord)
        throw new Error("archive overwrite forbidden");
      return { archiveRecordId: id };
    }
    this.records.set(id, canonicalRecord);
    this.orderedIds.push(id);
    return { archiveRecordId: id };
  }

  async get(archiveRecordId: string): Promise<string | null> {
    return this.records.get(archiveRecordId) ?? null;
  }

  async list(): Promise<readonly string[]> {
    return [...this.orderedIds];
  }
}

describe("LotteryEvidenceCaptureAuditCheckpointArchiveStore", () => {
  it("round-trips canonical chain-entry bytes without dropping link metadata", () => {
    const { entries } = createFixture();
    const serialized =
      serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
        entries[1],
      );
    const parsed =
      parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(serialized);
    expect(parsed).toEqual(entries[1]);
    expect(
      serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(parsed),
    ).toBe(serialized);
  });

  it("rejects non-canonical bytes and unknown envelope fields", () => {
    const { entries } = createFixture();
    const serialized =
      serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
        entries[0],
      );
    expect(() =>
      parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
        " " + serialized,
      ),
    ).toThrow("not canonical");
    const altered = JSON.parse(serialized) as Record<string, unknown>;
    altered.injected = "untrusted";
    expect(() =>
      parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
        JSON.stringify(altered),
      ),
    ).toThrow("fields are malformed");
  });

  it("appends and reads the complete two-entry chain through publisher and reader ports", async () => {
    const { entries, trustedKeys } = createFixture();
    const provider = new FakeArchiveProvider();
    for (const entry of entries) {
      await expect(
        appendLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry({
          entry,
          publisher: provider,
          dependency: host.dependency,
        }),
      ).resolves.toEqual({ archiveRecordId: entry.record.archiveRecordId });
    }
    const result =
      await readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
        reader: provider,
        trustedKeys,
      });
    expect(result).toMatchObject({
      valid: true,
      verifiedRecordCount: 2,
      headArchiveSequence: 2,
      loadedRecordIds: ["store-checkpoint-000001", "store-checkpoint-000002"],
      errors: [],
    });
  });

  it("guards a direct chain-entry append with its own archive.append lease", async () => {
    const { entries } = createFixture();
    const provider = new FakeArchiveProvider();
    let observedOperation: string | undefined;
    let observedParticipants: readonly string[] | undefined;
    const observingPublisher: LotteryEvidenceCaptureAuditCheckpointArchivePublisher =
      {
        append: async (canonicalRecord) => {
          const snapshot =
            host.dependency.coordinator.getCurrentOperationSnapshot();
          observedOperation = snapshot?.operationKind;
          observedParticipants = snapshot?.participantIds;
          return provider.append(canonicalRecord);
        },
      };

    await appendLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry({
      entry: entries[0],
      publisher: observingPublisher,
      dependency: host.dependency,
    });

    expect(observedOperation).toBe("direct:archive.append");
    expect(observedParticipants).toContain("archive.append");
    expect(host.dependency.coordinator.getStatus().activeLeaseCount).toBe(0);
  });

  it("fails closed when the provider returns bytes under a different record identity", async () => {
    const { entries, trustedKeys } = createFixture();
    const provider = new FakeArchiveProvider();
    await appendLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry({
      entry: entries[0],
      publisher: provider,
      dependency: host.dependency,
    });
    const mismatchedReader: LotteryEvidenceCaptureAuditCheckpointArchiveReader =
      {
        get: async () =>
          serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
            entries[0],
          ),
        list: async () => ["unexpected-record-id"],
      };
    const result =
      await readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
        reader: mismatchedReader,
        trustedKeys,
      });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("archive_record_identity_mismatch_at_1");
  });

  it("fails closed when a listed archive object is missing", async () => {
    const { trustedKeys } = createFixture();
    const reader: LotteryEvidenceCaptureAuditCheckpointArchiveReader = {
      get: async () => null,
      list: async () => ["missing-checkpoint"],
    };
    const result =
      await readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
        reader,
        trustedKeys,
      });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("archive_record_missing_at_1");
  });
});
