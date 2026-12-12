import { createHash } from "node:crypto";
import { fork } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LotterySourceEvidenceRecord } from "../../src/features/mystic-number-lab/contracts/LotterySourceEvidenceContracts.js";
import type { LotterySourceRegistryEntry } from "../../src/features/mystic-number-lab/contracts/LotterySourceRegistryContracts.js";
import type { XosombCaptureAuthorization } from "../../src/features/mystic-number-lab/contracts/XosombCaptureAuthorizationContracts.js";
import type {
  XosombAuthorizedCaptureManifest,
  XosombAuthorizedCaptureRequest,
} from "../../src/features/mystic-number-lab/contracts/XosombAuthorizedCaptureContracts.js";
import type { XosombCaptureTransportPolicy } from "../../src/features/mystic-number-lab/contracts/XosombCaptureExecutionContracts.js";
import type {
  XosombCaptureExecutionInput,
  XosombCaptureExecutionResult,
} from "../../src/features/mystic-number-lab/contracts/XosombCaptureExecutionContracts.js";
import { createXosombAuthorizedCaptureRequest } from "../../src/features/mystic-number-lab/ingestion/xosomb/createXosombAuthorizedCaptureRequest.js";
import { SqliteLotteryEvidenceCaptureAttemptLedger } from "./SqliteLotteryEvidenceCaptureAttemptLedger.js";
import { openLotteryEvidenceCaptureAttemptLedgerTestHost } from "./LotteryEvidenceCaptureAttemptLedgerTestSupport.js";
import type { LotteryEvidenceCaptureAuditSink } from "./LotteryEvidenceCaptureWorker.js";
import { XosombCaptureExecutionWorker } from "./XosombCaptureExecutionWorker.js";
import { XosombCaptureExecutionAdapter } from "../../src/features/mystic-number-lab/ingestion/xosomb/XosombCaptureExecutionAdapter.js";
import { FileSystemLotteryEvidenceCaptureImmutableStore } from "./FileSystemLotteryEvidenceCaptureImmutableStore.js";
import { SqliteLotteryEvidenceCaptureAuditSink } from "./SqliteLotteryEvidenceCaptureAuditSink.js";
import { validateLotteryEvidenceCaptureResolvedAddresses } from "./LotteryEvidenceCaptureNetworkPolicy.js";

const permissionHash = "sha256:" + "b".repeat(64);
const evidence: LotterySourceEvidenceRecord = {
  schemaVersion: 1,
  sourceId: "xosomb-candidate",
  sourceRecordId: "permission-snapshot-01",
  sourceVersion: "1",
  publisherId: "northern-council",
  authority: "official_regional_council",
  title: "Synthetic written permission evidence",
  sourceUrl: "https://xosomb.com.vn/legal/permission",
  contentHash: permissionHash,
  retrievedAt: "2026-12-01T10:00:00+07:00",
  mediaType: "application/pdf",
  language: "vi",
};
const registry: LotterySourceRegistryEntry = {
  schemaVersion: 1,
  sourceId: "xosomb-candidate",
  publisherId: "northern-council",
  authority: "official_regional_council",
  sourceFamily: "official_regional",
  canonicalUrl: "https://xosomb.com.vn/",
  upstreamSourceIds: [],
  independenceGroupId: "northern-council-origin",
  supportedRegions: ["north"],
  supportedStationIds: [],
  accessPolicy: "public",
  reviewStatus: "approved",
  effectiveFrom: "2026-01-01",
  reviewEvidence: [
    {
      sourceId: evidence.sourceId,
      sourceRecordId: evidence.sourceRecordId,
      contentHash: evidence.contentHash,
    },
  ],
};
const authorization: XosombCaptureAuthorization = {
  schemaVersion: 1,
  authorizationId: "xosomb-permission-v1",
  sourceId: "xosomb-candidate",
  publisherId: "northern-council",
  canonicalOrigin: "https://xosomb.com.vn",
  allowedPathPrefixes: ["/results/xsmb"],
  allowedMethods: ["GET"],
  allowedMediaTypes: ["text/html"],
  purpose: "draw_result",
  permissionBasis: "written_permission",
  status: "approved",
  effectiveFrom: "2026-12-01",
  reviewedAt: "2026-12-02T09:00:00+07:00",
  reviewerId: "governance-reviewer",
  permissionEvidence: {
    sourceId: evidence.sourceId,
    sourceRecordId: evidence.sourceRecordId,
    contentHash: evidence.contentHash,
  },
};
const asOfDate = "2026-12-03";
const bytes = new TextEncoder().encode(
  "<html>synthetic XOSOMB process recovery</html>",
);
const digest = createHash("sha256").update(bytes).digest("hex");
const contentHash = "sha256:" + digest;
const storageKey = "sha256/" + digest.slice(0, 2) + "/" + digest;
const captureAttemptId = "xosomb-attempt-001";
const tempDirectories: string[] = [];

