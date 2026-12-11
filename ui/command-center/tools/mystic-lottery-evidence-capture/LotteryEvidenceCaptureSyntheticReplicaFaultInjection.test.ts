import { generateKeyPairSync } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SqliteLotteryEvidenceCaptureAttemptLedger } from "./SqliteLotteryEvidenceCaptureAttemptLedger.js";
import { openLotteryEvidenceCaptureAttemptLedgerTestHost } from "./LotteryEvidenceCaptureAttemptLedgerTestSupport.js";
import { SqliteLotteryEvidenceCaptureAuditSink } from "./SqliteLotteryEvidenceCaptureAuditSink.js";
import { SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider } from "./SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.js";
import { LotteryEvidenceCaptureWorker } from "./LotteryEvidenceCaptureWorker.js";
import type { LotteryEvidenceCaptureRequest } from "../../src/features/mystic-number-lab/contracts/LotteryEvidenceCaptureContracts.js";

const request: LotteryEvidenceCaptureRequest = {
  schemaVersion: 1,
  requestId: "synthetic-replica-fault-request",
  sourceId: "synthetic-source",
  publisherId: "synthetic-publisher",
  authority: "official_issuer",
  sourceUrl: "https://lottery.example.vn/synthetic-fault.json",
  requestedBy: "synthetic-operator",
  requestedAt: "2026-12-05T00:00:00+07:00",
  purpose: "Synthetic replica failure and exact-entry retry drill",
  targetType: "issuer",
  targetId: "synthetic-draw",
  expectedMediaTypes: ["application/json"],
};

describe("Synthetic replica fault injection", () => {
  it("does not complete capture when replica B fails, then retries the exact prepared signed entry", async () => {
    const directory = mkdtempSync(join(tmpdir(), "mystic-replica-fault-"));
    const host = openLotteryEvidenceCaptureAttemptLedgerTestHost(directory);
    const { privateKey, publicKey } = generateKeyPairSync("ed25519");
    const audit = new SqliteLotteryEvidenceCaptureAuditSink(
      join(directory, "audit.sqlite"),
      host.dependency,
      {
        batchSize: 1,
        privateKey,
        now: () => new Date("2026-12-05T00:00:00.000Z"),
      },
    );
    const trustedKeys = {
      resolve: async (keyId: string, keyVersion: number) =>
        keyId === "synthetic-fault-key" && keyVersion === 1
          ? { publicKey, status: "trusted" as const }
          : null,
    };
    const ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(
      join(directory, "attempts.sqlite"),
      host.dependency,
    );
    const replicaA =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        join(directory, "replica-a.sqlite"),
        trustedKeys,
        host.dependency,
      );
    const replicaB =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        join(directory, "replica-b.sqlite"),
        trustedKeys,
        host.dependency,
      );
    let failReplicaB = true;
    let clock = Date.parse("2026-12-05T00:00:00.000Z");
    let leaseNumber = 0;
    const publishedBytes: string[] = [];
    const now = () => {
      clock += 1_000;
      return new Date(clock);
    };
    const reader = {
      list: async () => {
        const [a, b] = await Promise.all([replicaA.list(), replicaB.list()]);
        const common: string[] = [];
        for (let index = 0; index < Math.min(a.length, b.length); index += 1) {
          if (a[index] !== b[index])
            throw new Error("Synthetic replicas diverged");
          common.push(a[index]);
        }
        return common;
      },
      get: async (id: string) => {
        const [a, b] = await Promise.all([replicaA.get(id), replicaB.get(id)]);
        if (a !== b)
          throw new Error("Synthetic replica read-back bytes differ");
        return a;
      },
    };
    const publisher = {
      append: async (entryJson: string) => {
        publishedBytes.push(entryJson);
        const resultA = await replicaA.append(entryJson);
        if (failReplicaB) throw new Error("synthetic replica B unavailable");
        const resultB = await replicaB.append(entryJson);
        if (resultA.archiveRecordId !== resultB.archiveRecordId) {
          throw new Error("Synthetic replica archive identities differ");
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
          body: new TextEncoder().encode(
            JSON.stringify({ fixture: "synthetic-fault", value: 1 }),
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
        keyId: "synthetic-fault-key",
        keyVersion: 1,
      },
      maxResponseBytes: 1024,
      timeoutMs: 5_000,
      leaseOwner: "synthetic-replica-fault-worker",
      createLeaseToken: () => "synthetic-fault-lease-" + ++leaseNumber,
      leaseDurationMs: 60_000,
      workerVersion: "synthetic-fault-worker-1",
      policyVersion: "synthetic-fault-policy-1",
      now,
    });

    try {
      await expect(
        worker.capture(request, "synthetic-replica-fault-attempt"),
      ).rejects.toThrow("synthetic replica B unavailable");

      expect(await ledger.get("synthetic-replica-fault-attempt")).toMatchObject(
        { status: "stored" },
      );
      const prepared = await audit.listPendingCheckpointBatches();
      expect(prepared).toHaveLength(1);
      expect(prepared[0]).toMatchObject({ state: "prepared" });
      expect(prepared[0].archiveEntryJson).toBeTruthy();
      expect(await replicaA.list()).toHaveLength(1);
      expect(await replicaB.list()).toHaveLength(0);

      // Let the persisted attempt lease expire, then recover the same attempt.
      clock += 61_000;
      failReplicaB = false;
      const recovered = await worker.capture(
        request,
        "synthetic-replica-fault-attempt",
      );

      expect(recovered.manifest.captureId).toBe(
        "synthetic-replica-fault-attempt",
      );
      expect(await ledger.get("synthetic-replica-fault-attempt")).toMatchObject(
        { status: "audited" },
      );
      const archived = await audit.listPendingCheckpointBatches();
      expect(archived[0]).toMatchObject({
        state: "archived_verified",
        archiveEntryJson: prepared[0].archiveEntryJson,
      });
      expect(await replicaA.list()).toHaveLength(1);
      expect(await replicaB.list()).toEqual(await replicaA.list());
      expect(publishedBytes.length).toBeGreaterThanOrEqual(2);
      expect(
        publishedBytes.every((value) => value === prepared[0].archiveEntryJson),
      ).toBe(true);
    } finally {
      replicaA.close();
      replicaB.close();
      audit.close();
      ledger.close();
      host.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
