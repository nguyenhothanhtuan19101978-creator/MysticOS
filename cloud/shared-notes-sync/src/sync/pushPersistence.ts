import { validatePushBatch, type PushBatch, type PushOperation } from "./operationContract";
import { encodeSyntheticNotePayload } from "./syntheticPayload";

export interface PushD1PreparedStatement {
  bind(...values: unknown[]): PushD1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
}

export interface PushD1Result<T = unknown> {
  success: boolean;
  meta?: { changes?: number; last_row_id?: number };
  results?: T[];
  error?: string;
}

export interface PushD1Database {
  prepare(query: string): PushD1PreparedStatement;
  batch<T = unknown>(statements: PushD1PreparedStatement[]): Promise<PushD1Result<T>[]>;
}

export interface PushPersistenceContext {
  workspaceId: string;
  deviceId: string;
  /** Server-generated UTC timestamp; never use the client operation timestamp as version ordering. */
  now: string;
  pilotMode: string;
}

export interface PushOperationOutcome {
  operationId: string;
  status: "accepted" | "duplicate" | "conflict" | "rejected";
  serverVersion?: number;
  changeCursor?: string;
  conflict?: Record<string, unknown>;
  error?: { code: string; message: string };
}

export class InvalidPushBatchError extends Error {
  constructor() {
    super("Push batch failed the server-side operation contract.");
    this.name = "InvalidPushBatchError";
  }
}

export class PushPilotModeDisabledError extends Error {
  constructor() {
    super("Push persistence is available only when PILOT_MODE is synthetic.");
    this.name = "PushPilotModeDisabledError";
  }
}

export class PushWorkspaceUnavailableError extends Error {
  constructor() {
    super("Workspace is not active in synthetic pilot mode or device is not approved.");
    this.name = "PushWorkspaceUnavailableError";
  }
}

export class IdempotencyKeyReuseError extends Error {
  constructor() {
    super("Operation ID was previously used with a different request.");
    this.name = "IdempotencyKeyReuseError";
  }
}

const PUSH_OPERATION_CANONICAL_PREFIX = "MYSTICOS-SHARED-NOTES-PUSH-OPERATION-CANONICAL-V1\n";

/**
 * RFC 8785 JSON Canonicalization Scheme for JSON values accepted by Push.
 * JavaScript's JSON.stringify supplies ECMAScript number/string primitive
 * serialization; object properties are ordered by UTF-16 code units as JCS
 * requires. Lone surrogates and non-JSON values are rejected.
 */