function makeInput(): Omit<XosombCaptureExecutionInput, "captureId"> {
  const result = createXosombAuthorizedCaptureRequest({
    authorization,
    sourceRegistryEntries: [registry],
    sourceEvidenceRecords: [evidence],
    requestId: "xosomb-xsmb-2026-12-02",
    requestedBy: "research-operator",
    requestedAt: "2026-12-03T09:00:00+07:00",
    drawDate: "2026-12-02",
    requestedPath: "/results/xsmb/2026-12-02",
  });
  if (!result.valid)
    throw new Error(
      "Invalid synthetic request: " +
        result.issues.map((issue) => issue.code).join(", "),
    );
  return {
    request: result.value,
    authorization,
    sourceRegistryEntries: [registry],
    sourceEvidenceRecords: [evidence],
    asOfDate,
  };
}

function makeManifest(
  input: Omit<XosombCaptureExecutionInput, "captureId">,
): XosombAuthorizedCaptureManifest {
  const request = input.request as Record<string, unknown>;
  const binding =
    request.authorizationBinding as XosombAuthorizedCaptureManifest["authorizationBinding"];
  return {
    schemaVersion: 1,
    captureId: captureAttemptId,
    requestId: String(request.requestId),
    sourceId: "xosomb-candidate",
    sourceRecordId: "sha256-" + digest,
    publisherId: "northern-council",
    declaredAuthority: "official_regional_council",
    requestedUrl: String(request.sourceUrl),
    finalUrl: String(request.sourceUrl),
    redirectChain: [],
    capturedAt: "2026-12-03T02:00:00.000Z",
    httpStatus: 200,
    mediaType: "text/html",
    contentLengthBytes: bytes.byteLength,
    contentHash,
    captureWorkerVersion: "xosomb-worker-test-1",
    capturePolicyVersion: "xosomb-policy-test-1",
    reviewStatus: "pending_review",
    authorizationBinding: binding,
    xosombDrawResultContext: {
      captureKind: "draw_result",
      lotteryTypeId: "xsmb",
      drawDate: "2026-12-02",
      parserId: "xosomb-northern-xsmb-html",
      parserVersion: "1",
    },
  };
}

function createHarness(
  options: {
    readonly auditAppend?: LotteryEvidenceCaptureAuditSink["append"];
    readonly adapterExecute?: (
      input: XosombCaptureExecutionInput,
    ) => Promise<XosombCaptureExecutionResult>;
  } = {},
) {
  const directory = mkdtempSync(join(tmpdir(), "xosomb-worker-"));
  tempDirectories.push(directory);
  const host = openLotteryEvidenceCaptureAttemptLedgerTestHost(directory);
  const ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(
    join(directory, "attempts.sqlite"),
    host.dependency,
  );
  const input = makeInput();
  const manifest = makeManifest(input);
  const adapterExecute = vi.fn(
    async (executionInput: XosombCaptureExecutionInput) => {
      if (options.adapterExecute) return options.adapterExecute(executionInput);
      return { manifest, storageKey };
    },
  );
  const append = options.auditAppend ?? vi.fn(async () => undefined);
  const audit: LotteryEvidenceCaptureAuditSink = { append };
  let clock = Date.parse("2026-12-03T02:00:00.000Z");
  let token = 0;
  const worker = new XosombCaptureExecutionWorker({
    dependency: host.dependency,
    adapter: { execute: adapterExecute },
    ledger,
    audit,
    leaseOwner: "xosomb-worker-test",
    createLeaseToken: () => "lease-token-" + ++token,
    leaseDurationMs: 60_000,
    now: () => new Date(clock),
  });
  return {
    dependency: host.dependency,
    worker,
    ledger,
    input,
    manifest,
    adapterExecute,
    append,
    advanceClock: (milliseconds: number) => {
      clock += milliseconds;
    },
    close: () => {
      ledger.close();
      host.close();
    },
  };
}

