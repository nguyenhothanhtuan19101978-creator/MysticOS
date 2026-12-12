import { createHash } from "node:crypto";
import { appendFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { SqliteLotteryEvidenceCaptureAttemptLedger } from "./SqliteLotteryEvidenceCaptureAttemptLedger.js";
import { openLotteryEvidenceCaptureAttemptLedgerTestHost } from "./LotteryEvidenceCaptureAttemptLedgerTestSupport.js";
import { SqliteLotteryEvidenceCaptureAuditSink } from "./SqliteLotteryEvidenceCaptureAuditSink.js";
import { FileSystemLotteryEvidenceCaptureImmutableStore } from "./FileSystemLotteryEvidenceCaptureImmutableStore.js";
import { XosombCaptureExecutionWorker } from "./XosombCaptureExecutionWorker.js";
import type {
  XosombAuthorizedCaptureManifest,
  XosombAuthorizedCaptureRequest,
} from "../../src/features/mystic-number-lab/contracts/XosombAuthorizedCaptureContracts.js";
import type {
  XosombCaptureExecutionInput,
  XosombCaptureExecutionResult,
} from "../../src/features/mystic-number-lab/contracts/XosombCaptureExecutionContracts.js";

const [mode, directory, inputPath] = process.argv.slice(2);

if (!mode || !directory || !inputPath) {
  throw new Error("mode, directory and inputPath are required");
}

const captureAttemptId = "xosomb-process-recovery";
const databasePath = join(directory, "attempts.sqlite");
const auditPath = join(directory, "audit.sqlite");
const storeRoot = join(directory, "objects");

const bytes = new TextEncoder().encode(
  "<html>synthetic XOSOMB process recovery</html>",
);

const digest = createHash("sha256").update(bytes).digest("hex");
const contentHash = "sha256:" + digest;
const storageKey = "sha256/" + digest.slice(0, 2) + "/" + digest;

const input = JSON.parse(readFileSync(inputPath, "utf8")) as Omit<
  XosombCaptureExecutionInput,
  "captureId"
>;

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

const appendMarker = (name: string) =>
  appendFileSync(join(directory, name), "1\n");

let clock =
  Date.parse("2026-12-03T02:00:00.000Z") + (mode === "recover" ? 120_000 : 0);

type TestHost = ReturnType<
  typeof openLotteryEvidenceCaptureAttemptLedgerTestHost
>;

let host: TestHost | undefined;
let ledger: SqliteLotteryEvidenceCaptureAttemptLedger | undefined;
let audit: SqliteLotteryEvidenceCaptureAuditSink | undefined;

async function run(
  activeLedger: SqliteLotteryEvidenceCaptureAttemptLedger,
  activeAudit: SqliteLotteryEvidenceCaptureAuditSink,
  store: FileSystemLotteryEvidenceCaptureImmutableStore,
): Promise<void> {
  const adapter = {
    async execute(): Promise<XosombCaptureExecutionResult> {
      if (mode !== "first-before-audit" && mode !== "first-after-audit") {
        throw new Error(
          "Recovery process must not execute the capture adapter",
        );
      }

      appendMarker("adapter.calls");

      const stored = await store.putIfAbsent({
        key: storageKey,
        bytes,
        contentHash,
      });

      appendMarker("store.calls");

      return {
        manifest,
        storageKey: stored.storageKey,
      };
    },
  };

  const auditPort = {
    async append(
      event: Parameters<typeof activeAudit.append>[0],
    ): Promise<void> {
      if (mode === "first-before-audit") {
        if (typeof process.send !== "function") {
          throw new Error("IPC channel is required");
        }

        process.send({ type: "stored-before-audit" });

        // Intentionally remain pending.
        // The parent terminates this process to exercise recovery.
        await new Promise<void>(() => {});
        return;
      }

      if (mode === "first-after-audit") {
        await activeAudit.append(event);

        if (typeof process.send !== "function") {
          throw new Error("IPC channel is required");
        }

        process.send({ type: "audit-appended-before-mark" });

        // Intentionally remain pending.
        // The parent terminates this process to exercise recovery.
        await new Promise<void>(() => {});
        return;
      }

      if (mode !== "recover") {
        throw new Error("Unknown process fixture mode");
      }

      await activeAudit.append(event);
    },
  };

  const worker = new XosombCaptureExecutionWorker({
    dependency: host!.dependency,
    adapter,
    ledger: activeLedger,
    audit: auditPort,
    leaseOwner: "xosomb-process-" + mode,
    createLeaseToken: () => "lease-" + mode,
    leaseDurationMs: 60_000,
    now: () => new Date((clock += 1_000)),
  });

  const result = await worker.execute(input, captureAttemptId);

  if (mode !== "recover") {
    throw new Error("Only recovery mode should complete");
  }

  if (typeof process.send !== "function") {
    throw new Error("IPC channel is required");
  }

  await new Promise<void>((resolve, reject) => {
    process.send!(
      {
        type: "completed",
        storageKey: result.storageKey,
      },
      (sendError) => {
        if (sendError) {
          reject(sendError);
          return;
        }

        process.disconnect();
        resolve();
      },
    );
  });
}

async function main(): Promise<void> {
  try {
    host = openLotteryEvidenceCaptureAttemptLedgerTestHost(directory);

    ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(
      databasePath,
      host.dependency,
    );

    audit = new SqliteLotteryEvidenceCaptureAuditSink(
      auditPath,
      host.dependency,
    );

    const store = new FileSystemLotteryEvidenceCaptureImmutableStore(
      storeRoot,
      host.dependency,
    );

    await run(ledger, audit, store);
  } catch (error) {
    process.stderr.write(
      (error instanceof Error ? error.stack : String(error)) + "\n",
    );

    process.exitCode = 1;
  } finally {
    const cleanupErrors: unknown[] = [];

    try {
      audit?.close();
    } catch (error) {
      cleanupErrors.push(error);
    }

    try {
      ledger?.close();
    } catch (error) {
      cleanupErrors.push(error);
    }

    try {
      host?.close();
    } catch (error) {
      cleanupErrors.push(error);
    }

    // Close IPC on both success and failure paths.
    // Preserve disconnect errors for the cleanup report.
    try {
      if (process.connected) {
        process.disconnect();
      }
    } catch (error) {
      cleanupErrors.push(error);
    }

    if (cleanupErrors.length > 0) {
      const cleanupError = new AggregateError(
        cleanupErrors,
        "XOSOMB process fixture cleanup failed",
      );

      process.stderr.write((cleanupError.stack ?? String(cleanupError)) + "\n");

      process.exitCode = 1;
    }
  }
}

void main();
