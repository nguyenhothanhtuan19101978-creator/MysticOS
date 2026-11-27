import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LotteryEvidenceCaptureRequest } from "../../src/features/mystic-number-lab/contracts/LotteryEvidenceCaptureContracts.js";
import { SqliteLotteryEvidenceCaptureAttemptLedger } from "./SqliteLotteryEvidenceCaptureAttemptLedger.js";
import { SqliteLotteryEvidenceCaptureAuditSink } from "./SqliteLotteryEvidenceCaptureAuditSink.js";
import { FileSystemLotteryEvidenceCaptureImmutableStore } from "./FileSystemLotteryEvidenceCaptureImmutableStore.js";
import { LotteryEvidenceCaptureWorker } from "./LotteryEvidenceCaptureWorker.js";

const directories: string[] = [];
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
const bytes = new TextEncoder().encode("%PDF-1.7 persistence adapter integration");
const digest = createHash("sha256").update(bytes).digest("hex");
const contentHash = "sha256:" + digest;
const storageKey = "sha256/" + digest.slice(0, 2) + "/" + digest;

afterEach(() => {
  for (const directory of directories.splice(0)) rmSync(directory, { recursive: true, force: true });
});

describe("Lottery evidence concrete persistence adapters", () => {
  it("stores exact bytes, appends one durable audit event, and completes the ledger", async () => {
    const directory = mkdtempSync(join(tmpdir(), "mystic-evidence-persistence-integration-"));
    directories.push(directory);
    const ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(join(directory, "attempts.sqlite"));
    const audit = new SqliteLotteryEvidenceCaptureAuditSink(join(directory, "audit.sqlite"));
    const store = new FileSystemLotteryEvidenceCaptureImmutableStore(join(directory, "objects"));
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
      transport: { capture: transportCapture },
      store,
      audit,
      ledger,
      maxResponseBytes: 1024,
      timeoutMs: 1000,
      leaseOwner: "worker-persistence-integration",
      createLeaseToken: () => "fresh-lease-token-persistence-integration-" + (++leaseTokenSequence),
      leaseDurationMs: 5000,
      workerVersion: "mystic-capture-worker-integration-1",
      policyVersion: "mystic-capture-policy-integration-1",
      now: () => new Date(clock += 1000),
    });

    try {
      const first = await worker.capture(request, "capture-persistence-adapters");
      const second = await worker.capture(request, "capture-persistence-adapters");
      const objectPath = join(directory, "objects", ...storageKey.split("/"));
      const auditEvent = await audit.get("capture-persistence-adapters");

      expect(first).toEqual(second);
      expect(first.manifest.contentHash).toBe(contentHash);
      expect(first.storageKey).toBe(storageKey);
      expect(readFileSync(objectPath)).toEqual(Buffer.from(bytes));
      expect(auditEvent).toMatchObject({
        idempotencyKey: "capture-persistence-adapters",
        captureId: "capture-persistence-adapters",
        contentHash,
        storageKey,
      });
      expect(await ledger.get("capture-persistence-adapters")).toMatchObject({
        status: "audited",
        revision: 3,
      });
      expect(transportCapture).toHaveBeenCalledOnce();
    } finally {
      audit.close();
      ledger.close();
    }
  });
});
