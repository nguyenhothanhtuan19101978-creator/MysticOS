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
  requestId: "synthetic-readback-fault-request",
  sourceId: "synthetic-source",
  publisherId: "synthetic-publisher",
  authority: "official_issuer",
  sourceUrl: "https://lottery.example.vn/synthetic-readback.json",
  requestedBy: "synthetic-operator",
  requestedAt: "2026-12-05T00:00:00+07:00",
  purpose: "Synthetic archive read-back failure drill",
  targetType: "issuer",
  targetId: "synthetic-draw",
  expectedMediaTypes: ["application/json"],
};

describe("Synthetic replica read-back fault injection", () => {
  // Keep the integration timeout independent from the worker’s 5-second deadline.
  it.each([
    ["replica B read-back missing", "missing"],
    ["replica B read-back bytes divergent", "divergent"],
  ] as const)(
    "fails closed on %s and recovers after the fault is removed",
    async (_label, fault) => {
      const directory = mkdtempSync(join(tmpdir(), "mystic-readback-fault-"));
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
          keyId === "synthetic-readback-key" && keyVersion === 1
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
      let injectReadFault = true;
      let clock = Date.parse("2026-12-05T00:00:00.000Z");
      let leaseNumber = 0;
      const published: string[] = [];
      const now = () => {
        clock += 1_000;
        return new Date(clock);
      };
      const reader = {
        list: async () => {
          const [a, b] = await Promise.all([replicaA.list(), replicaB.list()]);
          if (JSON.stringify(a) !== JSON.stringify(b))
            throw new Error("Synthetic replica lists diverged");
          return a;
        },
        get: async (id: string) => {
          const [a, b] = await Promise.all([
            replicaA.get(id),
            replicaB.get(id),
          ]);
          if (a !== b)
            throw new Error("Underlying synthetic replica bytes differ");
          if (injectReadFault && fault === "missing") return null;
          if (injectReadFault && fault === "divergent" && b !== null)
            return "{}";
          return a;
        },
      };
      const publisher = {
        append: async (entryJson: string) => {
          published.push(entryJson);
          const a = await replicaA.append(entryJson);
          const b = await replicaB.append(entryJson);
          if (a.archiveRecordId !== b.archiveRecordId)
            throw new Error("Synthetic replica identities diverged");
          return a;
        },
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
              JSON.stringify({ fixture: "readback-fault", value: 1 }),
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
          keyId: "synthetic-readback-key",
          keyVersion: 1,
        },
        maxResponseBytes: 1024,
        timeoutMs: 5_000,
        leaseOwner: "synthetic-readback-fault-worker",
        createLeaseToken: () => "synthetic-readback-lease-" + ++leaseNumber,
        leaseDurationMs: 60_000,
        workerVersion: "synthetic-readback-worker-1",
        policyVersion: "synthetic-readback-policy-1",
        now,
      });

      try {
        await expect(
          worker.capture(request, "synthetic-readback-attempt"),
        ).rejects.toThrow("Published checkpoint archive did not verify");
        expect(await ledger.get("synthetic-readback-attempt")).toMatchObject({
          status: "stored",
        });
        const prepared = await audit.listPendingCheckpointBatches();
        expect(prepared).toHaveLength(1);
        expect(prepared[0]).toMatchObject({ state: "prepared" });
        expect(prepared[0].archiveEntryJson).toBeTruthy();
        expect(await replicaA.list()).toHaveLength(1);
        expect(await replicaB.list()).toHaveLength(1);
        expect(published).toHaveLength(1);

        injectReadFault = false;
        clock += 61_000;
        const recovered = await worker.capture(
          request,
          "synthetic-readback-attempt",
        );
        expect(recovered.manifest.captureId).toBe("synthetic-readback-attempt");
        expect(await ledger.get("synthetic-readback-attempt")).toMatchObject({
          status: "audited",
        });
        const verified = await audit.listPendingCheckpointBatches();
        expect(verified[0]).toMatchObject({
          state: "archived_verified",
          archiveEntryJson: prepared[0].archiveEntryJson,
        });
        expect(published).toHaveLength(1);
        expect(await replicaA.list()).toEqual(await replicaB.list());
      } finally {
        replicaA.close();
        replicaB.close();
        audit.close();
        ledger.close();
        host.close();
        rmSync(directory, { recursive: true, force: true });
      }
    },
    30_000,
  );
});