export function canonicalizeJsonForJcs(value: unknown): string {
  if (value === null) return "null";
  if (typeof value === "string") {
    if (/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/u.test(value)) {
      throw new TypeError("JCS strings must contain valid Unicode scalar values.");
    }
    return JSON.stringify(value);
  }
  if (typeof value === "boolean") return value ? "true" : "false";
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new TypeError("JCS numbers must be finite.");
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map(item => canonicalizeJsonForJcs(item)).join(",")}]`;
  }
  if (typeof value === "object" && value !== null) {
    const record = value as Record<string, unknown>;
    const keys = Object.keys(record).sort();
    return `{${keys.map(key => {
      const canonicalKey = canonicalizeJsonForJcs(key);
      return `${canonicalKey}:${canonicalizeJsonForJcs(record[key])}`;
    }).join(",")}}`;
  }
  throw new TypeError("Value is not representable in the Push JCS profile.");
}

/** Exact versioned bytes hashed for semantic Push idempotency. */
export function canonicalizePushOperationForIdempotency(operation: PushOperation): string {
  return PUSH_OPERATION_CANONICAL_PREFIX + canonicalizeJsonForJcs(operation);
}

async function sha256Hex(value: string): Promise<string> {
  const encoded = new TextEncoder().encode(value);
  const owned = new Uint8Array(encoded.byteLength);
  owned.set(encoded);
  const digest = await crypto.subtle.digest("SHA-256", owned.buffer);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

function candidateJson(operation: PushOperation): string {
  return JSON.stringify({ operation: operation.operation, payload: operation.payload });
}

function mutationStatement(
  db: PushD1Database,
  operation: PushOperation,
  context: PushPersistenceContext,
): PushD1PreparedStatement {
  const payload = operation.payload;
  if (operation.operation === "CREATE") {
    const note = payload.note as { id: string; title: string; content: string };
    return db.prepare(
      `INSERT OR IGNORE INTO notes (
        workspace_id, id, version, synthetic_payload_json, deleted_at,
        last_modified_by_device_id, last_operation_id, created_at, updated_at
      )
      SELECT ?, ?, 1, ?, NULL, ?, ?, ?, ?
      WHERE EXISTS (SELECT 1 FROM operations WHERE operation_id = ? AND status = 'processing')
        AND NOT EXISTS (SELECT 1 FROM notes WHERE workspace_id = ? AND id = ?)`,
    ).bind(
        operation.workspaceId, note.id, encodeSyntheticNotePayload(note),
        operation.deviceId, operation.operationId, context.now, context.now,
        operation.operationId, operation.workspaceId, note.id,
      );
  }

  if (operation.operation === "UPDATE") {
    const changes = payload.changes as { title?: string; content?: string };
    const assignments: string[] = [
      "version = version + 1",
      "updated_at = ?",
      "last_modified_by_device_id = ?",
      "last_operation_id = ?",
    ];
    const values: unknown[] = [context.now, operation.deviceId, operation.operationId];
    const jsonSetArguments: string[] = [];
    if (changes.title !== undefined) {
      jsonSetArguments.push("'$.title'", "?");
      values.push(changes.title);
    }
    if (changes.content !== undefined) {
      jsonSetArguments.push("'$.content'", "?");
      values.push(changes.content);
    }
    if (jsonSetArguments.length > 0) {
      // Keep all JSON paths in one SET expression. Separate assignments to
      // the same column each read the original row value and the last wins.
      assignments.push(
        `synthetic_payload_json = json_set(synthetic_payload_json, ${jsonSetArguments.join(", ")})`,
      );
    }
    values.push(operation.workspaceId, operation.entityId, operation.baseVersion, operation.operationId);
    return db.prepare(
      `UPDATE notes SET ${assignments.join(", ")}
       WHERE workspace_id = ? AND id = ? AND version = ? AND deleted_at IS NULL
         AND EXISTS (SELECT 1 FROM operations WHERE operation_id = ? AND status = 'processing')`,
    ).bind(...values);
  }

  if (operation.operation === "DELETE") {
    const deletedAt = payload.deletedAt as string;
    return db.prepare(
      `UPDATE notes SET version = version + 1, deleted_at = ?, updated_at = ?,
        last_modified_by_device_id = ?, last_operation_id = ?
       WHERE workspace_id = ? AND id = ? AND version = ? AND deleted_at IS NULL
         AND EXISTS (SELECT 1 FROM operations WHERE operation_id = ? AND status = 'processing')`,
    ).bind(deletedAt, context.now, operation.deviceId, operation.operationId,
      operation.workspaceId, operation.entityId, operation.baseVersion, operation.operationId);
  }

  return db.prepare(
    `UPDATE notes SET version = version + 1, deleted_at = NULL, updated_at = ?,
      last_modified_by_device_id = ?, last_operation_id = ?
     WHERE workspace_id = ? AND id = ? AND version = ? AND deleted_at IS NOT NULL
       AND EXISTS (SELECT 1 FROM operations WHERE operation_id = ? AND status = 'processing')`,
  ).bind(context.now, operation.deviceId, operation.operationId,
    operation.workspaceId, operation.entityId, operation.baseVersion, operation.operationId);
}

function snapshotSql(alias: string): string {
  return `json_object(
    'id', ${alias}.id,
    'workspaceId', ${alias}.workspace_id,
    'title', json_extract(${alias}.synthetic_payload_json, '$.title'),
    'content', json_extract(${alias}.synthetic_payload_json, '$.content'),
    'version', ${alias}.version,
    'createdAt', ${alias}.created_at,
    'updatedAt', ${alias}.updated_at,
    'deletedAt', ${alias}.deleted_at,
    'lastModifiedByDeviceId', ${alias}.last_modified_by_device_id
  )`;
}

async function processOne(
  db: PushD1Database,
  operation: PushOperation,
  context: PushPersistenceContext,
): Promise<PushOperationOutcome> {
  let canonicalRequest: string;
  try {
    canonicalRequest = canonicalizePushOperationForIdempotency(operation);
  } catch {
    // Reject non-I-JSON/JCS values before reserving an idempotency key.
    throw new InvalidPushBatchError();
  }
  const requestHash = await sha256Hex(canonicalRequest);
  const reservation = db.prepare(
    `INSERT OR IGNORE INTO operations (
      operation_id, workspace_id, device_id, entity_id, request_sha256_hex,
      status, outcome_json, created_at
    )
    SELECT ?, ?, ?, ?, ?, 'processing', NULL, ?
    WHERE EXISTS (
      SELECT 1 FROM workspaces w
      JOIN devices d ON d.workspace_id = w.id
      WHERE w.id = ? AND w.status = 'active'
        AND w.data_mode = 'synthetic-plaintext-v1'
        AND d.id = ? AND d.status = 'approved'
    )`,
  ).bind(
    operation.operationId, operation.workspaceId, operation.deviceId,
    operation.entityId, requestHash, operation.createdAt,
    operation.workspaceId, operation.deviceId,
  );

  const mutation = mutationStatement(db, operation, context);

  const change = db.prepare(
    `INSERT INTO changes (
      change_id, cursor_token, operation_id, workspace_id, entity_id, operation_type,
      server_version, synthetic_snapshot_json, changed_at
    )
    SELECT ?, ?, ?, n.workspace_id, n.id, ?, n.version, ${snapshotSql("n")}, ?
    FROM notes n
    JOIN operations o ON o.operation_id = ?
    WHERE n.workspace_id = ? AND n.id = ? AND n.last_operation_id = ?
      AND o.status = 'processing'`,
  ).bind(
    crypto.randomUUID(), crypto.randomUUID(), operation.operationId, operation.operation,
    context.now, operation.operationId, operation.workspaceId,
    operation.entityId, operation.operationId,
  );

  const conflictId = crypto.randomUUID();
  const conflict = operation.operation === "CREATE"
    ? db.prepare("SELECT 1")
    : db.prepare(
      `INSERT OR IGNORE INTO conflicts (
        conflict_id, operation_id, workspace_id, entity_id, expected_version,
        actual_version, synthetic_hub_snapshot_json, synthetic_candidate_json,
        status, created_at
      )
      SELECT ?, ?, n.workspace_id, n.id, ?, n.version, ${snapshotSql("n")}, ?,
        'open', ?
      FROM notes n
      JOIN operations o ON o.operation_id = ?
      WHERE n.workspace_id = ? AND n.id = ? AND n.version <> ?
        AND o.status = 'processing'`,
    ).bind(
      conflictId, operation.operationId, operation.baseVersion,
      candidateJson(operation), context.now, operation.operationId,
      operation.workspaceId, operation.entityId, operation.baseVersion,
    );

  const rejectedCode = operation.operation === "CREATE"
    ? "NOTE_ALREADY_EXISTS"
    : "RESOURCE_NOT_FOUND";
  const rejectedMessage = operation.operation === "CREATE"
    ? "A note with this ID already exists."
    : "The note does not exist or its state does not permit this operation.";

  const finalize = db.prepare(
    `UPDATE operations
     SET status = 'completed',
       outcome_json = CASE
         WHEN EXISTS (SELECT 1 FROM changes c WHERE c.operation_id = operations.operation_id)
         THEN (
           SELECT json_object(
             'operationId', operations.operation_id,
             'status', 'accepted',
             'serverVersion', c.server_version,
             'changeCursor', c.cursor_token
           ) FROM changes c WHERE c.operation_id = operations.operation_id
         )
         WHEN EXISTS (SELECT 1 FROM conflicts cf WHERE cf.operation_id = operations.operation_id)
         THEN (
           SELECT json_object(
             'operationId', operations.operation_id,
             'status', 'conflict',
             'conflict', json_object(
               'conflictId', cf.conflict_id,
               'expectedBaseVersion', cf.expected_version,
               'actualServerVersion', cf.actual_version,
               'hubSnapshot', json(cf.synthetic_hub_snapshot_json),
               'submittedCandidate', json(cf.synthetic_candidate_json)
             )
           ) FROM conflicts cf WHERE cf.operation_id = operations.operation_id
         )
         ELSE json_object(
           'operationId', operations.operation_id,
           'status', 'rejected',
           'error', json_object('code', ?, 'message', ?)
         )
       END
     WHERE operation_id = ? AND status = 'processing'`,
  ).bind(rejectedCode, rejectedMessage, operation.operationId);

  const statements = [reservation, mutation, change, conflict, finalize];
  const results = await db.batch(statements);
  if (results.some(result => !result.success)) throw new Error("Push transaction failed.");

  const stored = await db.prepare(
    "SELECT request_sha256_hex, status, outcome_json FROM operations WHERE operation_id = ?",
  ).bind(operation.operationId).first<{
    request_sha256_hex: string;
    status: string;
    outcome_json: string | null;
  }>();

  if (!stored) throw new PushWorkspaceUnavailableError();
  if (stored.request_sha256_hex !== requestHash) throw new IdempotencyKeyReuseError();
  if (stored.status !== "completed" || !stored.outcome_json) {
    throw new Error("Push operation did not reach a durable terminal outcome.");
  }

  const outcome = JSON.parse(stored.outcome_json) as PushOperationOutcome;
  return results[0]?.meta?.changes === 0
    ? { ...outcome, status: "duplicate" }
    : outcome;
}

/**
 * Processes each operation in its own D1 batch transaction. This intentionally
 * does not expose an HTTP route; callers must authenticate and validate first.
 */
export async function persistPushBatch(
  db: PushD1Database,
  batch: PushBatch,
  context: PushPersistenceContext,
): Promise<PushOperationOutcome[]> {
  if (context.pilotMode !== "synthetic") throw new PushPilotModeDisabledError();
  const validation = validatePushBatch(batch, {
    workspaceId: context.workspaceId,
    deviceId: context.deviceId,
  });
  if (!validation.ok) throw new InvalidPushBatchError();
  const outcomes: PushOperationOutcome[] = [];
  for (const operation of batch.operations) {
    outcomes.push(await processOne(db, operation, context));
  }
  return outcomes;
}
