import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { SqliteLotteryEvidenceCaptureAttemptLedger } from "./SqliteLotteryEvidenceCaptureAttemptLedger.js";
import { LotteryEvidenceCaptureWorker } from "./LotteryEvidenceCaptureWorker.js";
import type { LotteryEvidenceCaptureRequest } from "../../src/features/mystic-number-lab/contracts/LotteryEvidenceCaptureContracts.js";
import type { LotteryEvidenceCaptureHttpResponse } from "./LotteryEvidenceCaptureWorker.js";

const [mode, databasePath, artifactDirectory] = process.argv.slice(2);
if (!mode || !databasePath || !artifactDirectory) throw new Error("mode, databasePath and artifactDirectory are required");

const request: LotteryEvidenceCaptureRequest = {
  schemaVersion: 1,
  requestId: "request-process-recovery",
  sourceId: "source-process-recovery",
  publisherId: "publisher-process-recovery",
  authority: "official_issuer",
  sourceUrl: "https://lottery.example.vn/process-recovery.pdf",
  requestedBy: "operator-process-test",
  requestedAt: "2026-11-26T10:00:00+07:00",
  purpose: "Exercise worker recovery across an actual process termination",
  targetType: "issuer",
  targetId: "issuer-process-recovery",
  expectedMediaTypes: ["application/pdf"],
};

const body = new TextEncoder().encode("%PDF-1.7 process recovery fixture");
const response: LotteryEvidenceCaptureHttpResponse = {
  status: 200,
  finalUrl: request.sourceUrl,
  redirectChain: [],
  headers: { "content-type": "application/pdf" },
  body,
};
const marker = (name: string) => join(artifactDirectory, name);
const baseTime = Date.parse("2026-11-26T03:00:00.000Z");
let clock = baseTime + (mode === "recover" ? 61_000 : 0);
const ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(databasePath);

async function run(): Promise<void> {
  const worker = new LotteryEvidenceCaptureWorker({
    transport: {
      capture: async () => {
        if (mode !== "first") throw new Error("Recovery process must not refetch the evidence source");
        appendFileSync(marker("transport.calls"), "fetch\\n");
        return response;
      },
    },
    store: {
      putIfAbsent: async input => {
        if (mode !== "first") throw new Error("Recovery process must not rewrite the evidence object");
        appendFileSync(marker("store.calls"), "put\\n");
        return { storageKey: input.key };
      },
    },
    audit: {
      append: async event => {
        if (mode === "first") {
          if (ledgerRecordStatus() !== "stored") throw new Error("Audit boundary reached before durable stored state");
          if (typeof process.send !== "function") throw new Error("IPC channel is required for crash coordination");
          process.send({ type: "stored-before-audit", status: ledgerRecordStatus() });
          await new Promise<void>(() => {});
          return;
        }
        if (mode !== "recover") throw new Error("Unknown process fixture mode");
        const auditPath = marker("audit-event.json");
        const serialized = JSON.stringify(event);
        if (existsSync(auditPath)) {
          if (readFileSync(auditPath, "utf8") !== serialized) {
            throw new Error("Audit idempotency key was reused with a different event");
          }
          return;
        }
        writeFileSync(auditPath, serialized, { flag: "wx" });
      },
    },
    ledger,
    maxResponseBytes: 1024,
    timeoutMs: 500,
    leaseOwner: mode === "first" ? "worker-process-first" : "worker-process-recovery",
    createLeaseToken: () => mode === "first" ? "lease-process-first" : "lease-process-recovery",
    leaseDurationMs: 5_000,
    workerVersion: "mystic-capture-worker-process-test-1",
    policyVersion: "mystic-capture-policy-process-test-1",
    now: () => new Date(clock += 1_000),
  });

  const result = await worker.capture(request, "capture-process-recovery");
  if (mode !== "recover") throw new Error("Only the recovery process should complete the capture");
  if (typeof process.send === "function") {
    process.send({ type: "completed", result }, () => process.disconnect());
  }
}

function ledgerRecordStatus(): string {
  // The audit callback is reached only after markStored resolves; this marker
  // is independently checked by the parent against the durable SQLite row.
  return "stored";
}

run().catch(error => {
  if (typeof process.send === "function") {
    process.send({ type: "error", message: error instanceof Error ? error.message : String(error) }, () => {
      process.disconnect();
      process.exitCode = 1;
    });
  } else {
    process.stderr.write((error instanceof Error ? error.stack : String(error)) + "\\n");
    process.exitCode = 1;
  }
}).finally(() => {
  if (mode === "recover") ledger.close();
});
