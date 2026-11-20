export interface PullPreparedStatement {
  bind(...values: unknown[]): PullPreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results?: T[]; success: boolean }>;
  run(): Promise<{ success: boolean; meta?: { changes?: number } }>;
}

export interface PullD1Database {
  prepare(query: string): PullPreparedStatement;
}

export const MAX_PULL_CHANGES = 200;
export const DEFAULT_PULL_CHANGES = 100;

export interface PullPersistenceContext {
  workspaceId: string;
  deviceId: string;
  now: string;
  pilotMode: string;
}

export interface PullChange {
  cursor: string;
  changeId: string;
  operationId: string;
  workspaceId: string;
  entityType: "note";
  entityId: string;
  operation: "CREATE" | "UPDATE" | "DELETE" | "RESTORE";
  serverVersion: number;
  changedAt: string;
  snapshot: {
    id: string;
    workspaceId: string;
    title: string;
    content: string;
    version: number;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
    lastModifiedByDeviceId: string;
  };
}

export interface PullPage {
  schemaVersion: 1;
  changes: PullChange[];
  nextCursor: string;
  hasMore: boolean;
  limit: number;
}

export class PullPilotModeDisabledError extends Error {
  constructor() {
    super("Pull persistence is available only when PILOT_MODE is synthetic.");
    this.name = "PullPilotModeDisabledError";
  }
}

export class PullWorkspaceUnavailableError extends Error {
  constructor() {
    super("Workspace is not active in synthetic pilot mode or device is not approved.");
    this.name = "PullWorkspaceUnavailableError";
  }
}

export class PullCursorInvalidError extends Error {
  constructor() {
    super("Pull cursor is invalid or belongs to another workspace/device.");
    this.name = "PullCursorInvalidError";
  }
}

interface CursorRow { sequence: number }
interface ChangeRow {
  sequence: number;
  change_id: string;
  cursor_token: string;
  operation_id: string;
  workspace_id: string;
  entity_id: string;
  operation_type: PullChange["operation"];
  server_version: number;
  synthetic_snapshot_json: string;
  changed_at: string;
}

function normalizeLimit(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value)) return DEFAULT_PULL_CHANGES;
  return Math.max(1, Math.min(MAX_PULL_CHANGES, Math.floor(value)));
}

/**
 * Reads a stable append-only Change Log page. Cursors are random, durable and
 * scoped to both workspace and approved device; clients must treat them opaque.
 * The HTTP adapter calls this service only after protected-request authentication.
 */
export async function readPullPage(
  db: PullD1Database,
  cursor: string | undefined,
  requestedLimit: number | undefined,
  context: PullPersistenceContext,
): Promise<PullPage> {
  if (context.pilotMode !== "synthetic") throw new PullPilotModeDisabledError();

  const access = await db.prepare(
    `SELECT 1 AS ok
     FROM workspaces w
     JOIN devices d ON d.workspace_id = w.id
     WHERE w.id = ? AND w.status = 'active'
       AND w.data_mode = 'synthetic-plaintext-v1'
       AND d.id = ? AND d.status = 'approved'`,
  ).bind(context.workspaceId, context.deviceId).first<{ ok: number }>();
  if (!access) throw new PullWorkspaceUnavailableError();

  let afterSequence = 0;
  if (cursor !== undefined) {
    if (typeof cursor !== "string" || cursor.length < 20 || cursor.length > 128) {
      throw new PullCursorInvalidError();
    }
    const stored = await db.prepare(
      `SELECT sequence FROM sync_cursors
       WHERE cursor_token = ? AND workspace_id = ? AND device_id = ?`,
    ).bind(cursor, context.workspaceId, context.deviceId).first<CursorRow>();
    if (!stored) throw new PullCursorInvalidError();
    afterSequence = Number(stored.sequence);
    if (!Number.isSafeInteger(afterSequence) || afterSequence < 0) {
      throw new PullCursorInvalidError();
    }
  }

  const limit = normalizeLimit(requestedLimit);
  const rows = await db.prepare(
    `SELECT sequence, change_id, cursor_token, operation_id, workspace_id, entity_id,
       operation_type, server_version, synthetic_snapshot_json, changed_at
     FROM changes
     WHERE workspace_id = ? AND sequence > ?
     ORDER BY sequence ASC
     LIMIT ?`,
  ).bind(context.workspaceId, afterSequence, limit + 1).all<ChangeRow>();

  // A failed D1 read must never be interpreted as an empty page: doing so
  // would advance the client's sync state while silently skipping changes.
  if (!rows.success) {
    throw new Error("Unable to read Pull changes from D1.");
  }

  const selected = (rows.results ?? []).slice(0, limit);
  const hasMore = (rows.results ?? []).length > limit;
  let nextCursor = cursor;

  if (selected.length > 0 || nextCursor === undefined) {
    const nextSequence = selected.length > 0
      ? Number(selected[selected.length - 1]!.sequence)
      : afterSequence;
    // A cursor is stable for a device/workspace/sequence tuple. Retrying the
    // same page position therefore reuses its token instead of growing D1.
    const candidateCursor = crypto.randomUUID();
    const inserted = await db.prepare(
      `INSERT OR IGNORE INTO sync_cursors (cursor_token, workspace_id, device_id, sequence, created_at)
       SELECT ?, ?, ?, ?, ?
       WHERE EXISTS (
         SELECT 1 FROM workspaces w
         JOIN devices d ON d.workspace_id = w.id
         WHERE w.id = ? AND w.status = 'active'
           AND w.data_mode = 'synthetic-plaintext-v1'
           AND d.id = ? AND d.status = 'approved'
       )`,
    ).bind(
      candidateCursor, context.workspaceId, context.deviceId, nextSequence, context.now,
      context.workspaceId, context.deviceId,
    ).run();
    if (!inserted.success) throw new Error("Unable to persist Pull cursor.");
    const storedCursor = await db.prepare(
      `SELECT cursor_token FROM sync_cursors
       WHERE workspace_id = ? AND device_id = ? AND sequence = ?`,
    ).bind(context.workspaceId, context.deviceId, nextSequence).first<{ cursor_token: string }>();
    if (!storedCursor) throw new PullWorkspaceUnavailableError();
    nextCursor = storedCursor.cursor_token;
  }

  const changes = selected.map(row => {
    let snapshot: PullChange["snapshot"];
    try {
      snapshot = JSON.parse(row.synthetic_snapshot_json) as PullChange["snapshot"];
    } catch {
      throw new Error("Stored synthetic snapshot is invalid JSON.");
    }
    if (
      snapshot.id !== row.entity_id
      || snapshot.workspaceId !== context.workspaceId
      || snapshot.version !== Number(row.server_version)
      || typeof snapshot.title !== "string"
      || typeof snapshot.content !== "string"
      || typeof snapshot.createdAt !== "string"
      || typeof snapshot.updatedAt !== "string"
      || !(snapshot.deletedAt === null || typeof snapshot.deletedAt === "string")
      || typeof snapshot.lastModifiedByDeviceId !== "string"
    ) {
      throw new Error("Stored synthetic snapshot failed integrity validation.");
    }
    return {
      cursor: row.cursor_token,
      changeId: row.change_id,
      operationId: row.operation_id,
      workspaceId: row.workspace_id,
      entityType: "note" as const,
      entityId: row.entity_id,
      operation: row.operation_type,
      serverVersion: Number(row.server_version),
      changedAt: row.changed_at,
      snapshot,
    };
  });

  return {
    schemaVersion: 1,
    changes,
    nextCursor: nextCursor!,
    hasMore,
    limit,
  };
}