afterEach(() => {
  for (const directory of tempDirectories.splice(0))
    rmSync(directory, { recursive: true, force: true });
});

describe("XosombCaptureExecutionWorker", () => {
  it("rejects FREEZING admission before reading or reserving an attempt", async () => {
    const harness = createHarness();
    const getSpy = vi.spyOn(harness.ledger, "get");
    const freeze = harness.dependency.coordinator.beginFreeze();
    try {
      await expect(
        harness.worker.execute(harness.input, captureAttemptId),
      ).rejects.toThrow();
      expect(getSpy).not.toHaveBeenCalled();
      expect(harness.dependency.coordinator.getStatus().activeLeaseCount).toBe(
        0,
      );
    } finally {
      harness.dependency.coordinator.abortFreezeBeforeDiagnostic(
        freeze,
        "test_xosomb_admission",
      );
      harness.close();
    }
  });

  it("captures, persists the attempt, appends an audit event, and marks it audited", async () => {
    const harness = createHarness();
    try {
      const result = await harness.worker.execute(
        harness.input,
        captureAttemptId,
      );
      const record = await harness.ledger.get(captureAttemptId);
      expect(result).toEqual({ manifest: harness.manifest, storageKey });
      expect(record?.status).toBe("audited");
      expect(record?.contentHash).toBe(contentHash);
      expect(record?.storageKey).toBe(storageKey);
      expect(harness.adapterExecute).toHaveBeenCalledOnce();
      expect(harness.append).toHaveBeenCalledOnce();
      expect(harness.manifest.reviewStatus).toBe("pending_review");
    } finally {
      harness.close();
    }
  });

  it("rejects a backdated request before reserving an attempt when permission has expired", async () => {
    const harness = createHarness();
    const expiredAuthorization = {
      ...authorization,
      effectiveTo: "2026-12-02",
    };
    const requestResult = createXosombAuthorizedCaptureRequest({
      authorization: expiredAuthorization,
      sourceRegistryEntries: [registry],
      sourceEvidenceRecords: [evidence],
      requestId: "xosomb-xsmb-backdated-2026-12-02",
      requestedBy: "research-operator",
      requestedAt: "2026-12-02T09:00:00+07:00",
      drawDate: "2026-12-02",
      requestedPath: "/results/xsmb/2026-12-02",
    });
    if (!requestResult.valid)
      throw new Error(
        "Backdated request fixture invalid: " +
          requestResult.issues.map((issue) => issue.code).join(", "),
      );
    try {
      await expect(
        harness.worker.execute(
          {
            ...harness.input,
            request: requestResult.value,
            authorization: expiredAuthorization,
            asOfDate: "2026-12-02",
          },
          captureAttemptId,
        ),
      ).rejects.toThrow("trusted current date");
      expect(await harness.ledger.get(captureAttemptId)).toBeNull();
      expect(harness.adapterExecute).not.toHaveBeenCalled();
      expect(harness.append).not.toHaveBeenCalled();
    } finally {
      harness.close();
    }
  });

  it("returns an audited retry without recapturing, restorage, or duplicate audit", async () => {
    const harness = createHarness();
    try {
      await harness.worker.execute(harness.input, captureAttemptId);
      const retry = await harness.worker.execute(
        {
          ...harness.input,
          authorization: { ...authorization, status: "expired" },
        },
        captureAttemptId,
      );
      expect(retry).toEqual({ manifest: harness.manifest, storageKey });
      expect(harness.adapterExecute).toHaveBeenCalledOnce();
      expect(harness.append).toHaveBeenCalledOnce();
    } finally {
      harness.close();
    }
  });

  it("recovers a stored attempt after audit failure without recapturing, even after permission expiry", async () => {
    let failAudit = true;
    const append = vi.fn(async () => {
      if (failAudit) throw new Error("synthetic audit sink interruption");
    });
    const harness = createHarness({ auditAppend: append });
    try {
      await expect(
        harness.worker.execute(harness.input, captureAttemptId),
      ).rejects.toThrow("synthetic audit sink interruption");
      const stored = await harness.ledger.get(captureAttemptId);
      expect(stored?.status).toBe("stored");
      expect(stored?.manifest).toBeDefined();

      failAudit = false;
      harness.advanceClock(120_000);
      const recovered = await harness.worker.execute(
        {
          ...harness.input,
          authorization: { ...authorization, status: "expired" },
          asOfDate: "2027-01-01",
        },
        captureAttemptId,
      );
      const audited = await harness.ledger.get(captureAttemptId);
      expect(recovered).toEqual({ manifest: harness.manifest, storageKey });
      expect(audited?.status).toBe("audited");
      expect(harness.adapterExecute).toHaveBeenCalledOnce();
      expect(append).toHaveBeenCalledTimes(2);
    } finally {
      harness.close();
    }
  });

  it("rejects reuse of an audited attempt ID with a different request", async () => {
    const harness = createHarness();
    try {
      await harness.worker.execute(harness.input, captureAttemptId);
      const changed = {
        ...harness.input,
        request: {
          ...(harness.input.request as Record<string, unknown>),
          requestId: "different-request-id",
        },
      };
      await expect(
        harness.worker.execute(changed, captureAttemptId),
      ).rejects.toThrow("already bound to a different authorized request");
      expect(harness.adapterExecute).toHaveBeenCalledOnce();
      expect(harness.append).toHaveBeenCalledOnce();
    } finally {
      harness.close();
    }
  });

  it("rejects reuse of a stored attempt ID with a different request before audit recovery", async () => {
    const append = vi.fn(async () => {
      throw new Error("audit unavailable");
    });
    const harness = createHarness({ auditAppend: append });
    try {
      await expect(
        harness.worker.execute(harness.input, captureAttemptId),
      ).rejects.toThrow("audit unavailable");
      harness.advanceClock(120_000);
      const changed = {
        ...harness.input,
        request: {
          ...(harness.input.request as Record<string, unknown>),
          drawDate: "2026-12-01",
        },
      };
      await expect(
        harness.worker.execute(changed, captureAttemptId),
      ).rejects.toThrow("already bound to a different authorized request");
      expect(harness.adapterExecute).toHaveBeenCalledOnce();
      expect(append).toHaveBeenCalledOnce();
    } finally {
      harness.close();
    }
  });

  it("integrates the XOSOMB adapter with the real immutable filesystem store, SQLite ledger, and SQLite audit chain", async () => {
    const directory = mkdtempSync(join(tmpdir(), "xosomb-worker-integration-"));
    tempDirectories.push(directory);
    const host = openLotteryEvidenceCaptureAttemptLedgerTestHost(directory);
    const ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(
      join(directory, "attempts.sqlite"),
      host.dependency,
    );
    const audit = new SqliteLotteryEvidenceCaptureAuditSink(
      join(directory, "audit.sqlite"),
      host.dependency,
    );
    const storeRoot = join(directory, "evidence");
    const store = new FileSystemLotteryEvidenceCaptureImmutableStore(
      storeRoot,
      host.dependency,
    );
    const input = makeInput();
    const clock = Date.parse("2026-12-03T02:00:00.000Z");
    let token = 0;
    const transportCapture = vi.fn(
      async (
        _request: XosombAuthorizedCaptureRequest,
        policy: XosombCaptureTransportPolicy,
      ) => {
        expect(policy.allowedOrigin).toBe("https://xosomb.com.vn");
        expect(
          policy.authorizeRedirect(
            "https://xosomb.com.vn/results/xsmb/2026-12-02",
          ),
        ).toBe(true);
        expect(policy.validateResolvedAddresses(["1.1.1.1"])).toBe(true);
        return {
          status: 200,
          body: bytes,
          headers: {
            "content-type": "text/html; charset=utf-8",
            "content-length": String(bytes.byteLength),
            "content-encoding": "identity",
            etag: '"synthetic-etag"',
          },
          redirectChain: [],
          finalUrl: String(
            (input.request as Record<string, unknown>).sourceUrl,
          ),
          transportTrace: [
            {
              url: String((input.request as Record<string, unknown>).sourceUrl),
              resolvedAddresses: ["1.1.1.1"],
              connectedAddress: "1.1.1.1",
            },
          ],
        };
      },
    );
    const adapter = new XosombCaptureExecutionAdapter({
      dependency: host.dependency,
      transport: { capture: transportCapture },
      store,
      maxResponseBytes: 1024 * 1024,
      maxRedirects: 5,
      timeoutMs: 5_000,
      validateResolvedAddresses: (addresses) =>
        validateLotteryEvidenceCaptureResolvedAddresses(addresses).valid,
      workerVersion: "xosomb-integration-worker-1",
      policyVersion: "xosomb-integration-policy-1",
      now: () => new Date(clock),
    });
    const worker = new XosombCaptureExecutionWorker({
      dependency: host.dependency,
      adapter,
      ledger,
      audit,
      leaseOwner: "xosomb-integration-worker",
      createLeaseToken: () => "integration-lease-" + ++token,
      leaseDurationMs: 60_000,
      now: () => new Date(clock),
    });
    try {
      const first = await worker.execute(input, captureAttemptId);
      const persisted = await ledger.get(captureAttemptId);
      const auditChain = await audit.verifyChain();
      const storedBytes = readFileSync(
        join(storeRoot, "sha256", digest.slice(0, 2), digest),
      );
      expect(first.storageKey).toBe(storageKey);
      expect(first.manifest).toMatchObject({
        captureId: captureAttemptId,
        requestId: "xosomb-xsmb-2026-12-02",
        contentHash,
        contentLengthBytes: bytes.byteLength,
        reviewStatus: "pending_review",
        authorizationBinding: {
          authorizationId: "xosomb-permission-v1",
        },
      });
      expect(persisted?.status).toBe("audited");
      expect(storedBytes.equals(Buffer.from(bytes))).toBe(true);
      expect(auditChain).toMatchObject({
        valid: true,
        verifiedEventCount: 1,
        headSequence: 1,
      });
      expect(transportCapture).toHaveBeenCalledOnce();

      const retry = await worker.execute(input, captureAttemptId);
      expect(retry).toEqual(first);
      expect(transportCapture).toHaveBeenCalledOnce();
      expect(await audit.verifyChain()).toMatchObject({
        valid: true,
        verifiedEventCount: 1,
      });
    } finally {
      ledger.close();
      audit.close();
      host.close();
    }
  });

  it.each(["first-before-audit", "first-after-audit"] as const)(
    "recovers XOSOMB durable state after process termination at %s without duplicate capture, storage, or audit",
    async (firstMode) => {
      const directory = mkdtempSync(join(tmpdir(), "xosomb-process-crash-"));
      tempDirectories.push(directory);
      const inputPath = join(directory, "request.json");
      writeFileSync(inputPath, JSON.stringify(makeInput()), "utf8");
      const fixturePath = join(
        process.cwd(),
        "tools",
        "mystic-lottery-evidence-capture",
        "XosombCaptureExecutionWorker.process-fixture.ts",
      );
      const startChild = (mode: string) => {
        const child = fork(fixturePath, [mode, directory, inputPath], {
          execArgv: ["--import", "tsx"],
          stdio: ["ignore", "ignore", "pipe", "ipc"],
        });
        let stderr = "";
        child.stderr?.setEncoding("utf8");
        child.stderr?.on("data", (chunk) => {
          stderr += chunk;
        });
        return { child, getStderr: () => stderr };
      };
      const waitForMessage = (
        child: ReturnType<typeof startChild>["child"],
      ): Promise<Record<string, unknown>> =>
        new Promise((resolve, reject) => {
          const cleanup = () => {
            child.off("message", onMessage);
            child.off("error", onError);
            child.off("exit", onExit);
          };
          const onMessage = (message: unknown) => {
            cleanup();
            resolve(message as Record<string, unknown>);
          };
          const onError = (error: Error) => {
            cleanup();
            reject(error);
          };
          const onExit = (
            code: number | null,
            signal: NodeJS.Signals | null,
          ) => {
            cleanup();
            reject(
              new Error(
                "Child exited before checkpoint (" + code + ", " + signal + ")",
              ),
            );
          };
          child.once("message", onMessage);
          child.once("error", onError);
          child.once("exit", onExit);
        });

      const first = startChild(firstMode);
      const firstMessage = await waitForMessage(first.child);
      expect(firstMessage.type).toBe(
        firstMode === "first-before-audit"
          ? "stored-before-audit"
          : "audit-appended-before-mark",
      );
      first.child.kill("SIGKILL");
      const [firstExitCode] = await new Promise<
        [number | null, NodeJS.Signals | null]
      >((resolve) =>
        first.child.once("exit", (code, signal) => resolve([code, signal])),
      );
      expect(firstExitCode).not.toBe(0);

      const recovery = startChild("recover");
      const recoveredMessage = await waitForMessage(recovery.child);
      expect(recoveredMessage).toMatchObject({ type: "completed", storageKey });
      const [recoveryExitCode] = await new Promise<
        [number | null, NodeJS.Signals | null]
      >((resolve) =>
        recovery.child.once("exit", (code, signal) => resolve([code, signal])),
      );
      expect(recoveryExitCode, recovery.getStderr()).toBe(0);

      const host = openLotteryEvidenceCaptureAttemptLedgerTestHost(directory);
      const ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(
        join(directory, "attempts.sqlite"),
        host.dependency,
      );
      const audit = new SqliteLotteryEvidenceCaptureAuditSink(
        join(directory, "audit.sqlite"),
        host.dependency,
      );
      try {
        expect(await ledger.get("xosomb-process-recovery")).toMatchObject({
          status: "audited",
          storageKey,
          contentHash,
        });
        expect(await audit.verifyChain()).toMatchObject({
          valid: true,
          verifiedEventCount: 1,
          headSequence: 1,
        });
        expect(await audit.get("xosomb-process-recovery")).toMatchObject({
          idempotencyKey: "xosomb-process-recovery",
          captureId: "xosomb-process-recovery",
          contentHash,
          storageKey,
        });
        expect(readFileSync(join(directory, "adapter.calls"), "utf8")).toBe(
          "1" + String.fromCharCode(10),
        );
        expect(readFileSync(join(directory, "store.calls"), "utf8")).toBe(
          "1" + String.fromCharCode(10),
        );
        expect(
          readFileSync(
            join(directory, "objects", "sha256", digest.slice(0, 2), digest),
          ).equals(Buffer.from(bytes)),
        ).toBe(true);
      } finally {
        audit.close();
        ledger.close();
        host.close();
      }
    },
  );
  it("does not audit or mark stored when the attempt lease is fenced before the durable transition", async () => {
    const harness = createHarness();
    const renewLeaseSpy = vi
      .spyOn(harness.ledger, "renewLease")
      .mockImplementation(async (input) => {
        const current = await harness.ledger.get(input.captureAttemptId);
        return { disposition: "conflict" as const, record: current! };
      });
    try {
      await expect(
        harness.worker.execute(harness.input, captureAttemptId),
      ).rejects.toThrow("lease was lost");
      expect(await harness.ledger.get(captureAttemptId)).toMatchObject({
        status: "reserved",
      });
      expect(harness.adapterExecute).toHaveBeenCalledOnce();
      expect(harness.append).not.toHaveBeenCalled();
    } finally {
      renewLeaseSpy.mockRestore();
      harness.close();
    }
  });
});
