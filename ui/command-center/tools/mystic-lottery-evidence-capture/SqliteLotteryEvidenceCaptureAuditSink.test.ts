import { mkdtempSync, rmSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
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
      expect(await sink.verifyChain()).toMatchObject({ valid: true, verifiedEventCount: 1, headSequence: 1 });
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

  it("builds and verifies a chronological hash chain across appended events", async () => {
    const { sink } = createSink();
    try {
      await sink.append(event);
      const secondDigest = "b".repeat(64);
      const secondEvent = {
        ...event,
        idempotencyKey: "capture-audit-002",
        requestId: "request-audit-002",
        captureId: "capture-audit-002",
        sourceRecordId: "sha256-" + secondDigest,
        contentHash: "sha256:" + secondDigest,
        storageKey: "sha256/bb/" + secondDigest,
        occurredAt: "2026-11-26T03:01:00.000Z",
        manifest: {
          ...event.manifest,
          captureId: "capture-audit-002",
          requestId: "request-audit-002",
          sourceRecordId: "sha256-" + secondDigest,
          contentHash: "sha256:" + secondDigest,
          capturedAt: "2026-11-26T03:01:00.000Z",
        },
      };
      await sink.append(secondEvent);
      expect(await sink.verifyChain()).toMatchObject({
        valid: true,
        verifiedEventCount: 2,
        headSequence: 2,
        errors: [],
      });
    } finally {
      sink.close();
    }
  });

  it("detects audit payload tampering against the chain", async () => {
    const { directory, sink } = createSink();
    const databasePath = join(directory, "audit.sqlite");
    await sink.append(event);
    sink.close();

    const database = new DatabaseSync(databasePath);
    try {
      database.exec("DROP TRIGGER lottery_evidence_capture_audit_no_update");
      database.prepare("UPDATE lottery_evidence_capture_audit_events SET event_json = ? WHERE idempotency_key = ?")
        .run(JSON.stringify({ ...event, requestId: "tampered" }), event.idempotencyKey);
    } finally {
      database.close();
    }

    const reopened = new SqliteLotteryEvidenceCaptureAuditSink(databasePath);
    try {
      const verification = await reopened.verifyChain();
      expect(verification.valid).toBe(false);
      expect(verification.errors).toContain("event_hash_mismatch_at_1");
      expect(verification.errors).toContain("chain_hash_mismatch_at_1");
      const secondDigest = "b".repeat(64);
      await expect(reopened.append({
        ...event,
        idempotencyKey: "capture-audit-002",
        captureId: "capture-audit-002",
        requestId: "request-audit-002",
        sourceRecordId: "sha256-" + secondDigest,
        contentHash: "sha256:" + secondDigest,
        storageKey: "sha256/bb/" + secondDigest,
        manifest: {
          ...event.manifest,
          captureId: "capture-audit-002",
          requestId: "request-audit-002",
          sourceRecordId: "sha256-" + secondDigest,
          contentHash: "sha256:" + secondDigest,
        },
      })).rejects.toThrow("integrity check failed before append");
    } finally {
      reopened.close();
    }
  });

  it("detects invalid JSON in a persisted audit event", async () => {
    const { directory, sink } = createSink();
    const databasePath = join(directory, "audit.sqlite");
    await sink.append(event);
    sink.close();

    const database = new DatabaseSync(databasePath);
    try {
      database.exec("DROP TRIGGER lottery_evidence_capture_audit_no_update");
      database.prepare("UPDATE lottery_evidence_capture_audit_events SET event_json = ? WHERE idempotency_key = ?")
        .run("{invalid-json", event.idempotencyKey);
    } finally {
      database.close();
    }

    const reopened = new SqliteLotteryEvidenceCaptureAuditSink(databasePath);
    try {
      const verification = await reopened.verifyChain();
      expect(verification.valid).toBe(false);
      expect(verification.errors).toContain("event_hash_mismatch_at_1");
      expect(verification.errors).toContain("invalid_event_json_at_1");
      expect(verification.errors).toContain("chain_hash_mismatch_at_1");
    } finally {
      reopened.close();
    }
  });

  it("detects event payload identity mismatches with persisted SQLite metadata", async () => {
    const { directory, sink } = createSink();
    const databasePath = join(directory, "audit.sqlite");
    await sink.append(event);
    sink.close();

    const database = new DatabaseSync(databasePath);
    try {
      database.exec("DROP TRIGGER lottery_evidence_capture_audit_no_update");
      database.exec("PRAGMA ignore_check_constraints = ON");
      database.prepare("UPDATE lottery_evidence_capture_audit_events SET event_type = ? WHERE idempotency_key = ?")
        .run("lottery.evidence_capture.tampered", event.idempotencyKey);
    } finally {
      database.close();
    }

    const reopened = new SqliteLotteryEvidenceCaptureAuditSink(databasePath);
    try {
      const verification = await reopened.verifyChain();
      expect(verification.valid).toBe(false);
      expect(verification.errors).toContain("event_identity_mismatch_at_1");
    } finally {
      reopened.close();
    }
  });

  it("detects missing chain entries and event-to-chain count mismatches", async () => {
    const { directory, sink } = createSink();
    const databasePath = join(directory, "audit.sqlite");
    await sink.append(event);
    sink.close();

    const database = new DatabaseSync(databasePath);
    try {
      database.exec("DROP TRIGGER lottery_evidence_capture_audit_chain_no_delete");
      database.prepare("DELETE FROM lottery_evidence_capture_audit_chain WHERE idempotency_key = ?")
        .run(event.idempotencyKey);
    } finally {
      database.close();
    }

    const reopened = new SqliteLotteryEvidenceCaptureAuditSink(databasePath);
    try {
      const verification = await reopened.verifyChain();
      expect(verification.valid).toBe(false);
      expect(verification.errors).toContain("audit_event_chain_count_mismatch");
    } finally {
      reopened.close();
    }
  });

  it("backfills a legacy audit database once and verifies the migrated chain", async () => {
    const { directory, sink } = createSink();
    const databasePath = join(directory, "audit.sqlite");
    await sink.append(event);
    sink.close();

    const legacyDatabase = new DatabaseSync(databasePath);
    try {
      legacyDatabase.exec("DROP TRIGGER lottery_evidence_capture_audit_chain_no_update");
      legacyDatabase.exec("DROP TRIGGER lottery_evidence_capture_audit_chain_no_delete");
      legacyDatabase.exec("DROP TABLE lottery_evidence_capture_audit_chain");
    } finally {
      legacyDatabase.close();
    }

    const migrated = new SqliteLotteryEvidenceCaptureAuditSink(databasePath);
    try {
      expect(await migrated.verifyChain()).toMatchObject({
        valid: true,
        verifiedEventCount: 1,
        headSequence: 1,
        errors: [],
      });
    } finally {
      migrated.close();
    }
  });

  it("requires a persistent database path", () => {
    expect(() => new SqliteLotteryEvidenceCaptureAuditSink(":memory:"))
      .toThrow("requires a persistent SQLite path");
  });
});
