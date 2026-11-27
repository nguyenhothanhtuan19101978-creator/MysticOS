import { DatabaseSync } from "node:sqlite";
import type { LotteryEvidenceCaptureAuditSink } from "./LotteryEvidenceCaptureWorker.js";

type LotteryEvidenceCaptureAuditEvent = Parameters<LotteryEvidenceCaptureAuditSink["append"]>[0];

interface AuditRow {
  idempotency_key: string;
  event_json: string;
}

function canonicalJson(value: unknown): string {
  if (value === null || typeof value === "string" || typeof value === "boolean") {
    return JSON.stringify(value);
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error("Audit event contains a non-finite number");
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) return "[" + value.map(canonicalJson).join(",") + "]";
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, entry]) => entry !== undefined)
      .sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0);
    return "{" + entries.map(([key, entry]) => JSON.stringify(key) + ":" + canonicalJson(entry)).join(",") + "}";
  }
  throw new Error("Audit event contains a non-JSON value");
}

/**
 * Durable, append-only, single-host audit sink.
 *
 * Uses SQLite WAL + FULL synchronous commits and a unique idempotency key.
 * UPDATE and DELETE are rejected by database triggers. All writers for this
 * sink must share the same persistent database file on one host.
 */
export class SqliteLotteryEvidenceCaptureAuditSink implements LotteryEvidenceCaptureAuditSink {
  private readonly database: DatabaseSync;
  private closed = false;

  constructor(databasePath: string) {
    if (!databasePath.trim() || databasePath === ":memory:") {
      throw new Error("Evidence capture audit sink requires a persistent SQLite path");
    }
    this.database = new DatabaseSync(databasePath);
    this.database.exec("PRAGMA journal_mode = WAL");
    this.database.exec("PRAGMA synchronous = FULL");
    this.database.exec("PRAGMA busy_timeout = 5000");
    this.database.exec(`
      CREATE TABLE IF NOT EXISTS lottery_evidence_capture_audit_events (
        idempotency_key TEXT PRIMARY KEY NOT NULL,
        event_type TEXT NOT NULL CHECK (event_type = 'lottery.evidence_capture.stored'),
        event_json TEXT NOT NULL,
        appended_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
      )
    `);
    this.database.exec(`
      CREATE TRIGGER IF NOT EXISTS lottery_evidence_capture_audit_no_update
      BEFORE UPDATE ON lottery_evidence_capture_audit_events
      BEGIN SELECT RAISE(ABORT, 'evidence audit events are append-only'); END
    `);
    this.database.exec(`
      CREATE TRIGGER IF NOT EXISTS lottery_evidence_capture_audit_no_delete
      BEFORE DELETE ON lottery_evidence_capture_audit_events
      BEGIN SELECT RAISE(ABORT, 'evidence audit events are append-only'); END
    `);
  }

  private ensureOpen(): void {
    if (this.closed) throw new Error("Evidence capture audit sink is closed");
  }

  async append(event: LotteryEvidenceCaptureAuditEvent): Promise<void> {
    this.ensureOpen();
    if (!event.idempotencyKey.trim()) throw new Error("Audit idempotency key is required");
    if (event.eventType !== "lottery.evidence_capture.stored") {
      throw new Error("Unsupported evidence audit event type");
    }
    const digest = /^sha256:([a-f0-9]{64})$/.exec(event.contentHash)?.[1];
    if (!digest ||
        event.idempotencyKey !== event.captureId ||
        event.manifest.captureId !== event.captureId ||
        event.manifest.requestId !== event.requestId ||
        event.manifest.sourceRecordId !== event.sourceRecordId ||
        event.manifest.contentHash !== event.contentHash ||
        event.sourceRecordId !== "sha256-" + digest ||
        event.storageKey !== "sha256/" + digest.slice(0, 2) + "/" + digest ||
        !Number.isFinite(Date.parse(event.occurredAt))) {
      throw new Error("Evidence audit event identity or content address is inconsistent");
    }
    const serialized = canonicalJson(event);
    this.database.exec("BEGIN IMMEDIATE");
    try {
      const existing = this.database.prepare(
        "SELECT idempotency_key, event_json FROM lottery_evidence_capture_audit_events WHERE idempotency_key = ?",
      ).get(event.idempotencyKey) as unknown as AuditRow | undefined;
      if (existing) {
        if (existing.event_json !== serialized) {
          throw new Error("Audit idempotency key was reused with a different event");
        }
        this.database.exec("COMMIT");
        return;
      }
      this.database.prepare(
        "INSERT INTO lottery_evidence_capture_audit_events (idempotency_key, event_type, event_json) VALUES (?, ?, ?)",
      ).run(event.idempotencyKey, event.eventType, serialized);
      this.database.exec("COMMIT");
    } catch (error) {
      this.database.exec("ROLLBACK");
      throw error;
    }
  }

  async get(idempotencyKey: string): Promise<LotteryEvidenceCaptureAuditEvent | null> {
    this.ensureOpen();
    const row = this.database.prepare(
      "SELECT event_json FROM lottery_evidence_capture_audit_events WHERE idempotency_key = ?",
    ).get(idempotencyKey) as { event_json: string } | undefined;
    return row ? JSON.parse(row.event_json) as LotteryEvidenceCaptureAuditEvent : null;
  }

  close(): void {
    if (this.closed) return;
    this.database.close();
    this.closed = true;
  }
}
