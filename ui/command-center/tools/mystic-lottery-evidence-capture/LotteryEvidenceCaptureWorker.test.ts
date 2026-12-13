import { createHash, generateKeyPairSync } from "node:crypto";
import { fork } from "node:child_process";
import { once } from "node:events";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { SqliteLotteryEvidenceCaptureAttemptLedger } from "./SqliteLotteryEvidenceCaptureAttemptLedger.js";
import { openLotteryEvidenceCaptureAttemptLedgerTestHost } from "./LotteryEvidenceCaptureAttemptLedgerTestSupport.js";
import { SqliteLotteryEvidenceCaptureAuditSink } from "./SqliteLotteryEvidenceCaptureAuditSink.js";
import { SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider } from "./SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.js";
import { readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain } from "./LotteryEvidenceCaptureAuditCheckpointArchiveStore.js";
import type { LotteryEvidenceCaptureRequest } from "../../src/features/mystic-number-lab/contracts/LotteryEvidenceCaptureContracts.js";
import type {
  LotteryEvidenceCaptureAttemptLedger,
  LotteryEvidenceCaptureAttemptRecord,
  LotteryEvidenceCaptureAttemptReservation,
} from "./LotteryEvidenceCaptureAttemptLedger.js";
import {
  LotteryEvidenceCaptureWorker,
  type LotteryEvidenceCaptureAuditSink,
  type LotteryEvidenceCaptureCheckpointArchiveRecovery,
  type LotteryEvidenceCaptureHttpResponse,
  type LotteryEvidenceCaptureImmutableStore,
  type LotteryEvidenceCaptureTransport,
} from "./LotteryEvidenceCaptureWorker.js";

const request: LotteryEvidenceCaptureRequest = {
  schemaVersion: 1,
  requestId: "request-001",
  sourceId: "source-001",
  publisherId: "publisher-001",
  authority: "official_issuer",
  sourceUrl: "https://lottery.example.vn/rules.pdf",
  requestedBy: "operator-001",
  requestedAt: "2026-11-26T10:00:00+07:00",
  purpose: "Capture synthetic issuer rules for worker tests",
  targetType: "issuer",
  targetId: "issuer-001",
  expectedMediaTypes: ["application/pdf"],
};

const bytes = new TextEncoder().encode("%PDF-1.7 synthetic evidence bytes");

const workerTestHosts: Array<{
  readonly directory: string;
  readonly host: ReturnType<
    typeof openLotteryEvidenceCaptureAttemptLedgerTestHost
  >;
}> = [];

afterEach(() => {
  for (const { directory, host } of workerTestHosts.splice(0)) {
    host.close();
    rmSync(directory, { recursive: true, force: true });
  }
});

function response(
  overrides: Partial<LotteryEvidenceCaptureHttpResponse> = {},
): LotteryEvidenceCaptureHttpResponse {
  return {
    status: 200,
    finalUrl: request.sourceUrl,
    redirectChain: [],
    headers: {
      "content-type": "application/pdf; charset=binary",
      etag: '"synthetic-v1"',
    },
    body: bytes,
    ...overrides,
  };
}

class MemoryAttemptLedger implements LotteryEvidenceCaptureAttemptLedger {
  private record: LotteryEvidenceCaptureAttemptRecord | null = null;

  async reserve(
    input: Parameters<LotteryEvidenceCaptureAttemptLedger["reserve"]>[0],
  ): Promise<LotteryEvidenceCaptureAttemptReservation> {
    if (!this.record) {
      this.record = {
        captureAttemptId: input.captureAttemptId,
        requestId: input.requestId,
        requestFingerprint: input.requestFingerprint,
        status: "reserved",
        revision: 1,
        reservedAt: input.reservedAt,
        leaseOwner: input.leaseOwner,
        leaseToken: input.leaseToken,
        leaseExpiresAt: input.leaseExpiresAt,
      };
      return { disposition: "acquired", record: this.record };
    }
    if (
      this.record.captureAttemptId !== input.captureAttemptId ||
      this.record.requestId !== input.requestId ||
      this.record.requestFingerprint !== input.requestFingerprint
    ) {
      return { disposition: "conflict", record: this.record };
    }
    if (this.record.status === "audited")
      return { disposition: "completed", record: this.record };
    if (Date.parse(this.record.leaseExpiresAt) > Date.parse(input.reservedAt)) {
      return { disposition: "in_progress", record: this.record };
    }
    this.record = {
      ...this.record,
      revision: this.record.revision + 1,
      leaseOwner: input.leaseOwner,
      leaseToken: input.leaseToken,
      leaseExpiresAt: input.leaseExpiresAt,
    };
    return { disposition: "acquired", record: this.record };
  }

  async renewLease(
    input: Parameters<LotteryEvidenceCaptureAttemptLedger["renewLease"]>[0],
  ) {
    if (!this.record) throw new Error("missing record");
    if (
      this.record.revision !== input.expectedRevision ||
      this.record.leaseToken !== input.leaseToken ||
      this.record.status === "audited" ||
      Date.parse(this.record.leaseExpiresAt) <= Date.parse(input.renewedAt) ||
      Date.parse(input.leaseExpiresAt) <= Date.parse(this.record.leaseExpiresAt)
    ) {
      return { disposition: "conflict" as const, record: this.record };
    }
    this.record = { ...this.record, leaseExpiresAt: input.leaseExpiresAt };
    return { disposition: "advanced" as const, record: this.record };
  }

  async markStored(
    input: Parameters<LotteryEvidenceCaptureAttemptLedger["markStored"]>[0],
  ) {
    if (!this.record) throw new Error("missing record");
    if (this.record.status === "stored" || this.record.status === "audited") {
      const identical =
        this.record.contentHash === input.contentHash &&
        this.record.storageKey === input.storageKey &&
        JSON.stringify(this.record.manifest) === JSON.stringify(input.manifest);
      return {
        disposition: identical
          ? ("already_applied" as const)
          : ("conflict" as const),
        record: this.record,
      };
    }
    if (
      this.record.revision !== input.expectedRevision ||
      this.record.leaseToken !== input.leaseToken ||
      Date.parse(this.record.leaseExpiresAt) <= Date.parse(input.storedAt)
    ) {
      return { disposition: "conflict" as const, record: this.record };
    }
    this.record = {
      ...this.record,
      status: "stored",
      revision: this.record.revision + 1,
      manifest: input.manifest,
      contentHash: input.contentHash,
      storageKey: input.storageKey,
      storedAt: input.storedAt,
    };
    return { disposition: "advanced" as const, record: this.record };
  }

  async markAudited(
    input: Parameters<LotteryEvidenceCaptureAttemptLedger["markAudited"]>[0],
  ) {
    if (!this.record) throw new Error("missing record");
    if (this.record.status === "audited")
      return { disposition: "already_applied" as const, record: this.record };
    if (
      this.record.status !== "stored" ||
      this.record.revision !== input.expectedRevision ||
      this.record.leaseToken !== input.leaseToken ||
      Date.parse(this.record.leaseExpiresAt) <= Date.parse(input.auditedAt)
    ) {
      return { disposition: "conflict" as const, record: this.record };
    }
    this.record = {
      ...this.record,
      status: "audited",
      revision: this.record.revision + 1,
      auditedAt: input.auditedAt,
    };
    return { disposition: "advanced" as const, record: this.record };
  }

