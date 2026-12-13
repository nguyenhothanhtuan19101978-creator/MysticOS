import { generateKeyPairSync } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import {
  existsSync,
  linkSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createLotteryEvidenceCaptureAuditCheckpoint } from "./LotteryEvidenceCaptureAuditCheckpoint.js";
import { openLotteryEvidenceCaptureQuiescenceHost } from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";
import { archiveLotteryEvidenceCaptureAuditCheckpoint } from "./LotteryEvidenceCaptureAuditCheckpointArchiveCoordinator.js";
import { createLotteryEvidenceCaptureAuditCheckpointArchiveRecord } from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import { createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry } from "./LotteryEvidenceCaptureAuditCheckpointArchiveChain.js";
import {
  readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain,
  serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
} from "./LotteryEvidenceCaptureAuditCheckpointArchiveStore.js";
import { SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider } from "./SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.js";

const roots: string[] = [];
const hosts: ReturnType<typeof openLotteryEvidenceCaptureQuiescenceHost>[] = [];
afterEach(() => {
  for (const host of hosts.splice(0).reverse()) host.close();
  for (const root of roots.splice(0))
    rmSync(root, { recursive: true, force: true });
});

function fixture() {
  const root = mkdtempSync(join(tmpdir(), "mystic-checkpoint-archive-"));
  roots.push(root);
  const databasePath = join(root, "archive.sqlite");
  const host = openLotteryEvidenceCaptureQuiescenceHost({
    databasePath: join(root, "quiescence.sqlite"),
  });
  hosts.push(host);
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  const trustedKeys = {
    resolve: async (keyId: string, keyVersion: number) =>
      keyId === "archive-test-key" && keyVersion === 1
        ? { publicKey, status: "trusted" as const }
        : null,
  };
  const records = [0, 1, 2].map((sequence, index) => {
    const checkpoint = createLotteryEvidenceCaptureAuditCheckpoint(
      sequence === 0
        ? []
        : Array.from({ length: sequence }, (_, entryIndex) => ({
            sequence: entryIndex + 1,
            idempotency_key: "audit-" + (entryIndex + 1),
            event_hash: String.fromCharCode(97 + entryIndex).repeat(64),
            previous_chain_hash:
              entryIndex === 0
                ? "0".repeat(64)
                : String.fromCharCode(97 + entryIndex).repeat(64),
            chain_hash: String.fromCharCode(100 + entryIndex).repeat(64),
            algorithm_version: 1,
          })),
      privateKey,
      new Date(Date.UTC(2026, 11, 5, 8, index)).toISOString(),
    );
    return createLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
      archiveRecordId:
        "sqlite-checkpoint-" + String(index + 1).padStart(6, "0"),
      keyId: "archive-test-key",
      keyVersion: 1,
      archivedAt: new Date(Date.UTC(2026, 11, 5, 8, index, 1)).toISOString(),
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
  return {
    databasePath,
    trustedKeys,
    entries,
    privateKey,
    dependency: host.dependency,
  };
}

describe("SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider", () => {
  it("rejects pre-existing empty, invalid-header, and incompatible databases without rewriting them", () => {
    const f = fixture();
    for (const bytes of [
      Buffer.alloc(0),
      Buffer.from("not a SQLite database"),
    ]) {
      writeFileSync(f.databasePath, bytes);
      expect(
        () =>
          new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
            f.databasePath,
            f.trustedKeys,
            f.dependency,
          ),
      ).toThrow("empty or has an invalid SQLite header");
      expect(readFileSync(f.databasePath)).toEqual(bytes);
      rmSync(f.databasePath);
    }
    const incompatible = new DatabaseSync(f.databasePath);
    incompatible.exec(
      "CREATE TABLE lottery_evidence_capture_checkpoint_archive (wrong TEXT)",
    );
    incompatible.close();
    const before = readFileSync(f.databasePath);
    expect(
      () =>
        new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
          f.databasePath,
          f.trustedKeys,
          f.dependency,
        ),
    ).toThrow(/incompatible existing SQLite schema/);
    expect(readFileSync(f.databasePath)).toEqual(before);
    const verify = new DatabaseSync(f.databasePath);
    try {
      expect(
        verify
          .prepare(
            "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'lottery_evidence_capture_checkpoint_archive'",
          )
          .get(),
      ).toBeTruthy();
      expect(
        verify
          .prepare(
            "PRAGMA table_info(lottery_evidence_capture_checkpoint_archive)",
          )
          .all(),
      ).toEqual(
        expect.arrayContaining([expect.objectContaining({ name: "wrong" })]),
      );
    } finally {
      verify.close();
    }
  });
  it("fails closed before opening the archive path without a canonical dependency", () => {
    const { databasePath, trustedKeys, dependency } = fixture();
    expect(
      () =>
        new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
          databasePath,
          trustedKeys,
          undefined as never,
        ),
    ).toThrow(/canonical quiescence coordinator dependency is required/);
    expect(existsSync(databasePath)).toBe(false);
    const forgedDependency = {
      ...dependency,
      coordinatorId: "forged-coordinator",
    };
    expect(
      () =>
        new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
          databasePath,
          trustedKeys,
          forgedDependency,
        ),
    ).toThrow(/not issued by the canonical host bootstrap/);
    expect(existsSync(databasePath)).toBe(false);
    expect(
      () =>
        new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
          dependency.databasePath,
          trustedKeys,
          dependency,
        ),
    ).toThrow(/require distinct database paths/);
    const hardLinkPath = join(
      dirname(dependency.databasePath),
      "quiescence-hardlink.sqlite",
    );
    linkSync(dependency.databasePath, hardLinkPath);
    expect(
      () =>
        new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
          hardLinkPath,
          trustedKeys,
          dependency,
        ),
    ).toThrow(/require distinct database paths/);
  });

  it("persists a signed chain and verifies it after closing and reopening", async () => {
    const { databasePath, trustedKeys, entries, dependency } = fixture();
    let provider =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        databasePath,
        trustedKeys,
        dependency,
      );
    for (const entry of entries) {
      await provider.append(
        serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(entry),
      );
    }
    expect(await provider.list()).toEqual(
      entries.map((entry) => entry.record.archiveRecordId),
    );
    provider.close();

    provider = new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
      databasePath,
      trustedKeys,
      dependency,
    );
    const result =
      await readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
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

  it("accepts exact idempotent retries and rejects overwrite", async () => {
    const { databasePath, trustedKeys, entries, dependency } = fixture();
    const provider =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        databasePath,
        trustedKeys,
        dependency,
      );
    const first =
      serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
        entries[0],
      );
    await expect(provider.append(first)).resolves.toEqual({
      archiveRecordId: entries[0].record.archiveRecordId,
    });
    await expect(provider.append(first)).resolves.toEqual({
      archiveRecordId: entries[0].record.archiveRecordId,
    });
    const changed = {
      ...entries[0],
      linkSignature: Buffer.from("different").toString("base64"),
    };
    await expect(
      provider.append(
        serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
          changed,
        ),
      ),
    ).rejects.toThrow("overwrite forbidden");
    expect(await provider.list()).toEqual([entries[0].record.archiveRecordId]);
    provider.close();
  });

  it("rejects sequence gaps and invalid link signatures without persisting them", async () => {
    const { databasePath, trustedKeys, entries, dependency } = fixture();
    const provider =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        databasePath,
        trustedKeys,
        dependency,
      );
    await expect(
      provider.append(
        serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
          entries[1],
        ),
      ),
    ).rejects.toThrow("sequence gap or rollback");
    expect(await provider.list()).toEqual([]);
    const broken = {
      ...entries[0],
      linkSignature: Buffer.from("bad-signature").toString("base64"),
    };
    await expect(
      provider.append(
        serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(broken),
      ),
    ).rejects.toThrow("chain verification failed");
    expect(await provider.list()).toEqual([]);
    provider.close();
  });

  it("refuses to extend an archive when a stored entry's previous digest is altered", async () => {
    const { databasePath, trustedKeys, entries, dependency } = fixture();
    let provider =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        databasePath,
        trustedKeys,
        dependency,
      );
    await provider.append(
      serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
        entries[0],
      ),
    );
    provider.close();

    const { DatabaseSync } = await import("node:sqlite");
    const tamper = new DatabaseSync(databasePath);
    tamper.exec(
      "DROP TRIGGER lottery_evidence_capture_checkpoint_archive_no_update",
    );
    const broken = {
      ...entries[0],
      previousCheckpointDigest: "f".repeat(64),
    };
    tamper
      .prepare(
        "UPDATE lottery_evidence_capture_checkpoint_archive SET canonical_entry = ? WHERE archive_sequence = 1",
      )
      .run(
        serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(broken),
      );
    tamper.close();

    provider = new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
      databasePath,
      trustedKeys,
      dependency,
    );
    try {
      await expect(
        provider.append(
          serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
            entries[1],
          ),
        ),
      ).rejects.toThrow("Checkpoint archive chain verification failed");
      expect(await provider.list()).toEqual([
        entries[0].record.archiveRecordId,
      ]);
    } finally {
      provider.close();
    }
  });

  it("refuses to extend an archive when a stored entry's link signature is invalid", async () => {
    const { databasePath, trustedKeys, entries, dependency } = fixture();
    let provider =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        databasePath,
        trustedKeys,
        dependency,
      );
    await provider.append(
      serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
        entries[0],
      ),
    );
    provider.close();

    const { DatabaseSync } = await import("node:sqlite");
    const tamper = new DatabaseSync(databasePath);
    tamper.exec(
      "DROP TRIGGER lottery_evidence_capture_checkpoint_archive_no_update",
    );
    const broken = {
      ...entries[0],
      linkSignature: Buffer.from("synthetic-invalid-signature").toString(
        "base64",
      ),
    };
    tamper
      .prepare(
        "UPDATE lottery_evidence_capture_checkpoint_archive SET canonical_entry = ? WHERE archive_sequence = 1",
      )
      .run(
        serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(broken),
      );
    tamper.close();

    provider = new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
      databasePath,
      trustedKeys,
      dependency,
    );
    try {
      await expect(
        provider.append(
          serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
            entries[1],
          ),
        ),
      ).rejects.toThrow("Checkpoint archive chain verification failed");
      expect(await provider.list()).toEqual([
        entries[0].record.archiveRecordId,
      ]);
    } finally {
      provider.close();
    }
  });

  it("refuses to extend an archive when a stored checkpoint record has been modified", async () => {
    const { databasePath, trustedKeys, entries, dependency } = fixture();
    let provider =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        databasePath,
        trustedKeys,
        dependency,
      );
    await provider.append(
      serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
        entries[0],
      ),
    );
    provider.close();

    const { DatabaseSync } = await import("node:sqlite");
    const tamper = new DatabaseSync(databasePath);
    tamper.exec(
      "DROP TRIGGER lottery_evidence_capture_checkpoint_archive_no_update",
    );
    const brokenRecord = {
      ...entries[0].record,
      checkpointDigest: "e".repeat(64),
    };
    const broken = { ...entries[0], record: brokenRecord };
    tamper
      .prepare(
        "UPDATE lottery_evidence_capture_checkpoint_archive SET canonical_entry = ? WHERE archive_sequence = 1",
      )
      .run(
        serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(broken),
      );
    tamper.close();

    provider = new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
      databasePath,
      trustedKeys,
      dependency,
    );
    try {
      await expect(
        provider.append(
          serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
            entries[1],
          ),
        ),
      ).rejects.toThrow("Archive checkpoint digest mismatch");
      expect(await provider.list()).toEqual([
        entries[0].record.archiveRecordId,
      ]);
    } finally {
      provider.close();
    }
  });

  it("rejects direct append and restore while the coordinator is freezing", async () => {
    const { databasePath, trustedKeys, entries, dependency } = fixture();
    const provider =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        databasePath,
        trustedKeys,
        dependency,
      );
    const freezeAttempt = dependency.coordinator.beginFreeze();
    try {
      await expect(
        provider.append(
          serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
            entries[0],
          ),
        ),
      ).rejects.toThrow(/rejects new operations while mode is FREEZING/);
      await expect(
        provider.restoreCanonicalEntries(
          entries.map(
            serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
          ),
        ),
      ).rejects.toThrow(/rejects new operations while mode is FREEZING/);
      expect(await provider.list()).toEqual([]);
    } finally {
      dependency.coordinator.abortFreezeBeforeDiagnostic(
        freezeAttempt,
        "test_archive_freeze_abort",
      );
      provider.close();
    }
  });

  it("reuses the parent operation lease for a nested direct archive append", async () => {
    const { databasePath, trustedKeys, entries, dependency } = fixture();
    const provider =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        databasePath,
        trustedKeys,
        dependency,
      );
    const parentLeaseId = await dependency.coordinator.runOperation(
      "lottery-worker.capture",
      async () => {
        const parent = dependency.coordinator.getCurrentOperationSnapshot();
        const result = await provider.append(
          serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
            entries[0],
          ),
        );
        expect(result.archiveRecordId).toBe(entries[0].record.archiveRecordId);
        expect(
          dependency.coordinator.getCurrentOperationSnapshot()?.leaseId,
        ).toBe(parent?.leaseId);
        return parent?.leaseId ?? null;
      },
    );
    expect(parentLeaseId).not.toBeNull();
    expect(dependency.coordinator.getStatus().activeLeaseCount).toBe(0);
    provider.close();
  });

  it("rejects an independent append for the full duration of archive restore", async () => {
    const { databasePath, trustedKeys, entries, dependency } = fixture();
    let releaseVerification!: () => void;
    let notifyVerificationStarted!: () => void;
    const verificationStarted = new Promise<void>((resolve) => {
      notifyVerificationStarted = resolve;
    });
    const verificationGate = new Promise<void>((resolve) => {
      releaseVerification = resolve;
    });
    const gatedTrustedKeys = {
      async resolve(keyId: string, keyVersion: number) {
        notifyVerificationStarted();
        await verificationGate;
        return trustedKeys.resolve(keyId, keyVersion);
      },
    };
    const provider =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        databasePath,
        gatedTrustedKeys,
        dependency,
      );
    const canonicalEntries = entries.map(
      serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
    );
    let restoring: Promise<void> | undefined;
    try {
      restoring = provider.restoreCanonicalEntries(canonicalEntries);
      await verificationStarted;
      await expect(provider.append(canonicalEntries[0])).rejects.toThrow(
        "Cannot append checkpoint archive during restore",
      );
      await expect(
        provider.restoreCanonicalEntries(canonicalEntries),
      ).rejects.toThrow(
        "Concurrent restore on the same archive provider is not supported",
      );
      expect(() => provider.close()).toThrow(
        "Cannot close checkpoint archive provider during append or restore",
      );
      releaseVerification();
      await restoring;
      expect(await provider.list()).toEqual(
        entries.map((entry) => entry.record.archiveRecordId),
      );
    } finally {
      releaseVerification();
      if (restoring) await restoring.catch(() => undefined);
      provider.close();
    }
  });

  it("leaves a failed multi-entry restore disposable and rejects reuse of its partial target", async () => {
    const { databasePath, trustedKeys, entries, dependency } = fixture();
    const provider =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        databasePath,
        trustedKeys,
        dependency,
      );
    const canonicalEntries = entries.map(
      serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
    );
    const partialEntries = [canonicalEntries[0], "{"];
    try {
      await expect(
        provider.restoreCanonicalEntries(partialEntries),
      ).rejects.toThrow();
      expect(await provider.list()).toEqual([
        entries[0].record.archiveRecordId,
      ]);
      await expect(
        provider.restoreCanonicalEntries(canonicalEntries),
      ).rejects.toThrow("Archive restore target must be empty");
      expect(await provider.list()).toEqual([
        entries[0].record.archiveRecordId,
      ]);
      expect(dependency.coordinator.getStatus().activeLeaseCount).toBe(0);
    } finally {
      provider.close();
    }
  });

  it("leaves a fully replayed target disposable when final chain verification fails", async () => {
    const { databasePath, trustedKeys, entries, dependency } = fixture();
    let resolveCount = 0;
    const failingFinalVerificationKeys = {
      async resolve(keyId: string, keyVersion: number) {
        resolveCount += 1;
        if (resolveCount > 12) return null;
        return trustedKeys.resolve(keyId, keyVersion);
      },
    };
    const provider =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        databasePath,
        failingFinalVerificationKeys,
        dependency,
      );
    const canonicalEntries = entries.map(
      serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
    );
    try {
      await expect(
        provider.restoreCanonicalEntries(canonicalEntries),
      ).rejects.toThrow("Restored archive verification failed");
      expect(resolveCount).toBeGreaterThan(12);
      expect(await provider.list()).toEqual(
        entries.map((entry) => entry.record.archiveRecordId),
      );
      await expect(
        provider.restoreCanonicalEntries(canonicalEntries),
      ).rejects.toThrow("Archive restore target must be empty");
      expect(await provider.list()).toEqual(
        entries.map((entry) => entry.record.archiveRecordId),
      );
      expect(dependency.coordinator.getStatus().activeLeaseCount).toBe(0);
    } finally {
      provider.close();
    }
  });

  it("restores the original input snapshot when the caller mutates its array during signature verification", async () => {
    const { databasePath, trustedKeys, entries, dependency } = fixture();
    let releaseVerification!: () => void;
    let notifyVerificationStarted!: () => void;
    let verificationPaused = false;
    const verificationStarted = new Promise<void>((resolve) => {
      notifyVerificationStarted = resolve;
    });
    const verificationGate = new Promise<void>((resolve) => {
      releaseVerification = resolve;
    });
    const gatedTrustedKeys = {
      async resolve(keyId: string, keyVersion: number) {
        if (!verificationPaused) {
          verificationPaused = true;
          notifyVerificationStarted();
          await verificationGate;
        }
        return trustedKeys.resolve(keyId, keyVersion);
      },
    };
    const provider =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        databasePath,
        gatedTrustedKeys,
        dependency,
      );
    const canonicalEntries = entries.map(
      serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
    );
    let restoring: Promise<void> | undefined;
    try {
      restoring = provider.restoreCanonicalEntries(canonicalEntries);
      await verificationStarted;
      canonicalEntries[1] = "{";
      releaseVerification();
      await restoring;
      expect(await provider.list()).toEqual(
        entries.map((entry) => entry.record.archiveRecordId),
      );
      expect(await provider.get(entries[1].record.archiveRecordId)).toBe(
        serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
          entries[1],
        ),
      );
      expect(dependency.coordinator.getStatus().activeLeaseCount).toBe(0);
    } finally {
      releaseVerification();
      if (restoring) await restoring.catch(() => undefined);
      provider.close();
    }
  });

  it("rejects a concurrent append from another provider during final restore verification", async () => {
    const { databasePath, trustedKeys, entries, privateKey, dependency } =
      fixture();
    let resolveCount = 0;
    let releaseFinalVerification!: () => void;
    let notifyFinalVerificationStarted!: () => void;
    const finalVerificationStarted = new Promise<void>((resolve) => {
      notifyFinalVerificationStarted = resolve;
    });
    const finalVerificationGate = new Promise<void>((resolve) => {
      releaseFinalVerification = resolve;
    });
    const gatedTrustedKeys = {
      async resolve(keyId: string, keyVersion: number) {
        resolveCount += 1;
        if (resolveCount === 13) {
          notifyFinalVerificationStarted();
          await finalVerificationGate;
        }
        return trustedKeys.resolve(keyId, keyVersion);
      },
    };
    const restoringProvider =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        databasePath,
        gatedTrustedKeys,
        dependency,
      );
    const concurrentProvider =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        databasePath,
        trustedKeys,
        dependency,
      );
    const canonicalEntries = entries.map(
      serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
    );
    const nextCheckpoint = createLotteryEvidenceCaptureAuditCheckpoint(
      Array.from({ length: 3 }, (_, entryIndex) => ({
        sequence: entryIndex + 1,
        idempotency_key: "audit-" + (entryIndex + 1),
        event_hash: String.fromCharCode(97 + entryIndex).repeat(64),
        previous_chain_hash:
          entryIndex === 0
            ? "0".repeat(64)
            : String.fromCharCode(97 + entryIndex).repeat(64),
        chain_hash: String.fromCharCode(100 + entryIndex).repeat(64),
        algorithm_version: 1,
      })),
      privateKey,
      "2026-12-05T08:03:00.000Z",
    );
    const nextRecord = createLotteryEvidenceCaptureAuditCheckpointArchiveRecord(
      {
        archiveRecordId: "sqlite-checkpoint-000004",
        keyId: "archive-test-key",
        keyVersion: 1,
        archivedAt: "2026-12-05T08:03:01.000Z",
        checkpoint: nextCheckpoint,
      },
    );
    const concurrentEntry =
      serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
        createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry({
          archiveSequence: 4,
          previousCheckpointDigest: entries[2].record.checkpointDigest,
          record: nextRecord,
          privateKey,
        }),
      );
    let restoring: Promise<void> | undefined;
    try {
      restoring = restoringProvider.restoreCanonicalEntries(canonicalEntries);
      await finalVerificationStarted;
      await concurrentProvider.append(concurrentEntry);
      releaseFinalVerification();
      await expect(restoring).rejects.toThrow(
        "Restored archive changed during final chain verification",
      );
      expect(await restoringProvider.list()).toEqual([
        ...entries.map((entry) => entry.record.archiveRecordId),
        nextRecord.archiveRecordId,
      ]);
      expect(dependency.coordinator.getStatus().activeLeaseCount).toBe(0);
    } finally {
      releaseFinalVerification();
      if (restoring) await restoring.catch(() => undefined);
      concurrentProvider.close();
      restoringProvider.close();
    }
  });

  it("holds one archive.restore participant across replay and exact-byte read-back", async () => {
    const { databasePath, trustedKeys, entries, dependency } = fixture();
    const provider =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        databasePath,
        trustedKeys,
        dependency,
      );
    const canonicalEntries = entries.map(
      serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
    );
    let parentLeaseId: string | null = null;
    await dependency.coordinator.runOperation("recovery.restore", async () => {
      parentLeaseId =
        dependency.coordinator.getCurrentOperationSnapshot()?.leaseId ?? null;
      await provider.restoreCanonicalEntries(canonicalEntries);
      const nested = dependency.coordinator.getCurrentOperationSnapshot();
      expect(nested?.leaseId).toBe(parentLeaseId);
      expect(nested?.participantIds).toContain("archive.restore");
      expect(nested?.participantIds).toContain("archive.append");
    });
    expect(parentLeaseId).not.toBeNull();
    expect(await provider.list()).toEqual(
      entries.map((entry) => entry.record.archiveRecordId),
    );
    expect(dependency.coordinator.getStatus().activeLeaseCount).toBe(0);
    provider.close();
  });

  it("archives successive checkpoints under one checkpoint.recovery lease and nested archive.append", async () => {
    const { databasePath, trustedKeys, entries, privateKey, dependency } =
      fixture();
    const provider =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        databasePath,
        trustedKeys,
        dependency,
      );
    const observedLeaseIds = new Set<string>();
    const scopedReader = {
      async list() {
        const snapshot = dependency.coordinator.getCurrentOperationSnapshot();
        expect(snapshot?.operationKind).toBe("checkpoint.recovery");
        if (snapshot?.leaseId) observedLeaseIds.add(snapshot.leaseId);
        return provider.list();
      },
      async get(id: string) {
        const snapshot = dependency.coordinator.getCurrentOperationSnapshot();
        expect(snapshot?.operationKind).toBe("checkpoint.recovery");
        if (snapshot?.leaseId) observedLeaseIds.add(snapshot.leaseId);
        return provider.get(id);
      },
    };
    const scopedPublisher = {
      async append(canonicalEntry: string) {
        const snapshot = dependency.coordinator.getCurrentOperationSnapshot();
        expect(snapshot?.operationKind).toBe("checkpoint.recovery");
        expect(snapshot?.participantIds).toContain("archive.append");
        if (snapshot?.leaseId) observedLeaseIds.add(snapshot.leaseId);
        return provider.append(canonicalEntry);
      },
    };
    try {
      const first = await archiveLotteryEvidenceCaptureAuditCheckpoint({
        checkpoint: entries[0].record.checkpoint,
        archiveRecordId: "coordinated-checkpoint-000001",
        keyId: "archive-test-key",
        keyVersion: 1,
        archivedAt: "2026-12-05T09:00:00.000Z",
        privateKey,
        publisher: scopedPublisher,
        reader: scopedReader,
        trustedKeys,
        dependency,
      });
      expect(first).toMatchObject({ archiveSequence: 1, chainValid: true });
      const second = await archiveLotteryEvidenceCaptureAuditCheckpoint({
        checkpoint: entries[1].record.checkpoint,
        archiveRecordId: "coordinated-checkpoint-000002",
        keyId: "archive-test-key",
        keyVersion: 1,
        archivedAt: "2026-12-05T09:01:00.000Z",
        privateKey,
        publisher: scopedPublisher,
        reader: scopedReader,
        trustedKeys,
        dependency,
      });
      expect(second).toMatchObject({ archiveSequence: 2, chainValid: true });
      expect(await provider.list()).toEqual([
        "coordinated-checkpoint-000001",
        "coordinated-checkpoint-000002",
      ]);
      expect(observedLeaseIds.size).toBe(2);
      expect(dependency.coordinator.getStatus().activeLeaseCount).toBe(0);
    } finally {
      provider.close();
    }
  });

  it("rejects restore and close while an append is verifying its signature", async () => {
    const { databasePath, trustedKeys, entries, dependency } = fixture();
    let releaseVerification!: () => void;
    let notifyVerificationStarted!: () => void;
    const verificationStarted = new Promise<void>((resolve) => {
      notifyVerificationStarted = resolve;
    });
    const verificationGate = new Promise<void>((resolve) => {
      releaseVerification = resolve;
    });
    const gatedTrustedKeys = {
      async resolve(keyId: string, keyVersion: number) {
        notifyVerificationStarted();
        await verificationGate;
        return trustedKeys.resolve(keyId, keyVersion);
      },
    };
    const provider =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        databasePath,
        gatedTrustedKeys,
        dependency,
      );
    const canonicalEntry =
      serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
        entries[0],
      );
    let appending: Promise<{ readonly archiveRecordId: string }> | undefined;
    try {
      appending = provider.append(canonicalEntry);
      await verificationStarted;
      await expect(
        provider.restoreCanonicalEntries([canonicalEntry]),
      ).rejects.toThrow("Cannot restore checkpoint archive during append");
      expect(() => provider.close()).toThrow(
        "Cannot close checkpoint archive provider during append or restore",
      );
      releaseVerification();
      await expect(appending).resolves.toEqual({
        archiveRecordId: entries[0].record.archiveRecordId,
      });
      expect(await provider.list()).toEqual([
        entries[0].record.archiveRecordId,
      ]);
    } finally {
      releaseVerification();
      if (appending) await appending.catch(() => undefined);
      provider.close();
    }
  });

  it("rejects a concurrent append on the same provider while the first signature verification is pending", async () => {
    const { databasePath, trustedKeys, entries, dependency } = fixture();
    let releaseVerification!: () => void;
    let notifyVerificationStarted!: () => void;
    const verificationStarted = new Promise<void>((resolve) => {
      notifyVerificationStarted = resolve;
    });
    const verificationGate = new Promise<void>((resolve) => {
      releaseVerification = resolve;
    });
    const gatedTrustedKeys = {
      async resolve(keyId: string, keyVersion: number) {
        notifyVerificationStarted();
        await verificationGate;
        return trustedKeys.resolve(keyId, keyVersion);
      },
    };
    const provider =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        databasePath,
        gatedTrustedKeys,
        dependency,
      );
    const canonicalEntry =
      serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
        entries[0],
      );
    let appending: Promise<{ readonly archiveRecordId: string }> | undefined;
    try {
      appending = provider.append(canonicalEntry);
      await verificationStarted;
      await expect(provider.append(canonicalEntry)).rejects.toThrow(
        "Concurrent append on the same archive provider is not supported",
      );
      releaseVerification();
      await expect(appending).resolves.toEqual({
        archiveRecordId: entries[0].record.archiveRecordId,
      });
      expect(await provider.list()).toEqual([
        entries[0].record.archiveRecordId,
      ]);
    } finally {
      releaseVerification();
      if (appending) await appending.catch(() => undefined);
      provider.close();
    }
  });

  it("rejects checkpoint archive admission while the coordinator is freezing before reading or publishing", async () => {
    const { databasePath, trustedKeys, entries, privateKey, dependency } =
      fixture();
    const provider =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        databasePath,
        trustedKeys,
        dependency,
      );
    let readStarted = false;
    const reader = {
      async list() {
        readStarted = true;
        return provider.list();
      },
      get: provider.get.bind(provider),
    };
    const freezeAttempt = dependency.coordinator.beginFreeze();
    try {
      await expect(
        archiveLotteryEvidenceCaptureAuditCheckpoint({
          checkpoint: entries[0].record.checkpoint,
          archiveRecordId: "freeze-blocked-checkpoint",
          keyId: "archive-test-key",
          keyVersion: 1,
          archivedAt: "2026-12-05T09:02:00.000Z",
          privateKey,
          publisher: provider,
          reader,
          trustedKeys,
          dependency,
        }),
      ).rejects.toThrow(/rejects new operations while mode is FREEZING/);
      expect(readStarted).toBe(false);
      expect(await provider.list()).toEqual([]);
    } finally {
      dependency.coordinator.abortFreezeBeforeDiagnostic(
        freezeAttempt,
        "test_checkpoint_archive_freeze_abort",
      );
      provider.close();
    }
  });
});
