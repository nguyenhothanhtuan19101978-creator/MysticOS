import { createHash } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LotterySourceEvidenceRecord } from "../../src/features/mystic-number-lab/contracts/LotterySourceEvidenceContracts.js";
import type { LotterySourceRegistryEntry } from "../../src/features/mystic-number-lab/contracts/LotterySourceRegistryContracts.js";
import type { XosombCaptureAuthorization } from "../../src/features/mystic-number-lab/contracts/XosombCaptureAuthorizationContracts.js";
import type { XosombAuthorizedCaptureManifest } from "../../src/features/mystic-number-lab/contracts/XosombAuthorizedCaptureContracts.js";
import type {
  XosombCaptureExecutionInput,
  XosombCaptureExecutionResult,
} from "../../src/features/mystic-number-lab/contracts/XosombCaptureExecutionContracts.js";
import { createXosombAuthorizedCaptureRequest } from "../../src/features/mystic-number-lab/ingestion/xosomb/createXosombAuthorizedCaptureRequest.js";
import { SqliteLotteryEvidenceCaptureAttemptLedger } from "./SqliteLotteryEvidenceCaptureAttemptLedger.js";
import type { LotteryEvidenceCaptureAuditSink } from "./LotteryEvidenceCaptureWorker.js";
import { XosombCaptureExecutionWorker } from "./XosombCaptureExecutionWorker.js";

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
  reviewEvidence: [{ sourceId: evidence.sourceId, sourceRecordId: evidence.sourceRecordId, contentHash: evidence.contentHash }],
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
const bytes = new TextEncoder().encode("<html>synthetic XOSOMB evidence</html>");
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
  if (!result.valid) throw new Error("Invalid synthetic request: " + result.issues.map(issue => issue.code).join(", "));
  return {
    request: result.value,
    authorization,
    sourceRegistryEntries: [registry],
    sourceEvidenceRecords: [evidence],
    asOfDate,
  };
}

function makeManifest(input: Omit<XosombCaptureExecutionInput, "captureId">): XosombAuthorizedCaptureManifest {
  const request = input.request as Record<string, unknown>;
  const binding = request.authorizationBinding as XosombAuthorizedCaptureManifest["authorizationBinding"];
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

function createHarness(options: {
  readonly auditAppend?: LotteryEvidenceCaptureAuditSink["append"];
  readonly adapterExecute?: (input: XosombCaptureExecutionInput) => Promise<XosombCaptureExecutionResult>;
} = {}) {
  const directory = mkdtempSync(join(tmpdir(), "xosomb-worker-"));
  tempDirectories.push(directory);
  const ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(join(directory, "attempts.sqlite"));
  const input = makeInput();
  const manifest = makeManifest(input);
  const adapterExecute = vi.fn(async (executionInput: XosombCaptureExecutionInput) => {
    if (options.adapterExecute) return options.adapterExecute(executionInput);
    return { manifest, storageKey };
  });
  const append = options.auditAppend ?? vi.fn(async () => undefined);
  const audit: LotteryEvidenceCaptureAuditSink = { append };
  let clock = Date.parse("2026-12-03T02:00:00.000Z");
  let token = 0;
  const worker = new XosombCaptureExecutionWorker({
    adapter: { execute: adapterExecute },
    ledger,
    audit,
    leaseOwner: "xosomb-worker-test",
    createLeaseToken: () => "lease-token-" + (++token),
    leaseDurationMs: 60_000,
    now: () => new Date(clock),
  });
  return {
    worker,
    ledger,
    input,
    manifest,
    adapterExecute,
    append,
    advanceClock: (milliseconds: number) => { clock += milliseconds; },
    close: () => ledger.close(),
  };
}

afterEach(() => {
  for (const directory of tempDirectories.splice(0)) rmSync(directory, { recursive: true, force: true });
});

describe("XosombCaptureExecutionWorker", () => {
  it("captures, persists the attempt, appends an audit event, and marks it audited", async () => {
    const harness = createHarness();
    try {
      const result = await harness.worker.execute(harness.input, captureAttemptId);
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

  it("returns an audited retry without recapturing, restorage, or duplicate audit", async () => {
    const harness = createHarness();
    try {
      await harness.worker.execute(harness.input, captureAttemptId);
      const retry = await harness.worker.execute({
        ...harness.input,
        authorization: { ...authorization, status: "expired" },
      }, captureAttemptId);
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
      await expect(harness.worker.execute(harness.input, captureAttemptId))
        .rejects.toThrow("synthetic audit sink interruption");
      const stored = await harness.ledger.get(captureAttemptId);
      expect(stored?.status).toBe("stored");
      expect(stored?.manifest).toBeDefined();

      failAudit = false;
      harness.advanceClock(120_000);
      const recovered = await harness.worker.execute({
        ...harness.input,
        authorization: { ...authorization, status: "expired" },
        asOfDate: "2027-01-01",
      }, captureAttemptId);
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
        request: { ...(harness.input.request as Record<string, unknown>), requestId: "different-request-id" },
      };
      await expect(harness.worker.execute(changed, captureAttemptId))
        .rejects.toThrow("already bound to a different authorized request");
      expect(harness.adapterExecute).toHaveBeenCalledOnce();
      expect(harness.append).toHaveBeenCalledOnce();
    } finally {
      harness.close();
    }
  });

  it("rejects reuse of a stored attempt ID with a different request before audit recovery", async () => {
    const append = vi.fn(async () => { throw new Error("audit unavailable"); });
    const harness = createHarness({ auditAppend: append });
    try {
      await expect(harness.worker.execute(harness.input, captureAttemptId)).rejects.toThrow("audit unavailable");
      harness.advanceClock(120_000);
      const changed = {
        ...harness.input,
        request: { ...(harness.input.request as Record<string, unknown>), drawDate: "2026-12-01" },
      };
      await expect(harness.worker.execute(changed, captureAttemptId))
        .rejects.toThrow("already bound to a different authorized request");
      expect(harness.adapterExecute).toHaveBeenCalledOnce();
      expect(append).toHaveBeenCalledOnce();
    } finally {
      harness.close();
    }
  });

  it("does not audit or mark stored when the attempt lease is fenced before the durable transition", async () => {
    const harness = createHarness();
    const originalRenew = harness.ledger.renewLease.bind(harness.ledger);
    vi.spyOn(harness.ledger, "renewLease").mockImplementation(async input => {
      const current = await harness.ledger.get(input.captureAttemptId);
      return { disposition: "conflict" as const, record: current! };
    });
    try {
      await expect(harness.worker.execute(harness.input, captureAttemptId))
        .rejects.toThrow("lease was lost");
      expect(await harness.ledger.get(captureAttemptId)).toMatchObject({ status: "reserved" });
      expect(harness.adapterExecute).toHaveBeenCalledOnce();
      expect(harness.append).not.toHaveBeenCalled();
    } finally {
      vi.mocked(harness.ledger.renewLease).mockRestore();
      void originalRenew;
      harness.close();
    }
  });
});
