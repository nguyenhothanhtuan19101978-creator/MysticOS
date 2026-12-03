import { createHash } from "node:crypto";
import { appendFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { SqliteLotteryEvidenceCaptureAttemptLedger } from "./SqliteLotteryEvidenceCaptureAttemptLedger.js";
import { SqliteLotteryEvidenceCaptureAuditSink } from "./SqliteLotteryEvidenceCaptureAuditSink.js";
import { FileSystemLotteryEvidenceCaptureImmutableStore } from "./FileSystemLotteryEvidenceCaptureImmutableStore.js";
import { XosombCaptureExecutionWorker } from "./XosombCaptureExecutionWorker.js";
import type { XosombAuthorizedCaptureManifest, XosombAuthorizedCaptureRequest } from "../../src/features/mystic-number-lab/contracts/XosombAuthorizedCaptureContracts.js";
import type { XosombCaptureExecutionInput, XosombCaptureExecutionResult } from "../../src/features/mystic-number-lab/contracts/XosombCaptureExecutionContracts.js";

const [mode, directory, inputPath] = process.argv.slice(2);
if (!mode || !directory || !inputPath) throw new Error("mode, directory and inputPath are required");
const captureAttemptId = "xosomb-process-recovery";
const databasePath = join(directory, "attempts.sqlite");
const auditPath = join(directory, "audit.sqlite");
const storeRoot = join(directory, "objects");
const bytes = new TextEncoder().encode("<html>synthetic XOSOMB process recovery</html>");
const digest = createHash("sha256").update(bytes).digest("hex");
const contentHash = "sha256:" + digest;
const storageKey = "sha256/" + digest.slice(0, 2) + "/" + digest;
const input = JSON.parse(readFileSync(inputPath, "utf8")) as Omit<XosombCaptureExecutionInput, "captureId">;
const request = input.request as XosombAuthorizedCaptureRequest;
const manifest: XosombAuthorizedCaptureManifest = {
  schemaVersion: 1,
  captureId: captureAttemptId,
  requestId: request.requestId,
  sourceId: "xosomb-candidate",
  sourceRecordId: "sha256-" + digest,
  publisherId: "northern-council",
  declaredAuthority: "official_regional_council",
  requestedUrl: request.sourceUrl,
  finalUrl: request.sourceUrl,
  redirectChain: [],
  capturedAt: "2026-12-03T02:00:00.000Z",
  httpStatus: 200,
  mediaType: "text/html",
  contentLengthBytes: bytes.byteLength,
  contentHash,
  captureWorkerVersion: "xosomb-process-worker-1",
  capturePolicyVersion: "xosomb-process-policy-1",
  reviewStatus: "pending_review",
  authorizationBinding: request.authorizationBinding,
  xosombDrawResultContext: {
    captureKind: "draw_result",
    lotteryTypeId: "xsmb",
    drawDate: request.drawDate,
    parserId: "xosomb-northern-xsmb-html",
    parserVersion: "1",
  },
};

const ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(databasePath);
const audit = new SqliteLotteryEvidenceCaptureAuditSink(auditPath);
const store = new FileSystemLotteryEvidenceCaptureImmutableStore(storeRoot);
const appendMarker = (name: string) => appendFileSync(join(directory, name), "1\n");
let clock = Date.parse("2026-12-03T02:00:00.000Z") + (mode === "recover" ? 120_000 : 0);

const adapter = {
  async execute(): Promise<XosombCaptureExecutionResult> {
    if (mode !== "first-before-audit" && mode !== "first-after-audit") {
      throw new Error("Recovery process must not execute the capture adapter");
    }
    appendMarker("adapter.calls");
    const stored = await store.putIfAbsent({ key: storageKey, bytes, contentHash });
    appendMarker("store.calls");
    return { manifest, storageKey: stored.storageKey };
  },
};

const auditPort = {
  async append(event: Parameters<typeof audit.append>[0]): Promise<void> {
    if (mode === "first-before-audit") {
      if (typeof process.send !== "function") throw new Error("IPC channel is required");
      process.send({ type: "stored-before-audit" });
      await new Promise<void>(() => {});
      return;
    }
    if (mode === "first-after-audit") {
      await audit.append(event);
      if (typeof process.send !== "function") throw new Error("IPC channel is required");
      process.send({ type: "audit-appended-before-mark" });
      await new Promise<void>(() => {});
      return;
    }
    if (mode !== "recover") throw new Error("Unknown process fixture mode");
    await audit.append(event);
  },
};

async function run(): Promise<void> {
  const worker = new XosombCaptureExecutionWorker({
    adapter,
    ledger,
    audit: auditPort,
    leaseOwner: "xosomb-process-" + mode,
    createLeaseToken: () => "lease-" + mode,
    leaseDurationMs: 60_000,
    now: () => new Date(clock += 1_000),
  });
  const result = await worker.execute(input, captureAttemptId);
  if (mode !== "recover") throw new Error("Only recovery mode should complete");
  if (typeof process.send !== "function") throw new Error("IPC channel is required");
  process.send({ type: "completed", storageKey: result.storageKey }, () => {
    audit.close();
    ledger.close();
    process.disconnect();
  });
}

run().catch(error => {
  process.stderr.write((error instanceof Error ? error.stack : String(error)) + "\n");
  audit.close();
  ledger.close();
  process.exitCode = 1;
});
