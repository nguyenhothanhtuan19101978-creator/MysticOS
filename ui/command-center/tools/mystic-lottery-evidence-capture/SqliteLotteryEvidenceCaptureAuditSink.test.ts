import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { SqliteLotteryEvidenceCaptureAuditSink } from "./SqliteLotteryEvidenceCaptureAuditSink.js";

const directories: string[] = [];
function createSink() {
  const directory = mkdtempSync(join(tmpdir(), "mystic-evidence-audit-"));
  directories.push(directory);
  return { directory, sink: new SqliteLotteryEvidenceCaptureAuditSink(join(directory, "audit.sqlite")) };
}

const event = {
  idempotencyKey: "capture-audit-001",
  eventType: "lottery.evidence_capture.stored" as const,
  occurredAt: "2026-11-26T03:00:00.000Z",
  requestId: "request-audit-001",
  captureId: "capture-audit-001",
  sourceRecordId: "sha256-aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  contentHash: "sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  storageKey: "sha256/aa/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  manifest: {
    schemaVersion: 1 as const,
    captureId: "capture-audit-001",
    requestId: "request-audit-001",
    sourceId: "source-audit-001",
    sourceRecordId: "sha256-aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    publisherId: "publisher-audit-001",
    declaredAuthority: "official_issuer" as const,
    requestedUrl: "https://lottery.example.vn/rules.pdf",
    finalUrl: "https://lottery.example.vn/rules.pdf",
    redirectChain: [] as string[],
    capturedAt: "2026-11-26T03:00:00.000Z",
    httpStatus: 200,
    mediaType: "application/pdf",
    contentLengthBytes: 12,
    contentHash: "sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    captureWorkerVersion: "worker-test-1",
    capturePolicyVersion: "policy-test-1",
    reviewStatus: "pending_review" as const,
  },
};

afterEach(() => {
  for (const directory of directories.splice(0)) rmSync(directory, { recursive: true, force: true });
});

describe("SqliteLotteryEvidenceCaptureAuditSink", () => {
  it("durably appends an event and reads it back", async () => {
    const { sink } = createSink();
    try {
      await sink.append(event);
      expect(await sink.get(event.idempotencyKey)).toEqual(event);
    } finally {
      sink.close();
    }
  });

  it("treats the same idempotency key and event as an idempotent retry", async () => {
    const { sink } = createSink();
    try {
      await sink.append(event);
      await sink.append({ ...event, manifest: { ...event.manifest, sourceId: "source-audit-001" } });
      expect(await sink.get(event.idempotencyKey)).toEqual(event);
    } finally {
      sink.close();
    }
  });

  it("rejects reuse of an idempotency key for a different event", async () => {
    const { sink } = createSink();
    try {
      await sink.append(event);
      await expect(sink.append({
        ...event,
        requestId: "different-request",
        manifest: { ...event.manifest, requestId: "different-request" },
      })).rejects.toThrow("Audit idempotency key was reused with a different event");
    } finally {
      sink.close();
    }
  });

  it("rejects an event whose capture identity or content address is inconsistent", async () => {
    const { sink } = createSink();
    try {
      await expect(sink.append({ ...event, captureId: "different-capture" }))
        .rejects.toThrow("identity or content address is inconsistent");
      await expect(sink.append({ ...event, storageKey: "sha256/bb/" + "a".repeat(64) }))
        .rejects.toThrow("identity or content address is inconsistent");
    } finally {
      sink.close();
    }
  });

  it("survives sink close and reopen without losing the event", async () => {
    const { directory, sink } = createSink();
    const databasePath = join(directory, "audit.sqlite");
    await sink.append(event);
    sink.close();
    const reopened = new SqliteLotteryEvidenceCaptureAuditSink(databasePath);
    try {
      expect(await reopened.get(event.idempotencyKey)).toEqual(event);
    } finally {
      reopened.close();
    }
  });

  it("requires a persistent database path", () => {
    expect(() => new SqliteLotteryEvidenceCaptureAuditSink(":memory:"))
      .toThrow("requires a persistent SQLite path");
  });
});
