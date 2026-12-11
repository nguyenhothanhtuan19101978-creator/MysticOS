import { createHash } from "node:crypto";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LotteryEvidenceCaptureRequest } from "../../src/features/mystic-number-lab/contracts/LotteryEvidenceCaptureContracts.js";
import { SqliteLotteryEvidenceCaptureAttemptLedger } from "./SqliteLotteryEvidenceCaptureAttemptLedger.js";
import { openLotteryEvidenceCaptureAttemptLedgerTestHost } from "./LotteryEvidenceCaptureAttemptLedgerTestSupport.js";
import { SqliteLotteryEvidenceCaptureAuditSink } from "./SqliteLotteryEvidenceCaptureAuditSink.js";
import { FileSystemLotteryEvidenceCaptureImmutableStore } from "./FileSystemLotteryEvidenceCaptureImmutableStore.js";
import { LotteryEvidenceCaptureWorker } from "./LotteryEvidenceCaptureWorker.js";
import { LotteryEvidenceCaptureOrphanReconciler } from "./LotteryEvidenceCaptureOrphanReconciler.js";

const directories: string[] = [];
const hosts: Array<
  ReturnType<typeof openLotteryEvidenceCaptureAttemptLedgerTestHost>
> = [];
const request: LotteryEvidenceCaptureRequest = {
  schemaVersion: 1,
  requestId: "request-persistence-adapters",
  sourceId: "source-persistence-adapters",
  publisherId: "publisher-persistence-adapters",
  authority: "official_issuer",
  sourceUrl: "https://lottery.example.vn/persistence.pdf",
  requestedBy: "operator-persistence-test",
  requestedAt: "2026-11-26T10:00:00+07:00",
  purpose: "Verify concrete local persistence adapters together",
  targetType: "issuer",
  targetId: "issuer-persistence-adapters",
  expectedMediaTypes: ["application/pdf"],
};
const bytes = new TextEncoder().encode(
  "%PDF-1.7 persistence adapter integration",
);
const digest = createHash("sha256").update(bytes).digest("hex");
const contentHash = "sha256:" + digest;
const storageKey = "sha256/" + digest.slice(0, 2) + "/" + digest;

afterEach(() => {
  for (const host of hosts.splice(0)) host.close();
  for (const directory of directories.splice(0))
    rmSync(directory, { recursive: true, force: true });
});

describe("Lottery evidence concrete persistence adapters", () => {
  it("restores a quiesced coordinated backup of the object root, attempt ledger, and audit database", async () => {
    const directory = mkdtempSync(
      join(tmpdir(), "mystic-evidence-backup-restore-"),
    );
    directories.push(directory);
    const sourceDirectory = join(directory, "source");
    const backupDirectory = join(directory, "backup");
    const restoredDirectory = join(directory, "restored");
    mkdirSync(sourceDirectory);
    const host = openLotteryEvidenceCaptureAttemptLedgerTestHost(directory);
    hosts.push(host);

    const ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(
      join(sourceDirectory, "attempts.sqlite"),
      host.dependency,
    );
    const audit = new SqliteLotteryEvidenceCaptureAuditSink(
      join(sourceDirectory, "audit.sqlite"),
      host.dependency,
    );
    const store = new FileSystemLotteryEvidenceCaptureImmutableStore(
      join(sourceDirectory, "objects"),
      host.dependency,
    );
    const transportCapture = vi.fn(async () => ({
      status: 200,
      finalUrl: request.sourceUrl,
      redirectChain: [],
      headers: { "content-type": "application/pdf" },
      body: bytes,
    }));
    let clock = Date.parse("2026-11-26T03:00:00.000Z");
    let leaseTokenSequence = 0;
    const worker = new LotteryEvidenceCaptureWorker({
      dependency: host.dependency,
      transport: { capture: transportCapture },
      store,
      audit,
      ledger,
      maxResponseBytes: 1024,
      timeoutMs: 1000,
      leaseOwner: "worker-backup-restore-integration",
      createLeaseToken: () =>
        "fresh-lease-token-backup-restore-" + ++leaseTokenSequence,
      leaseDurationMs: 5000,
      workerVersion: "mystic-capture-worker-backup-restore-1",
      policyVersion: "mystic-capture-policy-backup-restore-1",
      now: () => new Date((clock += 1000)),
    });

    try {
      const first = await worker.capture(request, "capture-backup-restore");
      const second = await worker.capture(request, "capture-backup-restore");
      expect(first).toEqual(second);
      expect(first.manifest.contentHash).toBe(contentHash);
      expect(first.storageKey).toBe(storageKey);
      expect(transportCapture).toHaveBeenCalledOnce();
      expect(await ledger.get("capture-backup-restore")).toMatchObject({
        status: "audited",
        revision: 3,
      });
    } finally {
      audit.close();
      ledger.close();
    }

    // Quiesce all writers and close both SQLite connections before copying the
    // complete recovery set. This is a controlled offline copy, not a live snapshot.
    cpSync(sourceDirectory, backupDirectory, { recursive: true });
    cpSync(backupDirectory, restoredDirectory, { recursive: true });

    const restoredLedger = new SqliteLotteryEvidenceCaptureAttemptLedger(
      join(restoredDirectory, "attempts.sqlite"),
      host.dependency,
    );
    const restoredAudit = new SqliteLotteryEvidenceCaptureAuditSink(
      join(restoredDirectory, "audit.sqlite"),
      host.dependency,
    );
    const restoredStore = new FileSystemLotteryEvidenceCaptureImmutableStore(
      join(restoredDirectory, "objects"),
      host.dependency,
    );
    try {
      const restoredAttempt = await restoredLedger.get(
        "capture-backup-restore",
      );
      const restoredAuditEvent = await restoredAudit.get(
        "capture-backup-restore",
      );
      const chain = await restoredAudit.verifyChain();
      const integrity = await restoredStore.verifyObjectIntegrity();
      const reconciliation = await new LotteryEvidenceCaptureOrphanReconciler(
        restoredLedger,
        restoredStore,
        () => new Date("2026-11-26T03:10:00.000Z"),
      ).reconcile();
      const restoredObjectPath = join(
        restoredDirectory,
        "objects",
        ...storageKey.split("/"),
      );

      expect(restoredAttempt).toMatchObject({
        status: "audited",
        revision: 3,
        contentHash,
        storageKey,
      });
      expect(restoredAuditEvent).toMatchObject({
        idempotencyKey: "capture-backup-restore",
        captureId: "capture-backup-restore",
        contentHash,
        storageKey,
      });
      expect(chain).toMatchObject({
        valid: true,
        verifiedEventCount: 1,
        headSequence: 1,
      });
      expect(readFileSync(restoredObjectPath)).toEqual(Buffer.from(bytes));
      expect(integrity).toMatchObject({
        verifiedObjectKeys: [storageKey],
        findings: [],
      });
      expect(reconciliation).toMatchObject({
        orphanedStorageKeys: [],
        missingReferencedObjects: [],
        referencedObjectCount: 1,
        publishedObjectCount: 1,
      });
    } finally {
      restoredAudit.close();
      restoredLedger.close();
      host.close();
    }
  }, 30_000);
});