  async get(): Promise<LotteryEvidenceCaptureAttemptRecord | null> {
    return this.record;
  }
}

function createHarness(
  overrides: {
    transportResponse?: LotteryEvidenceCaptureHttpResponse;
    maxResponseBytes?: number;
    store?: LotteryEvidenceCaptureImmutableStore;
    audit?: LotteryEvidenceCaptureAuditSink;
    transport?: LotteryEvidenceCaptureTransport;
    checkpointArchive?: LotteryEvidenceCaptureCheckpointArchiveRecovery;
  } = {},
) {
  const directory = mkdtempSync(join(tmpdir(), "mystic-worker-quiescence-"));
  const host = openLotteryEvidenceCaptureAttemptLedgerTestHost(directory);
  workerTestHosts.push({ directory, host });
  let clock = new Date("2026-12-03T03:00:00.000Z").getTime();
  const now = () => {
    clock += 1_000;
    return new Date(clock);
  };
  const advanceTime = (milliseconds: number) => {
    clock += milliseconds;
  };
  const capture = vi.fn(async () => overrides.transportResponse ?? response());
  const putIfAbsent = vi.fn(async (input: { key: string }) => ({
    storageKey: input.key,
  }));
  const append = vi.fn(async () => undefined);
  const transport: LotteryEvidenceCaptureTransport = overrides.transport ?? {
    capture,
  };
  const store: LotteryEvidenceCaptureImmutableStore = overrides.store ?? {
    putIfAbsent,
  };
  const audit: LotteryEvidenceCaptureAuditSink = overrides.audit ?? { append };
  const ledger = new MemoryAttemptLedger();
  let leaseTokenSequence = 0;
  const worker = new LotteryEvidenceCaptureWorker({
    dependency: host.dependency,
    transport,
    store,
    audit,
    ledger,
    maxResponseBytes: overrides.maxResponseBytes ?? 1024,
    timeoutMs: 5_000,
    leaseOwner: "worker-test-1",
    createLeaseToken: () => "lease-token-test-" + ++leaseTokenSequence,
    leaseDurationMs: 60_000,
    workerVersion: "mystic-capture-worker-test-1",
    policyVersion: "mystic-capture-policy-test-1",
    now,
    ...(overrides.checkpointArchive
      ? { checkpointArchive: overrides.checkpointArchive }
      : {}),
  });
  return { worker, capture, putIfAbsent, append, ledger, advanceTime, host };
}

