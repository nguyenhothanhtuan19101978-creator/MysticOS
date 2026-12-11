import { createHash, generateKeyPairSync } from "node:crypto";
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { performance } from "node:perf_hooks";
import { describe, expect, it } from "vitest";
import { SqliteLotteryEvidenceCaptureAttemptLedger } from "./SqliteLotteryEvidenceCaptureAttemptLedger.js";
import { openLotteryEvidenceCaptureAttemptLedgerTestHost } from "./LotteryEvidenceCaptureAttemptLedgerTestSupport.js";
import { SqliteLotteryEvidenceCaptureAuditSink } from "./SqliteLotteryEvidenceCaptureAuditSink.js";
import { SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider } from "./SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.js";
import { readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain } from "./LotteryEvidenceCaptureAuditCheckpointArchiveStore.js";
import { LotteryEvidenceCaptureWorker } from "./LotteryEvidenceCaptureWorker.js";
import type { LotteryEvidenceCaptureRequest } from "../../src/features/mystic-number-lab/contracts/LotteryEvidenceCaptureContracts.js";

const request: LotteryEvidenceCaptureRequest = {
  schemaVersion: 1,
  requestId: "synthetic-daily-capture",
  sourceId: "synthetic-source",
  publisherId: "synthetic-publisher",
  authority: "official_issuer",
  sourceUrl: "https://lottery.example.vn/synthetic-draw.json",
  requestedBy: "synthetic-operator",
  requestedAt: "2026-12-05T00:00:00+07:00",
  purpose: "Synthetic multi-checkpoint recovery drill",
  targetType: "issuer",
  targetId: "synthetic-draw",
  expectedMediaTypes: ["application/json"],
};

const payload = new TextEncoder().encode(
  JSON.stringify({
    fixture: "synthetic-only",
    draw: "daily-session",
    version: 1,
  }),
);

