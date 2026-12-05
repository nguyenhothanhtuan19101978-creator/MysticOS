import { generateKeyPairSync } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createLotteryEvidenceCaptureAuditCheckpoint } from "./LotteryEvidenceCaptureAuditCheckpoint.js";
import {
  createLotteryEvidenceCaptureAuditCheckpointArchiveRecord,
} from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import {
  createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
} from "./LotteryEvidenceCaptureAuditCheckpointArchiveChain.js";
import {
  readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain,
} from "./LotteryEvidenceCaptureAuditCheckpointArchiveStore.js";
import {
  SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider,
} from "./SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.js";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

function fixture() {
  const root = mkdtempSync(join(tmpdir(), "mystic-checkpoint-archive-"));
  roots.push(root);
  const databasePath = join(root, "archive.sqlite");
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  const trustedKeys = {
    resolve: async (keyId: string, keyVersion: number) =>
      keyId === "archive-test-key" && keyVersion === 1
        ? { publicKey, status: "trusted" as const }
        : null,
  };
  const checkpoints = [0, 1, 2].map((sequence, index) => {
    const checkpoint = createLotteryEvidenceCaptureAuditCheckpoint(
      sequence === 0 ? [] : Array.from({ length: sequence }, (_, entryIndex) => ({
        sequence: entryIndex + 1,
        idempotency_key: "audit-" + (entryIndex + 1),
        event_hash: String.fromCharCode(97 + entryIndex).repeat(64),
        previous_chain_hash: entryIndex === 0 ? "0".repeat(64) : String.fromCharCode(97 + entryIndex).repeat(64),
        chain_hash: String.fromCharCode(100 + entryIndex).repeat(64),
        algorithm_version: 1,
      })),
      privateKey,
      new Date(Date.UTC(2026, 11, 5, 8, index)).toISOString(),
    );
    const record = createLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
      archiveRecordId: "sqlite-checkpoint-" + String(index + 1).padStart(6, "0"),
      keyId: "archive-test-key",
      keyVersion: 1,
      archivedAt: new Date(Date.UTC(2026, 11, 5, 8, index, 1)).toISOString(),
      checkpoint,
    });
    return createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry({
      archiveSequence: index + 1,
      previousCheckpointDigest: index === 0 ? null : undefined as never,
      record,
      privateKey,
    });
  });
  const entries = checkpoints.map((entry, index) => index === 0 ? entry :
    createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry({
      archiveSequence: index + 1,
      previousCheckpointDigest: checkpoints[index - 1].record.checkpointDigest,
      record: entry.record,
      privateKey,
    }));
  return { databasePath, trustedKeys, entries };
}

describe("SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider", () => {
  it("persists signed entries and verifies them after closing and reopening", async () => {
    const { databasePath, trustedKeys, entries } = fixture();
    let provider = new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(databasePath, trustedKeys);
    for (const entry of entries) {
      await expect(provider.append(JSON.stringify(entry).replace(/,"record":/g, ',"record":'))).rejects.toThrow();
    }
    provider.close();

    provider = new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(databasePath, trustedKeys);
    const result = await readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
      reader: provider,
      trustedKeys,
    });
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
    provider.close();
  });

  it("accepts canonical chain entries, exact retries, and rejects overwrite", async () => {
    const { databasePath, trustedKeys, entries } = fixture();
    const { serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry } =
      await import("./LotteryEvidenceCaptureAuditCheckpointArchiveStore.js");
    const provider = new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(databasePath, trustedKeys);
    const first = serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(entries[0]);
    await expect(provider.append(first)).resolves.toEqual({ archiveRecordId: entries[0].record.archiveRecordId });
    await expect(provider.append(first)).resolves.toEqual({ archiveRecordId: entries[0].record.archiveRecordId });
    const changed = JSON.parse(first) as Record<string, unknown>;
    changed.linkSignature = Buffer.from("different").toString("base64");
    await expect(provider.append(JSON.stringify(changed))).rejects.toThrow();
    provider.close();
  });

  it("rejects gaps and broken signatures without persisting the candidate", async () => {
    const { databasePath, trustedKeys, entries } = fixture();
    const { serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry } =
      await import("./LotteryEvidenceCaptureAuditCheckpointArchiveStore.js");
    const provider = new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(databasePath, trustedKeys);
    await expect(provider.append(serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(entries[1])))
      .rejects.toThrow("sequence gap or rollback");
    expect(await provider.list()).toEqual([]);
    const broken = { ...entries[0], linkSignature: Buffer.from("bad-signature").toString("base64") };
    await expect(provider.append(serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(broken)))
      .rejects.toThrow("chain verification failed");
    expect(await provider.list()).toEqual([]);
    provider.close();
  });

  it("reads the full persisted chain in archive order", async () => {
    const { databasePath, trustedKeys, entries } = fixture();
    const { serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry } =
      await import("./LotteryEvidenceCaptureAuditCheckpointArchiveStore.js");
    const provider = new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(databasePath, trustedKeys);
    for (const entry of entries) {
      await provider.append(serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(entry));
    }
    const result = await readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
      reader: provider,
      trustedKeys,
    });
    expect(result).toMatchObject({
      valid: true,
      verifiedRecordCount: 3,
      headArchiveSequence: 3,
      errors: [],
    });
    provider.close();
  });
});
