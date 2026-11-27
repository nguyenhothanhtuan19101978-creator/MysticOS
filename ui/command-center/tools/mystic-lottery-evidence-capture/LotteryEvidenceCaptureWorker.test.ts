import { createHash } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import type { LotteryEvidenceCaptureRequest } from "../../src/features/mystic-number-lab/contracts/LotteryEvidenceCaptureContracts.js";
import {
  LotteryEvidenceCaptureWorker,
  type LotteryEvidenceCaptureAuditSink,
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

function response(overrides: Partial<LotteryEvidenceCaptureHttpResponse> = {}): LotteryEvidenceCaptureHttpResponse {
  return {
    status: 200,
    finalUrl: request.sourceUrl,
    redirectChain: [],
    headers: { "content-type": "application/pdf; charset=binary", etag: '"synthetic-v1"' },
    body: bytes,
    ...overrides,
  };
}

function createHarness(overrides: {
  transportResponse?: LotteryEvidenceCaptureHttpResponse;
  maxResponseBytes?: number;
  store?: LotteryEvidenceCaptureImmutableStore;
  audit?: LotteryEvidenceCaptureAuditSink;
} = {}) {
  const capture = vi.fn(async () => overrides.transportResponse ?? response());
  const putIfAbsent = vi.fn(async () => ({ storageKey: "local-test-store/" + "synthetic-object" }));
  const append = vi.fn(async () => undefined);
  const transport: LotteryEvidenceCaptureTransport = { capture };
  const store: LotteryEvidenceCaptureImmutableStore = overrides.store ?? { putIfAbsent };
  const audit: LotteryEvidenceCaptureAuditSink = overrides.audit ?? { append };
  const worker = new LotteryEvidenceCaptureWorker({
    transport,
    store,
    audit,
    maxResponseBytes: overrides.maxResponseBytes ?? 1024,
    timeoutMs: 5_000,
    workerVersion: "mystic-capture-worker-test-1",
    policyVersion: "mystic-capture-policy-test-1",
    createCaptureId: () => "capture-001",
    now: () => new Date("2026-11-26T03:00:00.000Z"),
  });
  return { worker, capture, putIfAbsent, append };
}

describe("LotteryEvidenceCaptureWorker", () => {
  it("hashes and stores the exact response bytes and emits a pending-review manifest", async () => {
    const harness = createHarness();
    const result = await harness.worker.capture(request);
    const digest = createHash("sha256").update(bytes).digest("hex");

    expect(result.manifest.contentHash).toBe("sha256:" + digest);
    expect(result.manifest.contentLengthBytes).toBe(bytes.byteLength);
    expect(result.manifest.sourceRecordId).toBe("sha256-" + digest);
    expect(result.manifest.reviewStatus).toBe("pending_review");
    expect(harness.putIfAbsent).toHaveBeenCalledWith(expect.objectContaining({
      key: "sha256/" + digest.slice(0, 2) + "/" + digest,
      contentHash: "sha256:" + digest,
      bytes: expect.any(Uint8Array),
    }));
    expect(harness.append).toHaveBeenCalledOnce();
    expect(harness.append).toHaveBeenCalledWith(expect.objectContaining({
      idempotencyKey: "capture-001",
      captureId: "capture-001",
    }));
    expect(harness.capture).toHaveBeenCalledWith(request, {
      maxResponseBytes: 1024,
      maxRedirects: 5,
      timeoutMs: 5_000,
    });
  });

  it("rejects invalid requests before calling the transport", async () => {
    const harness = createHarness();
    await expect(harness.worker.capture({ ...request, sourceUrl: "http://127.0.0.1/" }))
      .rejects.toThrow("Invalid evidence capture request");
    expect(harness.capture).not.toHaveBeenCalled();
  });

  it("rejects private literal request destinations before invoking the transport", async () => {
    const harness = createHarness();
    await expect(harness.worker.capture({ ...request, sourceUrl: "https://127.0.0.1/private" }))
      .rejects.toThrow("Evidence request destination rejected");
    expect(harness.capture).not.toHaveBeenCalled();
  });

  it("rejects responses that exceed the byte limit before storage", async () => {
    const harness = createHarness({ maxResponseBytes: 4 });
    await expect(harness.worker.capture(request)).rejects.toThrow("exceeded the configured byte limit");
    expect(harness.putIfAbsent).not.toHaveBeenCalled();
    expect(harness.append).not.toHaveBeenCalled();
  });

  it("rejects a media type not authorized by the request", async () => {
    const harness = createHarness({
      transportResponse: response({ headers: { "content-type": "text/html" } }),
    });
    await expect(harness.worker.capture(request)).rejects.toThrow("media type was not authorized");
    expect(harness.putIfAbsent).not.toHaveBeenCalled();
  });

  it("rejects non-HTTPS redirect destinations and inconsistent final URLs", async () => {
    const insecure = createHarness({
      transportResponse: response({
        finalUrl: "http://127.0.0.1/private",
        redirectChain: ["http://127.0.0.1/private"],
      }),
    });
    await expect(insecure.worker.capture(request)).rejects.toThrow("final URL rejected");

    const unsafePort = createHarness({
      transportResponse: response({
        finalUrl: "https://lottery.example.vn/rules.pdf",
        redirectChain: ["https://lottery.example.vn:8443/rules.pdf"],
      }),
    });
    await expect(unsafePort.worker.capture(request)).rejects.toThrow("redirect destination rejected");

    const mismatch = createHarness({
      transportResponse: response({
        finalUrl: "https://lottery.example.vn/other.pdf",
        redirectChain: [],
      }),
    });
    await expect(mismatch.worker.capture(request)).rejects.toThrow("does not match its redirect chain");
  });

  it("rejects an empty storage key before appending the audit event", async () => {
    const append = vi.fn(async () => undefined);
    const store: LotteryEvidenceCaptureImmutableStore = {
      putIfAbsent: vi.fn(async () => ({ storageKey: "   " })),
    };
    const harness = createHarness({ store, audit: { append } });

    await expect(harness.worker.capture(request))
      .rejects.toThrow("Immutable evidence store returned an invalid storage key");
    expect(append).not.toHaveBeenCalled();
  });

  it("does not append a successful audit event when immutable storage fails", async () => {
    const append = vi.fn(async () => undefined);
    const store: LotteryEvidenceCaptureImmutableStore = {
      putIfAbsent: vi.fn(async () => { throw new Error("storage unavailable"); }),
    };
    const harness = createHarness({ store, audit: { append } });
    await expect(harness.worker.capture(request)).rejects.toThrow("storage unavailable");
    expect(append).not.toHaveBeenCalled();
  });

  it("does not report success when the durable audit append fails", async () => {
    const audit: LotteryEvidenceCaptureAuditSink = {
      append: vi.fn(async () => { throw new Error("audit unavailable"); }),
    };
    const harness = createHarness({ audit });
    await expect(harness.worker.capture(request)).rejects.toThrow("audit unavailable");
  });
});