describe("LotteryEvidenceCaptureWorker", () => {
  it("hashes and stores exact bytes, then durably advances the stable attempt to audited", async () => {
    const harness = createHarness();
    const result = await harness.worker.capture(request, "capture-001");
    const digest = createHash("sha256").update(bytes).digest("hex");

    expect(result.manifest.captureId).toBe("capture-001");
    expect(result.manifest.contentHash).toBe("sha256:" + digest);
    expect(result.manifest.contentLengthBytes).toBe(bytes.byteLength);
    expect(result.manifest.sourceRecordId).toBe("sha256-" + digest);
    expect(result.manifest.reviewStatus).toBe("pending_review");
    expect(harness.putIfAbsent).toHaveBeenCalledWith(
      expect.objectContaining({
        key: "sha256/" + digest.slice(0, 2) + "/" + digest,
        contentHash: "sha256:" + digest,
        bytes: expect.any(Uint8Array),
      }),
    );
    expect(harness.append).toHaveBeenCalledOnce();
    expect(harness.append).toHaveBeenCalledWith(
      expect.objectContaining({
        idempotencyKey: "capture-001",
        captureId: "capture-001",
      }),
    );
    expect((await harness.ledger.get())?.status).toBe("audited");
    expect(
      harness.host.dependency.coordinator.getStatus().activeLeaseCount,
    ).toBe(0);
    expect(harness.capture).toHaveBeenCalledWith(request, {
      maxResponseBytes: 1024,
      maxRedirects: 5,
      timeoutMs: 5_000,
    });
  });

  it("rejects capture and direct checkpoint recovery during FREEZING before worker effects", async () => {
    const harness = createHarness();
    const coordinator = harness.host.dependency.coordinator;
    const freeze = coordinator.beginFreeze();

    await expect(
      harness.worker.capture(request, "capture-freezing"),
    ).rejects.toThrow(/FREEZING/);
    await expect(
      harness.worker.recoverPendingCheckpointArchives(),
    ).rejects.toThrow(/FREEZING/);

    expect(harness.capture).not.toHaveBeenCalled();
    expect(harness.putIfAbsent).not.toHaveBeenCalled();
    expect(harness.append).not.toHaveBeenCalled();
    expect(await harness.ledger.get()).toBeNull();
    expect(coordinator.getStatus().activeLeaseCount).toBe(0);

    coordinator.abortFreezeBeforeDiagnostic(freeze, "worker_test_abort");
    expect(coordinator.getStatus()).toMatchObject({
      mode: "OPEN",
      activeLeaseCount: 0,
    });
  });

  it("reuses the parent capture lease for nested checkpoint drains and releases direct drain leases", async () => {
    const keys = generateKeyPairSync("ed25519");

    type TestHost = ReturnType<
      typeof openLotteryEvidenceCaptureAttemptLedgerTestHost
    >;
    type TestCoordinator = TestHost["dependency"]["coordinator"];
    const coordinatorRef: { current: TestCoordinator | undefined } = {
      current: undefined,
    };
    const observed: Array<{ leaseId: string; operationKind: string }> = [];
    const listPendingCheckpointBatches = vi.fn(async () => {
      const coordinator = coordinatorRef.current;
      if (!coordinator) throw new Error("coordinator was not initialized");
      const leases = coordinator.listActiveLeases();
      expect(leases).toHaveLength(1);
      observed.push({
        leaseId: leases[0].leaseId,
        operationKind: leases[0].operationKind,
      });
      return [];
    });
    const harness = createHarness({
      checkpointArchive: {
        outbox: {
          listPendingCheckpointBatches,
          prepareCheckpointBatch: async () => undefined,
          markCheckpointBatchArchivedVerified: async () => undefined,
        },
        publisher: { append: async () => ({ archiveRecordId: "unused" }) },
        reader: { list: async () => [], get: async () => null },
        trustedKeys: { resolve: async () => null },
        privateKey: keys.privateKey,
        keyId: "worker-lease-test-key",
        keyVersion: 1,
      },
    });
    coordinatorRef.current = harness.host.dependency.coordinator;
    const coordinator = harness.host.dependency.coordinator;

    await harness.worker.recoverPendingCheckpointArchives();
    expect(observed[0].operationKind).toBe("checkpoint.recovery");
    expect(coordinator.getStatus().activeLeaseCount).toBe(0);

    observed.length = 0;
    await harness.worker.capture(request, "capture-nested-checkpoint");
    expect(observed).toHaveLength(2);
    expect(observed.map((lease) => lease.operationKind)).toEqual([
      "lottery-worker.capture",
      "lottery-worker.capture",
    ]);
    expect(new Set(observed.map((lease) => lease.leaseId)).size).toBe(1);
    expect(coordinator.getStatus().activeLeaseCount).toBe(0);
  });

  it("holds one direct capture lease through transport, object publication and audit settlement while freeze drains", async () => {
    type TestCoordinator = ReturnType<
      typeof openLotteryEvidenceCaptureAttemptLedgerTestHost
    >["dependency"]["coordinator"];

    const coordinatorRef: { current?: TestCoordinator } = {};
    let releaseAudit!: () => void;
    let signalAuditStarted!: () => void;

    const auditGate = new Promise<void>((resolve) => {
      releaseAudit = resolve;
    });
    const auditStarted = new Promise<void>((resolve) => {
      signalAuditStarted = resolve;
    });

    const observed: Array<{
      stage: string;
      leaseId: string;
      operationKind: string;
      participantIds: readonly string[];
    }> = [];

    const observe = (stage: string) => {
      const coordinator = coordinatorRef.current;
      if (!coordinator) throw new Error("coordinator was not initialized");

      const leases = coordinator.listActiveLeases();
      expect(leases).toHaveLength(1);

      observed.push({
        stage,
        leaseId: leases[0].leaseId,
        operationKind: leases[0].operationKind,
        participantIds: leases[0].participantIds,
      });
    };

    const harness = createHarness({
      transport: {
        capture: async () => {
          observe("transport");
          return response();
        },
      },
      store: {
        putIfAbsent: async (input) => {
          observe("object.publish");
          return { storageKey: input.key };
        },
      },
      audit: {
        append: async () => {
          observe("audit.append");
          signalAuditStarted();
          await auditGate;
        },
      },
    });

    const coordinator = harness.host.dependency.coordinator;
    coordinatorRef.current = coordinator;

    let capturePromise: Promise<unknown> | undefined;

    try {
      capturePromise = harness.worker.capture(
        request,
        "capture-worker-freeze-drain",
      );

      await auditStarted;

      const freeze = coordinator.beginFreeze();
      let freezeSettled = false;

      const freezeDrain = coordinator
        .waitForDrain(freeze, 3_000)
        .then((result) => {
          freezeSettled = true;
          return result;
        });

      await new Promise((resolve) => setTimeout(resolve, 40));

      expect(freezeSettled).toBe(false);
      expect(coordinator.getStatus()).toMatchObject({
        mode: "FREEZING",
        activeLeaseCount: 1,
      });

      releaseAudit();

      await capturePromise;
      await freezeDrain;

      expect(coordinator.getStatus()).toMatchObject({
        mode: "FROZEN",
        activeLeaseCount: 0,
      });

      expect(observed.map((entry) => entry.stage)).toEqual([
        "transport",
        "object.publish",
        "audit.append",
      ]);
      expect(new Set(observed.map((entry) => entry.leaseId)).size).toBe(1);
      expect(
        observed.every(
          (entry) => entry.operationKind === "lottery-worker.capture",
        ),
      ).toBe(true);
      expect(
        observed.every((entry) =>
          entry.participantIds.includes("capture.worker.direct"),
        ),
      ).toBe(true);
      expect((await harness.ledger.get())?.status).toBe("audited");
    } finally {
      releaseAudit();
      await capturePromise?.catch(() => undefined);
    }
  });
  it("persists the AZ24 draw date and parser provenance in the immutable capture manifest", async () => {
    const sourceUrl = "https://az24.vn/xsmb-sxmb-xo-so-mien-bac.html";
    const drawRequest: LotteryEvidenceCaptureRequest = {
      ...request,
      requestId: "az24-xsmb-2026-12-02",
      sourceId: "az24-xsmb",
      publisherId: "az24",
      authority: "secondary",
      sourceUrl,
      requestedAt: "2026-12-03T04:00:00+07:00",
      purpose: "Capture secondary XSMB result evidence for review",
      targetType: "draw_result",
      targetId: "xsmb-2026-12-02",
      expectedMediaTypes: ["text/html"],
      captureKind: "draw_result",
      lotteryTypeId: "xsmb",
      drawDate: "2026-12-02",
      parserId: "az24-xsmb-html",
      parserVersion: "1",
    };
    const htmlBytes = new TextEncoder().encode(
      "<html><h1>Kết quả xổ số miền Bắc</h1></html>",
    );
    const harness = createHarness({
      transportResponse: response({
        finalUrl: sourceUrl,
        headers: { "content-type": "text/html; charset=utf-8" },
        body: htmlBytes,
      }),
    });

    const result = await harness.worker.capture(
      drawRequest,
      "az24-capture-2026-12-02",
    );
    expect(result.manifest.declaredAuthority).toBe("secondary");
    expect(result.manifest.mediaType).toBe("text/html");
    expect(result.manifest.contentHash).toBe(
      "sha256:" + createHash("sha256").update(htmlBytes).digest("hex"),
    );
    expect(result.manifest.reviewStatus).toBe("pending_review");
    expect(harness.capture).toHaveBeenCalledWith(
      drawRequest,
      expect.objectContaining({ allowedHosts: ["az24.vn", "www.az24.vn"] }),
    );
    expect(result.manifest.drawResultContext).toEqual({
      captureKind: "draw_result",
      lotteryTypeId: "xsmb",
      drawDate: "2026-12-02",
      parserId: "az24-xsmb-html",
      parserVersion: "1",
    });
  });

  it("returns a completed attempt without refetching, storing or appending a duplicate audit", async () => {
    const harness = createHarness();
    const first = await harness.worker.capture(request, "capture-001");
    const second = await harness.worker.capture(request, "capture-001");
    expect(second).toEqual(first);
    expect(harness.capture).toHaveBeenCalledOnce();
    expect(harness.putIfAbsent).toHaveBeenCalledOnce();
    expect(harness.append).toHaveBeenCalledOnce();
  });

  it("rejects a duplicate invocation while another worker holds the live attempt lease", async () => {
    let releaseResponse:
      ((value: LotteryEvidenceCaptureHttpResponse) => void) | undefined;
    const transport: LotteryEvidenceCaptureTransport = {
      capture: () =>
        new Promise<LotteryEvidenceCaptureHttpResponse>((resolve) => {
          releaseResponse = resolve;
        }),
    };
    const harness = createHarness({ transport });
    const first = harness.worker.capture(request, "capture-lease-live");
    await Promise.resolve();
    await expect(
      harness.worker.capture(request, "capture-lease-live"),
    ).rejects.toThrow("already in progress");
    expect(releaseResponse).toBeTypeOf("function");
    releaseResponse!(response());
    await first;
  });

  it("replays audit from persisted stored state after a failed audit without refetching", async () => {
    const append = vi
      .fn()
      .mockRejectedValueOnce(new Error("audit unavailable"))
      .mockResolvedValueOnce(undefined);
    const harness = createHarness({ audit: { append } });
    await expect(
      harness.worker.capture(request, "capture-001"),
    ).rejects.toThrow("audit unavailable");
    expect(
      harness.host.dependency.coordinator.getStatus().activeLeaseCount,
    ).toBe(0);
    expect((await harness.ledger.get())?.status).toBe("stored");

    harness.advanceTime(61_000);
    const recovered = await harness.worker.capture(request, "capture-001");
    expect(recovered.manifest.captureId).toBe("capture-001");
    expect(harness.capture).toHaveBeenCalledOnce();
    expect(harness.putIfAbsent).toHaveBeenCalledOnce();
    expect(append).toHaveBeenCalledTimes(2);
    expect((await harness.ledger.get())?.status).toBe("audited");
  });

  it("recovers a stored attempt through the real SQLite ledger without refetching after worker restart", async () => {
    const directory = mkdtempSync(join(tmpdir(), "mystic-worker-recovery-"));
    const host = openLotteryEvidenceCaptureAttemptLedgerTestHost(directory);
    const ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(
      join(directory, "attempts.sqlite"),
      host.dependency,
    );
    let clock = new Date("2026-11-26T03:00:00.000Z").getTime();
    const now = () => {
      clock += 1_000;
      return new Date(clock);
    };
    const transportCapture = vi.fn(async () => response());
    const storePut = vi.fn(async (input: { key: string }) => ({
      storageKey: input.key,
    }));
    const auditAppend = vi
      .fn()
      .mockRejectedValueOnce(new Error("audit unavailable"))
      .mockResolvedValueOnce(undefined);
    const createWorker = (leaseOwner: string) =>
      new LotteryEvidenceCaptureWorker({
        dependency: host.dependency,
        transport: { capture: transportCapture },
        store: { putIfAbsent: storePut },
        audit: { append: auditAppend },
        ledger,
        maxResponseBytes: 1024,
        timeoutMs: 5_000,
        leaseOwner,
        createLeaseToken: () => "lease-" + leaseOwner,
        leaseDurationMs: 60_000,
        workerVersion: "mystic-capture-worker-test-1",
        policyVersion: "mystic-capture-policy-test-1",
        now,
      });
    try {
      const firstWorker = createWorker("worker-before-restart");
      await expect(
        firstWorker.capture(request, "capture-sqlite-recovery"),
      ).rejects.toThrow("audit unavailable");
      expect(await ledger.get("capture-sqlite-recovery")).toMatchObject({
        status: "stored",
        revision: 2,
      });
      expect(transportCapture).toHaveBeenCalledOnce();
      expect(storePut).toHaveBeenCalledOnce();

      // Simulate downtime longer than the persisted lease, then create a fresh worker instance.
      clock += 61_000;
      const restartedWorker = createWorker("worker-after-restart");
      const recovered = await restartedWorker.capture(
        request,
        "capture-sqlite-recovery",
      );

      expect(recovered.manifest.captureId).toBe("capture-sqlite-recovery");
      expect(transportCapture).toHaveBeenCalledOnce();
      expect(storePut).toHaveBeenCalledOnce();
      expect(auditAppend).toHaveBeenCalledTimes(2);
      expect(auditAppend).toHaveBeenLastCalledWith(
        expect.objectContaining({
          idempotencyKey: "capture-sqlite-recovery",
          contentHash: recovered.manifest.contentHash,
          storageKey: recovered.storageKey,
        }),
      );
      expect(await ledger.get("capture-sqlite-recovery")).toMatchObject({
        status: "audited",
        revision: 4,
      });
    } finally {
      ledger.close();
      host.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });
  it("recovers a stored attempt after the owning worker process is killed before audit", async () => {
    const directory = mkdtempSync(
      join(tmpdir(), "mystic-worker-process-crash-"),
    );
    const databasePath = join(directory, "attempts.sqlite");
    const host = openLotteryEvidenceCaptureAttemptLedgerTestHost(directory);
    const fixturePath = join(
      process.cwd(),
      "tools",
      "mystic-lottery-evidence-capture",
      "LotteryEvidenceCaptureWorker.process-fixture.ts",
    );
    const ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(
      databasePath,
      host.dependency,
    );
    const startChild = (mode: "first" | "recover") => {
      const child = fork(fixturePath, [mode, databasePath, directory], {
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

    try {
      const first = startChild("first");
      const firstMessage = await new Promise<Record<string, unknown>>(
        (resolve, reject) => {
          first.child.once("message", (message) =>
            resolve(message as Record<string, unknown>),
          );
          first.child.once("error", reject);
          first.child.once("exit", (code, signal) => {
            reject(
              new Error(
                "First worker exited before the crash checkpoint (" +
                  code +
                  ", " +
                  signal +
                  "): " +
                  first.getStderr(),
              ),
            );
          });
        },
      );
      expect(firstMessage).toMatchObject({
        type: "stored-before-audit",
        status: "stored",
      });
      expect(await ledger.get("capture-process-recovery")).toMatchObject({
        status: "stored",
        revision: 2,
        captureAttemptId: "capture-process-recovery",
      });

      first.child.kill("SIGKILL");
      const [firstExitCode, firstExitSignal] = (await once(
        first.child,
        "exit",
      )) as [number | null, NodeJS.Signals | null];
      expect(firstExitCode).not.toBe(0);
      expect(firstExitSignal === "SIGKILL" || firstExitSignal === null).toBe(
        true,
      );

      const recovery = startChild("recover");
      const recoveryMessage = await new Promise<Record<string, unknown>>(
        (resolve, reject) => {
          recovery.child.once("message", (message) =>
            resolve(message as Record<string, unknown>),
          );
          recovery.child.once("error", reject);
          recovery.child.once("exit", (code, signal) => {
            reject(
              new Error(
                "Recovery worker exited before reporting completion (" +
                  code +
                  ", " +
                  signal +
                  "): " +
                  recovery.getStderr(),
              ),
            );
          });
        },
      );
      expect(recoveryMessage.type).toBe("completed");
      const [recoveryExitCode] = (await once(recovery.child, "exit")) as [
        number | null,
        NodeJS.Signals | null,
      ];
      expect(recoveryExitCode, recovery.getStderr()).toBe(0);

      expect(await ledger.get("capture-process-recovery")).toMatchObject({
        status: "audited",
        revision: 4,
      });
      expect(readFileSync(join(directory, "transport.calls"), "utf8")).toBe(
        "fetch\n",
      );
      expect(readFileSync(join(directory, "store.calls"), "utf8")).toBe(
        "put\n",
      );
      const auditEvent = JSON.parse(
        readFileSync(join(directory, "audit-event.json"), "utf8"),
      ) as {
        idempotencyKey: string;
        captureId: string;
        contentHash: string;
        storageKey: string;
      };
      expect(auditEvent.idempotencyKey).toBe("capture-process-recovery");
      expect(auditEvent.captureId).toBe("capture-process-recovery");
      expect(auditEvent.contentHash).toMatch(/^sha256:/);
      expect(auditEvent.storageKey).toMatch(/^sha256\//);
    } finally {
      ledger.close();
      host.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("rejects a different request reusing the same attempt ID", async () => {
    const harness = createHarness();
    await harness.worker.capture(request, "capture-001");
    await expect(
      harness.worker.capture(
        { ...request, purpose: "A different intent" },
        "capture-001",
      ),
    ).rejects.toThrow("already bound to a different request");
  });

  it("rejects invalid requests before reserving or calling the transport", async () => {
    const harness = createHarness();
    await expect(
      harness.worker.capture(
        { ...request, sourceUrl: "http://127.0.0.1/" },
        "capture-001",
      ),
    ).rejects.toThrow("Invalid evidence capture request");
    expect(harness.capture).not.toHaveBeenCalled();
    expect(await harness.ledger.get()).toBeNull();
  });

  it("rejects private literal request destinations before reserving or invoking transport", async () => {
    const harness = createHarness();
    await expect(
      harness.worker.capture(
        { ...request, sourceUrl: "https://127.0.0.1/private" },
        "capture-001",
      ),
    ).rejects.toThrow("Evidence request destination rejected");
    expect(harness.capture).not.toHaveBeenCalled();
    expect(await harness.ledger.get()).toBeNull();
  });

  it("rejects responses that exceed the byte limit before storage", async () => {
    const harness = createHarness({ maxResponseBytes: 4 });
    await expect(
      harness.worker.capture(request, "capture-001"),
    ).rejects.toThrow("exceeded the configured byte limit");
    expect(harness.putIfAbsent).not.toHaveBeenCalled();
    expect(harness.append).not.toHaveBeenCalled();
  });

  it("rejects a media type not authorized by the request", async () => {
    const harness = createHarness({
      transportResponse: response({ headers: { "content-type": "text/html" } }),
    });
    await expect(
      harness.worker.capture(request, "capture-001"),
    ).rejects.toThrow("media type was not authorized");
    expect(harness.putIfAbsent).not.toHaveBeenCalled();
  });

  it("rejects non-HTTPS redirect destinations and inconsistent final URLs", async () => {
    const insecure = createHarness({
      transportResponse: response({
        finalUrl: "http://127.0.0.1/private",
        redirectChain: ["http://127.0.0.1/private"],
      }),
    });
    await expect(
      insecure.worker.capture(request, "capture-001"),
    ).rejects.toThrow("final URL rejected");

    const unsafePort = createHarness({
      transportResponse: response({
        finalUrl: request.sourceUrl,
        redirectChain: ["https://lottery.example.vn:8443/rules.pdf"],
      }),
    });
    await expect(
      unsafePort.worker.capture(request, "capture-001"),
    ).rejects.toThrow("redirect destination rejected");

    const mismatch = createHarness({
      transportResponse: response({
        finalUrl: "https://lottery.example.vn/other.pdf",
        redirectChain: [],
      }),
    });
    await expect(
      mismatch.worker.capture(request, "capture-001"),
    ).rejects.toThrow("does not match its redirect chain");
  });

  it("rejects a mismatched checkpoint and archive signing key before publisher invocation", async () => {
    const directory = mkdtempSync(
      join(tmpdir(), "mystic-worker-archive-key-mismatch-"),
    );
    const auditPath = join(directory, "audit.sqlite");
    const host = openLotteryEvidenceCaptureAttemptLedgerTestHost(directory);
    const checkpointKeys = generateKeyPairSync("ed25519");
    const archiveKeys = generateKeyPairSync("ed25519");
    const trustedKeys = {
      resolve: async (keyId: string, keyVersion: number) =>
        keyId === "worker-key-mismatch" && keyVersion === 1
          ? { publicKey: checkpointKeys.publicKey, status: "trusted" as const }
          : null,
    };
    const audit = new SqliteLotteryEvidenceCaptureAuditSink(
      auditPath,
      host.dependency,
      {
        batchSize: 1,
        privateKey: checkpointKeys.privateKey,
        now: () => new Date("2026-12-03T03:00:00.000Z"),
      },
    );
    const ledger = new MemoryAttemptLedger();
    const publisher = {
      append: vi.fn(async () => ({ archiveRecordId: "unexpected" })),
    };
    const common = {
      dependency: host.dependency,
      transport: { capture: async () => response() },
      store: {
        putIfAbsent: async (input: { key: string }) => ({
          storageKey: input.key,
        }),
      },
      audit,
      ledger,
      maxResponseBytes: 1024,
      timeoutMs: 5_000,
      leaseOwner: "worker-key-mismatch-test",
      createLeaseToken: () => "lease-key-mismatch-test",
      leaseDurationMs: 60_000,
      workerVersion: "mystic-capture-worker-test-1",
      policyVersion: "mystic-capture-policy-test-1",
      now: () => new Date("2026-12-03T03:01:00.000Z"),
    };
    try {
      const worker = new LotteryEvidenceCaptureWorker({
        ...common,
        checkpointArchive: {
          outbox: audit,
          publisher,
          reader: {
            list: async () => [],
            get: async () => null,
          },
          trustedKeys,
          privateKey: archiveKeys.privateKey,
          keyId: "worker-key-mismatch",
          keyVersion: 1,
        },
      });

      await expect(
        worker.capture(request, "capture-key-mismatch"),
      ).rejects.toThrow(
        "Prepared checkpoint archive entry failed pre-publish verification",
      );

      expect(publisher.append).not.toHaveBeenCalled();
      const [batch] = await audit.listPendingCheckpointBatches();
      expect(batch.state).toBe("prepared");
      expect(batch.archiveEntryJson).toBeTypeOf("string");
    } finally {
      audit.close();
      host.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("recovers a prepared checkpoint archive entry byte-for-byte after publish succeeds but acknowledgement is interrupted", async () => {
    const directory = mkdtempSync(
      join(tmpdir(), "mystic-worker-archive-recovery-"),
    );
    const auditPath = join(directory, "audit.sqlite");
    const archivePath = join(directory, "archive.sqlite");
    const host = openLotteryEvidenceCaptureAttemptLedgerTestHost(directory);
    const { privateKey, publicKey } = generateKeyPairSync("ed25519");
    const trustedKeys = {
      resolve: async (keyId: string, keyVersion: number) =>
        keyId === "worker-test-key" && keyVersion === 1
          ? { publicKey, status: "trusted" as const }
          : null,
    };
    const audit = new SqliteLotteryEvidenceCaptureAuditSink(
      auditPath,
      host.dependency,
      {
        batchSize: 1,
        privateKey,
        now: () => new Date("2026-12-03T03:00:00.000Z"),
      },
    );
    const provider =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        archivePath,
        trustedKeys,
        host.dependency,
      );
    const ledger = new MemoryAttemptLedger();
    let clock = new Date("2026-12-03T03:00:00.000Z").getTime();
    const now = () => {
      clock += 1_000;
      return new Date(clock);
    };
    const common = {
      dependency: host.dependency,
      transport: { capture: async () => response() },
      store: {
        putIfAbsent: async (input: { key: string }) => ({
          storageKey: input.key,
        }),
      },
      audit,
      ledger,
      maxResponseBytes: 1024,
      timeoutMs: 5_000,
      leaseOwner: "worker-archive-test",
      createLeaseToken: () => "lease-archive-test",
      leaseDurationMs: 60_000,
      workerVersion: "mystic-capture-worker-test-1",
      policyVersion: "mystic-capture-policy-test-1",
      now,
    };
    const archiveConfig = {
      outbox: audit,
      publisher: {
        append: async (canonicalEntry: string) => {
          const result = await provider.append(canonicalEntry);
          throw new Error(
            "simulated process interruption after archive commit: " +
              result.archiveRecordId,
          );
        },
      },
      reader: provider,
      trustedKeys,
      privateKey,
      keyId: "worker-test-key",
      keyVersion: 1,
    };
    try {
      const firstWorker = new LotteryEvidenceCaptureWorker({
        ...common,
        checkpointArchive: archiveConfig,
      });
      await expect(
        firstWorker.capture(request, "capture-archive-recovery"),
      ).rejects.toThrow("simulated process interruption");
      const prepared = (await audit.listPendingCheckpointBatches())[0];
      expect(prepared.state).toBe("prepared");
      expect(prepared.archiveEntryJson).toBeTypeOf("string");
      const exactPreparedBytes = prepared.archiveEntryJson;

      // The archive commit succeeded before acknowledgement was interrupted.
      // A publisher that rejects duplicate appends must not be called on recovery.
      const duplicateRejectingPublisher = {
        append: vi.fn(async () => {
          throw new Error("duplicate archive append is forbidden");
        }),
      };
      const restartedWorker = new LotteryEvidenceCaptureWorker({
        ...common,
        checkpointArchive: {
          ...archiveConfig,
          publisher: duplicateRejectingPublisher,
        },
      });
      await restartedWorker.recoverPendingCheckpointArchives();
      expect(duplicateRejectingPublisher.append).not.toHaveBeenCalled();

      const recovered = (await audit.listPendingCheckpointBatches())[0];
      expect(recovered).toMatchObject({
        state: "archived_verified",
        archiveEntryJson: exactPreparedBytes,
        archiveRecordId: prepared.archiveRecordId,
      });
      const verification =
        await readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
          reader: provider,
          trustedKeys,
        });
      expect(verification.valid).toBe(true);
      expect(verification.loadedRecordIds).toEqual([prepared.archiveRecordId]);
      expect(await provider.list()).toHaveLength(1);

      const wrongPositionBytes = JSON.stringify({
        ...(JSON.parse(exactPreparedBytes) as Record<string, unknown>),
        archiveSequence: 2,
      });
      const acknowledgedReaderCases = [
        {
          name: "missing acknowledged archive record",
          reader: {
            list: async () => [],
            get: async () => null,
          },
        },
        {
          name: "altered acknowledged archive bytes",
          reader: {
            list: async () => [prepared.archiveRecordId!],
            get: async () => exactPreparedBytes + " ",
          },
        },
        {
          name: "acknowledged entry claims the wrong archive sequence position",
          reader: {
            list: async () => [prepared.archiveRecordId!],
            get: async () => wrongPositionBytes,
          },
        },
        {
          name: "duplicate archive identity in the ordered listing",
          reader: {
            list: async () => [
              prepared.archiveRecordId!,
              prepared.archiveRecordId!,
            ],
            get: async () => exactPreparedBytes,
          },
        },
      ] as const;
      for (const testCase of acknowledgedReaderCases) {
        const integrityCheckingWorker = new LotteryEvidenceCaptureWorker({
          ...common,
          checkpointArchive: {
            ...archiveConfig,
            publisher: duplicateRejectingPublisher,
            reader: testCase.reader,
          },
        });
        await expect(
          integrityCheckingWorker.recoverPendingCheckpointArchives(),
        ).rejects.toThrow(
          "Previously acknowledged checkpoint archive entry failed integrity verification",
        );
      }
      expect(duplicateRejectingPublisher.append).not.toHaveBeenCalled();
    } finally {
      provider.close();
      audit.close();
      host.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("serializes concurrent worker drainers across independent SQLite archive connections", async () => {
    const directory = mkdtempSync(
      join(tmpdir(), "mystic-worker-archive-concurrency-"),
    );
    const host = openLotteryEvidenceCaptureAttemptLedgerTestHost(directory);
    const auditPath = join(directory, "audit.sqlite");
    const archivePath = join(directory, "archive.sqlite");
    const { privateKey, publicKey } = generateKeyPairSync("ed25519");
    const trustedKeys = {
      resolve: async (keyId: string, keyVersion: number) =>
        keyId === "worker-concurrency-key" && keyVersion === 1
          ? { publicKey, status: "trusted" as const }
          : null,
    };
    const audit = new SqliteLotteryEvidenceCaptureAuditSink(
      auditPath,
      host.dependency,
      {
        batchSize: 1,
        privateKey,
        now: () => new Date("2026-12-03T03:00:00.000Z"),
      },
    );
    const providerA =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        archivePath,
        trustedKeys,
        host.dependency,
      );
    const providerB =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        archivePath,
        trustedKeys,
        host.dependency,
      );
    const ledger = new MemoryAttemptLedger();
    let clock = new Date("2026-12-03T03:00:00.000Z").getTime();
    const now = () => {
      clock += 1_000;
      return new Date(clock);
    };
    const common = {
      dependency: host.dependency,
      transport: { capture: async () => response() },
      store: {
        putIfAbsent: async (input: { key: string }) => ({
          storageKey: input.key,
        }),
      },
      audit,
      ledger,
      maxResponseBytes: 1024,
      timeoutMs: 5_000,
      leaseOwner: "worker-archive-concurrency-test",
      createLeaseToken: () => "lease-archive-concurrency-test",
      leaseDurationMs: 60_000,
      workerVersion: "mystic-capture-worker-test-1",
      policyVersion: "mystic-capture-policy-test-1",
      now,
    };
    try {
      // First create a durable pending batch without configuring archive recovery.
      const captureWorker = new LotteryEvidenceCaptureWorker(common);
      await captureWorker.capture(request, "capture-archive-concurrency");
      expect((await audit.listPendingCheckpointBatches())[0].state).toBe(
        "pending",
      );

      const createArchiveConfig = (
        provider: SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider,
      ) => ({
        outbox: audit,
        publisher: provider,
        reader: provider,
        trustedKeys,
        privateKey,
        keyId: "worker-concurrency-key",
        keyVersion: 1,
      });
      const workerA = new LotteryEvidenceCaptureWorker({
        ...common,
        checkpointArchive: createArchiveConfig(providerA),
      });
      const workerB = new LotteryEvidenceCaptureWorker({
        ...common,
        checkpointArchive: createArchiveConfig(providerB),
      });

      await Promise.all([
        workerA.recoverPendingCheckpointArchives(),
        workerB.recoverPendingCheckpointArchives(),
      ]);

      const [batch] = await audit.listPendingCheckpointBatches();
      expect(batch.state).toBe("archived_verified");
      expect(batch.archiveEntryJson).toBeTypeOf("string");
      expect(await providerA.list()).toHaveLength(1);
      expect(await providerB.list()).toEqual(await providerA.list());
      const verification =
        await readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
          reader: providerA,
          trustedKeys,
        });
      expect(verification.valid).toBe(true);
      expect(verification.loadedRecordIds).toEqual([batch.archiveRecordId]);
    } finally {
      providerB.close();
      providerA.close();
      audit.close();
      host.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("drains multiple pending checkpoint batches in sequence with concurrent workers", async () => {
    const directory = mkdtempSync(join(tmpdir(), "mystic-worker-multi-batch-"));
    const host = openLotteryEvidenceCaptureAttemptLedgerTestHost(directory);
    const auditPath = join(directory, "audit.sqlite");
    const archivePath = join(directory, "archive.sqlite");
    const { privateKey, publicKey } = generateKeyPairSync("ed25519");
    const trustedKeys = {
      resolve: async (keyId: string, keyVersion: number) =>
        keyId === "worker-multi-batch-key" && keyVersion === 1
          ? { publicKey, status: "trusted" as const }
          : null,
    };
    const audit = new SqliteLotteryEvidenceCaptureAuditSink(
      auditPath,
      host.dependency,
      {
        batchSize: 1,
        privateKey,
        now: () => new Date("2026-12-03T03:00:00.000Z"),
      },
    );
    const providerA =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        archivePath,
        trustedKeys,
        host.dependency,
      );
    const providerB =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        archivePath,
        trustedKeys,
        host.dependency,
      );
    const ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(
      join(directory, "attempts.sqlite"),
      host.dependency,
    );
    let clock = new Date("2026-12-03T03:00:00.000Z").getTime();
    const now = () => {
      clock += 1_000;
      return new Date(clock);
    };
    const common = {
      dependency: host.dependency,
      transport: { capture: async () => response() },
      store: {
        putIfAbsent: async (input: { key: string }) => ({
          storageKey: input.key,
        }),
      },
      audit,
      ledger,
      maxResponseBytes: 1024,
      timeoutMs: 5_000,
      leaseOwner: "worker-multi-batch-test",
      createLeaseToken: () => "lease-multi-batch-test",
      leaseDurationMs: 60_000,
      workerVersion: "mystic-capture-worker-test-1",
      policyVersion: "mystic-capture-policy-test-1",
      now,
    };
    try {
      // Create two independent audit checkpoints before starting either archive drainer.
      const captureWorker = new LotteryEvidenceCaptureWorker(common);
      await captureWorker.capture(request, "capture-multi-batch-1");
      await captureWorker.capture(request, "capture-multi-batch-2");
      const pending = await audit.listPendingCheckpointBatches();
      expect(pending.map((batch) => batch.checkpointSequence)).toEqual([1, 2]);
      expect(pending.map((batch) => batch.state)).toEqual([
        "pending",
        "pending",
      ]);

      const createArchiveConfig = (
        provider: SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider,
      ) => ({
        outbox: audit,
        publisher: provider,
        reader: provider,
        trustedKeys,
        privateKey,
        keyId: "worker-multi-batch-key",
        keyVersion: 1,
      });
      const workerA = new LotteryEvidenceCaptureWorker({
        ...common,
        checkpointArchive: createArchiveConfig(providerA),
      });
      const workerB = new LotteryEvidenceCaptureWorker({
        ...common,
        checkpointArchive: createArchiveConfig(providerB),
      });

      await Promise.all([
        workerA.recoverPendingCheckpointArchives(),
        workerB.recoverPendingCheckpointArchives(),
      ]);

      const batches = await audit.listPendingCheckpointBatches();
      expect(batches.map((batch) => batch.state)).toEqual([
        "archived_verified",
        "archived_verified",
      ]);
      expect(batches.map((batch) => batch.checkpointSequence)).toEqual([1, 2]);
      expect(
        batches.every((batch) => typeof batch.archiveEntryJson === "string"),
      ).toBe(true);
      const archiveIds = await providerA.list();
      expect(archiveIds).toHaveLength(2);
      expect(await providerB.list()).toEqual(archiveIds);
      const verification =
        await readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
          reader: providerA,
          trustedKeys,
        });
      expect(verification.valid).toBe(true);
      expect(verification.loadedRecordIds).toEqual(
        batches.map((batch) => batch.archiveRecordId),
      );
    } finally {
      providerB.close();
      providerA.close();
      audit.close();
      ledger.close();
      host.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("holds one checkpoint recovery lease through prepare, publish, read-back and outbox acknowledgement while freeze drains", async () => {
    const directory = mkdtempSync(
      join(tmpdir(), "mystic-worker-checkpoint-freeze-drain-"),
    );
    const host = openLotteryEvidenceCaptureAttemptLedgerTestHost(directory);
    const { privateKey, publicKey } = generateKeyPairSync("ed25519");
    const trustedKeys = {
      resolve: async (keyId: string, keyVersion: number) =>
        keyId === "checkpoint-freeze-key" && keyVersion === 1
          ? { publicKey, status: "trusted" as const }
          : null,
    };
    const audit = new SqliteLotteryEvidenceCaptureAuditSink(
      join(directory, "audit.sqlite"),
      host.dependency,
      {
        batchSize: 1,
        privateKey,
        now: () => new Date("2026-12-03T03:00:00.000Z"),
      },
    );
    const provider =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        join(directory, "archive.sqlite"),
        trustedKeys,
        host.dependency,
      );
    const common = {
      dependency: host.dependency,
      transport: { capture: async () => response() },
      store: {
        putIfAbsent: async (input: { key: string }) => ({
          storageKey: input.key,
        }),
      },
      audit,
      ledger: new MemoryAttemptLedger(),
      maxResponseBytes: 1024,
      timeoutMs: 5_000,
      leaseOwner: "worker-checkpoint-freeze-test",
      createLeaseToken: () => "lease-checkpoint-freeze-test",
      leaseDurationMs: 60_000,
      workerVersion: "mystic-capture-worker-test-1",
      policyVersion: "mystic-capture-policy-test-1",
      now: () => new Date("2026-12-03T03:01:00.000Z"),
    };
    let releasePublisher: (() => void) | undefined;
    let publisherEntered: (() => void) | undefined;
    const publisherGate = new Promise<void>((resolve) => {
      releasePublisher = resolve;
    });
    const publisherStarted = new Promise<void>((resolve) => {
      publisherEntered = resolve;
    });
    const observed: Array<{
      stage: string;
      leaseId: string;
      operationKind: string;
      participantIds: readonly string[];
    }> = [];
    const coordinator = host.dependency.coordinator;
    const observe = (stage: string) => {
      const [lease] = coordinator.listActiveLeases();
      expect(lease).toBeDefined();
      expect(coordinator.listActiveLeases()).toHaveLength(1);
      observed.push({
        stage,
        leaseId: lease.leaseId,
        operationKind: lease.operationKind,
        participantIds: lease.participantIds,
      });
    };

    try {
      const captureWorker = new LotteryEvidenceCaptureWorker(common);
      await captureWorker.capture(request, "capture-checkpoint-freeze-drain");
      const [pending] = await audit.listPendingCheckpointBatches();
      expect(pending.state).toBe("pending");

      const outbox = {
        listPendingCheckpointBatches: async () => {
          observe("outbox.list");
          return audit.listPendingCheckpointBatches();
        },
        prepareCheckpointBatch: async (
          input: Parameters<typeof audit.prepareCheckpointBatch>[0],
        ) => {
          observe("outbox.prepare");
          return audit.prepareCheckpointBatch(input);
        },
        markCheckpointBatchArchivedVerified: async (
          input: Parameters<
            typeof audit.markCheckpointBatchArchivedVerified
          >[0],
        ) => {
          observe("outbox.acknowledge");
          return audit.markCheckpointBatchArchivedVerified(input);
        },
      };
      const reader = {
        list: async () => {
          observe("archive.read-list");
          return provider.list();
        },
        get: async (archiveRecordId: string) => {
          observe("archive.read-entry");
          return provider.get(archiveRecordId);
        },
      };
      const worker = new LotteryEvidenceCaptureWorker({
        ...common,
        checkpointArchive: {
          outbox,
          publisher: {
            append: async (canonicalEntry: string) => {
              observe("archive.publish");
              publisherEntered?.();
              await publisherGate;
              return provider.append(canonicalEntry);
            },
          },
          reader,
          trustedKeys,
          privateKey,
          keyId: "checkpoint-freeze-key",
          keyVersion: 1,
        },
      });

      const drain = worker.recoverPendingCheckpointArchives();
      await publisherStarted;
      const freeze = coordinator.beginFreeze();
      let freezeSettled = false;
      const freezeDrain = coordinator
        .waitForDrain(freeze, 3_000)
        .then((result) => {
          freezeSettled = true;
          return result;
        });
      await new Promise((resolve) => setTimeout(resolve, 40));
      expect(freezeSettled).toBe(false);
      expect(coordinator.getStatus()).toMatchObject({
        mode: "FREEZING",
        activeLeaseCount: 1,
      });

      releasePublisher?.();
      await drain;
      await freezeDrain;

      expect(coordinator.getStatus()).toMatchObject({
        mode: "FROZEN",
        activeLeaseCount: 0,
      });
      expect(observed.map((entry) => entry.stage)).toEqual(
        expect.arrayContaining([
          "outbox.list",
          "outbox.prepare",
          "archive.read-list",
          "archive.publish",
          "archive.read-entry",
          "outbox.acknowledge",
        ]),
      );
      expect(new Set(observed.map((entry) => entry.leaseId)).size).toBe(1);
      expect(
        observed.every(
          (entry) => entry.operationKind === "checkpoint.recovery",
        ),
      ).toBe(true);
      expect(
        observed.every(
          (entry) =>
            entry.participantIds.includes("audit.outbox.prepare") &&
            entry.participantIds.includes("archive.append") &&
            entry.participantIds.includes("audit.outbox.acknowledge"),
        ),
      ).toBe(true);
      expect((await audit.listPendingCheckpointBatches())[0].state).toBe(
        "archived_verified",
      );
    } finally {
      releasePublisher?.();
      provider.close();
      audit.close();
      host.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("does not append a successful audit event when immutable storage fails", async () => {
    const append = vi.fn(async () => undefined);
    const store: LotteryEvidenceCaptureImmutableStore = {
      putIfAbsent: vi.fn(async () => {
        throw new Error("storage unavailable");
      }),
    };
    const harness = createHarness({ store, audit: { append } });
    await expect(
      harness.worker.capture(request, "capture-001"),
    ).rejects.toThrow("storage unavailable");
    expect(append).not.toHaveBeenCalled();
  });

  it("keeps a checkpoint prepared when publish fails before the archive write, then retries the exact bytes", async () => {
    const directory = mkdtempSync(
      join(tmpdir(), "mystic-worker-publish-failure-"),
    );
    const host = openLotteryEvidenceCaptureAttemptLedgerTestHost(directory);
    const keys = generateKeyPairSync("ed25519");
    const audit = new SqliteLotteryEvidenceCaptureAuditSink(
      join(directory, "audit.sqlite"),
      host.dependency,
      {
        batchSize: 1,
        privateKey: keys.privateKey,
        now: () => new Date("2026-12-03T03:00:00.000Z"),
      },
    );
    const trustedKeys = {
      resolve: async (keyId: string, keyVersion: number) =>
        keyId === "publish-failure-key" && keyVersion === 1
          ? { publicKey: keys.publicKey, status: "trusted" as const }
          : null,
    };
    const provider =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        join(directory, "archive.sqlite"),
        trustedKeys,
        host.dependency,
      );
    const ledger = new MemoryAttemptLedger();
    const common = {
      dependency: host.dependency,
      transport: { capture: async () => response() },
      store: {
        putIfAbsent: async (input: { key: string }) => ({
          storageKey: input.key,
        }),
      },
      audit,
      ledger,
      maxResponseBytes: 1024,
      timeoutMs: 5_000,
      leaseOwner: "worker-publish-failure-test",
      createLeaseToken: () => "lease-publish-failure-test",
      leaseDurationMs: 60_000,
      workerVersion: "mystic-capture-worker-test-1",
      policyVersion: "mystic-capture-policy-test-1",
      now: () => new Date("2026-12-03T03:01:00.000Z"),
    };
    const archiveBase = {
      outbox: audit,
      reader: provider,
      trustedKeys,
      privateKey: keys.privateKey,
      keyId: "publish-failure-key",
      keyVersion: 1,
    };
    try {
      const failingWorker = new LotteryEvidenceCaptureWorker({
        ...common,
        checkpointArchive: {
          ...archiveBase,
          publisher: {
            append: async () => {
              throw new Error("simulated provider unavailable before write");
            },
          },
        },
      });
      await expect(
        failingWorker.capture(request, "capture-publish-failure"),
      ).rejects.toThrow("simulated provider unavailable before write");
      const [prepared] = await audit.listPendingCheckpointBatches();
      expect(prepared.state).toBe("prepared");
      expect(prepared.archiveEntryJson).toBeTypeOf("string");
      expect(await provider.list()).toEqual([]);

      const recoveryWorker = new LotteryEvidenceCaptureWorker({
        ...common,
        checkpointArchive: { ...archiveBase, publisher: provider },
      });
      await recoveryWorker.recoverPendingCheckpointArchives();
      const [recovered] = await audit.listPendingCheckpointBatches();
      expect(recovered.state).toBe("archived_verified");
      expect(recovered.archiveEntryJson).toBe(prepared.archiveEntryJson);
      expect(await provider.list()).toEqual([prepared.archiveRecordId]);
    } finally {
      provider.close();
      audit.close();
      host.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("does not acknowledge a checkpoint when archive read-back returns altered bytes", async () => {
    const directory = mkdtempSync(
      join(tmpdir(), "mystic-worker-readback-tamper-"),
    );
    const host = openLotteryEvidenceCaptureAttemptLedgerTestHost(directory);
    const keys = generateKeyPairSync("ed25519");
    const trustedKeys = {
      resolve: async (keyId: string, keyVersion: number) =>
        keyId === "readback-tamper-key" && keyVersion === 1
          ? { publicKey: keys.publicKey, status: "trusted" as const }
          : null,
    };
    const audit = new SqliteLotteryEvidenceCaptureAuditSink(
      join(directory, "audit.sqlite"),
      host.dependency,
      {
        batchSize: 1,
        privateKey: keys.privateKey,
        now: () => new Date("2026-12-03T03:00:00.000Z"),
      },
    );
    const provider =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        join(directory, "archive.sqlite"),
        trustedKeys,
        host.dependency,
      );
    const ledger = new MemoryAttemptLedger();
    const common = {
      dependency: host.dependency,
      transport: { capture: async () => response() },
      store: {
        putIfAbsent: async (input: { key: string }) => ({
          storageKey: input.key,
        }),
      },
      audit,
      ledger,
      maxResponseBytes: 1024,
      timeoutMs: 5_000,
      leaseOwner: "worker-readback-tamper-test",
      createLeaseToken: () => "lease-readback-tamper-test",
      leaseDurationMs: 60_000,
      workerVersion: "mystic-capture-worker-test-1",
      policyVersion: "mystic-capture-policy-test-1",
      now: () => new Date("2026-12-03T03:01:00.000Z"),
    };
    const archiveBase = {
      outbox: audit,
      publisher: provider,
      trustedKeys,
      privateKey: keys.privateKey,
      keyId: "readback-tamper-key",
      keyVersion: 1,
    };
    try {
      const tamperedReader = {
        list: () => provider.list(),
        get: async () => "{}",
      };
      const failingWorker = new LotteryEvidenceCaptureWorker({
        ...common,
        checkpointArchive: { ...archiveBase, reader: tamperedReader },
      });
      await expect(
        failingWorker.capture(request, "capture-readback-tamper"),
      ).rejects.toThrow();
      const [prepared] = await audit.listPendingCheckpointBatches();
      expect(prepared.state).toBe("prepared");
      expect(await provider.list()).toEqual([prepared.archiveRecordId]);

      const recoveryWorker = new LotteryEvidenceCaptureWorker({
        ...common,
        checkpointArchive: { ...archiveBase, reader: provider },
      });
      await recoveryWorker.recoverPendingCheckpointArchives();
      const [recovered] = await audit.listPendingCheckpointBatches();
      expect(recovered.state).toBe("archived_verified");
      expect(recovered.archiveEntryJson).toBe(prepared.archiveEntryJson);
    } finally {
      provider.close();
      audit.close();
      host.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
