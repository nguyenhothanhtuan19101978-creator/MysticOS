import { copyFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { generateKeyPairSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import { SqliteLotteryEvidenceCaptureAttemptLedger } from "./SqliteLotteryEvidenceCaptureAttemptLedger.js";
import { openLotteryEvidenceCaptureAttemptLedgerTestHost } from "./LotteryEvidenceCaptureAttemptLedgerTestSupport.js";
import { SqliteLotteryEvidenceCaptureAuditSink } from "./SqliteLotteryEvidenceCaptureAuditSink.js";
import { SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider } from "./SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.js";
import { LotteryEvidenceCaptureWorker } from "./LotteryEvidenceCaptureWorker.js";
import type { LotteryEvidenceCaptureRequest } from "../../src/features/mystic-number-lab/contracts/LotteryEvidenceCaptureContracts.js";

const request: LotteryEvidenceCaptureRequest = {
  schemaVersion: 1,
  requestId: "synthetic-rollback-request",
  sourceId: "synthetic-source",
  publisherId: "synthetic-publisher",
  authority: "official_issuer",
  sourceUrl: "https://lottery.example.vn/synthetic-rollback.json",
  requestedBy: "synthetic-operator",
  requestedAt: "2026-12-05T00:00:00+07:00",
  purpose: "Synthetic acknowledged archive rollback detection drill",
  targetType: "issuer",
  targetId: "synthetic-draw",
  expectedMediaTypes: ["application/json"],
};

describe("Synthetic acknowledged archive rollback detection", () => {
  it("rejects a previously acknowledged chain rolled back to an older valid snapshot", async () => {
    const directory = mkdtempSync(join(tmpdir(), "mystic-ack-rollback-"));
    const host = openLotteryEvidenceCaptureAttemptLedgerTestHost(directory);
    const archivePath = join(directory, "archive.sqlite");
    const firstCheckpointSnapshot = join(
      directory,
      "archive-after-first.sqlite",
    );
    const { privateKey, publicKey } = generateKeyPairSync("ed25519");
    const trustedKeys = {
      resolve: async (keyId: string, keyVersion: number) =>
        keyId === "synthetic-rollback-key" && keyVersion === 1
          ? { publicKey, status: "trusted" as const }
          : null,
    };
    const audit = new SqliteLotteryEvidenceCaptureAuditSink(
      join(directory, "audit.sqlite"),
      host.dependency,
      {
        batchSize: 1,
        privateKey,
        now: () => new Date("2026-12-05T00:00:00.000Z"),
      },
    );
    const ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(
      join(directory, "attempts.sqlite"),
      host.dependency,
    );
    let provider =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        archivePath,
        trustedKeys,
        host.dependency,
      );
    let clock = Date.parse("2026-12-05T00:00:00.000Z");
    let leaseNumber = 0;
    const now = () => {
      clock += 1_000;
      return new Date(clock);
    };
    const reader = {
      list: async () => provider.list(),
      get: async (id: string) => provider.get(id),
    };
    const publisher = {
      append: async (entryJson: string) => provider.append(entryJson),
    };
    const worker = new LotteryEvidenceCaptureWorker({
      dependency: host.dependency,
      transport: {
        capture: async () => ({
          status: 200,
          finalUrl: request.sourceUrl,
          redirectChain: [],
          headers: { "content-type": "application/json" },
          body: new TextEncoder().encode(
            JSON.stringify({ fixture: "ack-rollback", value: 1 }),
          ),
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
        publisher,
        reader,
        trustedKeys,
        privateKey,
        keyId: "synthetic-rollback-key",
        keyVersion: 1,
      },
      maxResponseBytes: 1024,
      timeoutMs: 5_000,
      leaseOwner: "synthetic-rollback-worker",
      createLeaseToken: () => "synthetic-rollback-lease-" + ++leaseNumber,
      leaseDurationMs: 60_000,
      workerVersion: "synthetic-rollback-worker-1",
      policyVersion: "synthetic-rollback-policy-1",
      now,
    });

    try {
      await worker.capture(request, "synthetic-rollback-capture-1");
      expect(await provider.list()).toHaveLength(1);
      expect(await ledger.get("synthetic-rollback-capture-1")).toMatchObject({
        status: "audited",
      });

      // Preserve a valid but stale snapshot before the second acknowledged checkpoint.
      provider.close();
      copyFileSync(archivePath, firstCheckpointSnapshot);
      provider = new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        archivePath,
        trustedKeys,
        host.dependency,
      );

      await worker.capture(request, "synthetic-rollback-capture-2");
      expect(await provider.list()).toHaveLength(2);
      expect(await ledger.get("synthetic-rollback-capture-2")).toMatchObject({
        status: "audited",
      });
      expect(
        (await audit.listPendingCheckpointBatches()).every(
          (batch) => batch.state === "archived_verified",
        ),
      ).toBe(true);

      // Simulate privileged file-level rollback: SQL append-only triggers cannot prevent this.
      provider.close();
      copyFileSync(firstCheckpointSnapshot, archivePath);
      provider = new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        archivePath,
        trustedKeys,
        host.dependency,
      );
      expect(await provider.list()).toHaveLength(1);

      await expect(worker.recoverPendingCheckpointArchives()).rejects.toThrow(
        "Previously acknowledged checkpoint archive entry failed integrity verification",
      );
      expect(
        (await audit.listPendingCheckpointBatches()).map(
          (batch) => batch.state,
        ),
      ).toEqual(["archived_verified", "archived_verified"]);
    } finally {
      try {
        provider.close();
      } catch {
        /* already closed */
      }
      audit.close();
      ledger.close();
      host.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