describe("Synthetic multi-checkpoint local recovery drill", () => {
  it("replicates each completed capture to both local copies and restores the full signed chain from either copy within RTO", async () => {
    const directory = mkdtempSync(
      join(tmpdir(), "mystic-synthetic-recovery-drill-"),
    );
    const host = openLotteryEvidenceCaptureAttemptLedgerTestHost(directory);
    const auditPath = join(directory, "audit.sqlite");
    const attemptsPath = join(directory, "attempts.sqlite");
    const archiveAPath = join(directory, "archive-a.sqlite");
    const archiveBPath = join(directory, "archive-b.sqlite");
    const snapshotAPath = join(directory, "snapshot-a.sqlite");
    const snapshotBPath = join(directory, "snapshot-b.sqlite");
    const { privateKey, publicKey } = generateKeyPairSync("ed25519");
    const trustedKeys = {
      resolve: async (keyId: string, keyVersion: number) =>
        keyId === "synthetic-drill-key" && keyVersion === 1
          ? { publicKey, status: "trusted" as const }
          : null,
    };
    const audit = new SqliteLotteryEvidenceCaptureAuditSink(
      auditPath,
      host.dependency,
      {
        batchSize: 1,
        privateKey,
        now: () => new Date("2026-12-05T00:00:00.000Z"),
      },
    );
    const ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(
      attemptsPath,
      host.dependency,
    );
    const providerA =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        archiveAPath,
        trustedKeys,
        host.dependency,
      );
    const providerB =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        archiveBPath,
        trustedKeys,
        host.dependency,
      );
    let clock = Date.parse("2026-12-05T00:00:00.000Z");
    let leaseNumber = 0;
    const now = () => {
      clock += 1_000;
      return new Date(clock);
    };

    // A replica may temporarily lag after a crash. Expose only the common
    // verified prefix so an exact prepared-entry retry can fill the lagging copy.
    const dualReader = {
      list: async () => {
        const [idsA, idsB] = await Promise.all([
          providerA.list(),
          providerB.list(),
        ]);
        const common: string[] = [];
        for (
          let index = 0;
          index < Math.min(idsA.length, idsB.length);
          index += 1
        ) {
          if (idsA[index] !== idsB[index]) {
            throw new Error(
              "Synthetic replicas diverged at archive position " + (index + 1),
            );
          }
          common.push(idsA[index]);
        }
        return Object.freeze(common);
      },
      get: async (id: string) => {
        const [entryA, entryB] = await Promise.all([
          providerA.get(id),
          providerB.get(id),
        ]);
        if (entryA !== entryB) {
          throw new Error(
            "Synthetic replicas do not contain identical archive bytes for " +
              id,
          );
        }
        return entryA;
      },
    };
    const dualPublisher = {
      append: async (entryJson: string) => {
        const [resultA, resultB] = await Promise.all([
          providerA.append(entryJson),
          providerB.append(entryJson),
        ]);
        if (resultA.archiveRecordId !== resultB.archiveRecordId) {
          throw new Error("Synthetic replica append identities differ");
        }
        return resultA;
      },
    };
    const worker = new LotteryEvidenceCaptureWorker({
      dependency: host.dependency,
      transport: {
        capture: async () => ({
          status: 200,
          finalUrl: request.sourceUrl,
          redirectChain: [],
          headers: { "content-type": "application/json; charset=utf-8" },
          body: payload,
        }),
      },
      store: {
        putIfAbsent: async (input: { key: string }) => ({
          storageKey: input.key,
        }),
      },
      audit,
      ledger,
      checkpointArchive: {
        outbox: audit,
        publisher: dualPublisher,
        reader: dualReader,
        trustedKeys,
        privateKey,
        keyId: "synthetic-drill-key",
        keyVersion: 1,
      },
      maxResponseBytes: 1024,
      timeoutMs: 5_000,
      leaseOwner: "synthetic-recovery-drill",
      createLeaseToken: () => "synthetic-lease-" + ++leaseNumber,
      leaseDurationMs: 60_000,
      workerVersion: "synthetic-drill-worker-1",
      policyVersion: "synthetic-drill-policy-1",
      now,
    });

    try {
      // RPO=0 gate: capture() must not return or mark the attempt audited
      // until both replicas contain and read back the exact signed checkpoint.
      for (let index = 1; index <= 3; index += 1) {
        const captureId = "synthetic-daily-capture-" + index;
        await worker.capture(request, captureId);
        const [idsA, idsB] = await Promise.all([
          providerA.list(),
          providerB.list(),
        ]);
        expect(idsA).toHaveLength(index);
        expect(idsB).toEqual(idsA);
        expect(await ledger.get(captureId)).toMatchObject({
          status: "audited",
        });
      }

      const batches = await audit.listPendingCheckpointBatches();
      expect(batches.map((batch) => batch.checkpointSequence)).toEqual([
        1, 2, 3,
      ]);
      expect(
        batches.every((batch) => batch.state === "archived_verified"),
      ).toBe(true);
      expect(
        batches.every((batch) => typeof batch.archiveEntryJson === "string"),
      ).toBe(true);

      const originalA =
        await readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
          reader: providerA,
          trustedKeys,
        });
      const originalB =
        await readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
          reader: providerB,
          trustedKeys,
        });
      expect(originalA.valid).toBe(true);
      expect(originalB.valid).toBe(true);
      expect(originalA.loadedRecordIds).toEqual(originalB.loadedRecordIds);
      expect(originalA.loadedRecordIds).toHaveLength(3);

      // Close SQLite connections before taking byte-for-byte local snapshots.
      providerA.close();
      providerB.close();
      audit.close();
      ledger.close();
      copyFileSync(archiveAPath, snapshotAPath);
      copyFileSync(archiveBPath, snapshotBPath);
      expect(
        createHash("sha256").update(readFileSync(snapshotAPath)).digest("hex"),
      ).toBe(
        createHash("sha256").update(readFileSync(snapshotBPath)).digest("hex"),
      );

      const restoreFrom = async (
        snapshotPath: string,
        restoredPath: string,
      ) => {
        const startedAt = performance.now();
        const source =
          new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
            snapshotPath,
            trustedKeys,
            host.dependency,
          );
        const restored =
          new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
            restoredPath,
            trustedKeys,
            host.dependency,
          );
        try {
          const sourceIds = await source.list();
          for (const id of sourceIds) {
            const exactBytes = await source.get(id);
            if (exactBytes === null)
              throw new Error("Snapshot is missing archive entry " + id);
            await restored.append(exactBytes);
          }
          const verification =
            await readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain(
              {
                reader: restored,
                trustedKeys,
              },
            );
          const restoredIds = await restored.list();
          const elapsedMs = performance.now() - startedAt;
          return { verification, sourceIds, restoredIds, elapsedMs };
        } finally {
          restored.close();
          source.close();
        }
      };

      // Simulate loss of copy A and recover from B.
      const fromB = await restoreFrom(
        snapshotBPath,
        join(directory, "restored-from-b.sqlite"),
      );
      expect(fromB.verification.valid).toBe(true);
      expect(fromB.restoredIds).toEqual(fromB.sourceIds);
      expect(fromB.restoredIds).toHaveLength(3);
      expect(fromB.elapsedMs).toBeLessThanOrEqual(60 * 60 * 1_000);

      // Simulate loss of copy B and recover from A.
      const fromA = await restoreFrom(
        snapshotAPath,
        join(directory, "restored-from-a.sqlite"),
      );
      expect(fromA.verification.valid).toBe(true);
      expect(fromA.restoredIds).toEqual(fromA.sourceIds);
      expect(fromA.restoredIds).toHaveLength(3);
      expect(fromA.elapsedMs).toBeLessThanOrEqual(60 * 60 * 1_000);

      // Record a compact, deterministic evidence summary for the drill output.
      expect({
        checkpointCount: batches.length,
        replicaAHash: createHash("sha256")
          .update(readFileSync(snapshotAPath))
          .digest("hex"),
        replicaBHash: createHash("sha256")
          .update(readFileSync(snapshotBPath))
          .digest("hex"),
        rpoMinutes: 0,
        rtoTargetMinutes: 60,
        restoreAElapsedMs: Math.ceil(fromA.elapsedMs),
        restoreBElapsedMs: Math.ceil(fromB.elapsedMs),
      }).toMatchObject({
        checkpointCount: 3,
        rpoMinutes: 0,
        rtoTargetMinutes: 60,
      });
    } finally {
      try {
        providerA.close();
      } catch {
        /* already closed before snapshot */
      }
      try {
        providerB.close();
      } catch {
        /* already closed before snapshot */
      }
      try {
        audit.close();
      } catch {
        /* already closed before snapshot */
      }
      try {
        ledger.close();
      } catch {
        /* already closed before snapshot */
      }
      host.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
