export interface ResyncStatement {
  bind(...values: unknown[]): ResyncStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results?: T[]; success: boolean }>;
  run(): Promise<{ success: boolean; meta?: { changes?: number } }>;
}
export interface ResyncDatabase {
  prepare(query: string): ResyncStatement;
  batch<T = unknown>(statements: ResyncStatement[]): Promise<Array<{ success: boolean; meta?: { changes?: number }; error?: string }>>;
}
export interface ResyncContext { workspaceId: string; deviceId: string; now: string; pilotMode: string }
export interface ResyncNoteSnapshot {
  id: string; workspaceId: string; title: string; content: string; version: number;
  createdAt: string; updatedAt: string; deletedAt: string | null; lastModifiedByDeviceId: string;
}
export interface ResyncSnapshotStart {
  schemaVersion: 1; snapshotId: string; snapshotSequence: number; itemCount: number;
  pageCursor: string; resumePullCursor: string;
}
export interface ResyncSnapshotPage {
  schemaVersion: 1; snapshotId: string; snapshotSequence: number; items: ResyncNoteSnapshot[];
  nextCursor: string; hasMore: boolean; itemCount: number; resumePullCursor: string; limit: number;
}
export const MAX_RESYNC_PAGE_SIZE = 200;
export const DEFAULT_RESYNC_PAGE_SIZE = 100;
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export class ResyncPilotModeDisabledError extends Error {
  constructor() { super("Full snapshot resync is available only when PILOT_MODE is synthetic."); this.name = "ResyncPilotModeDisabledError"; }
}
export class ResyncWorkspaceUnavailableError extends Error {
  constructor() { super("Workspace is not active in synthetic pilot mode or device is not approved."); this.name = "ResyncWorkspaceUnavailableError"; }
}
export class ResyncRequestInvalidError extends Error {
  constructor() { super("Resync request ID is not a UUIDv4."); this.name = "ResyncRequestInvalidError"; }
}
export class ResyncCursorInvalidError extends Error {
  constructor() { super("Resync page cursor is invalid or belongs to another snapshot/device."); this.name = "ResyncCursorInvalidError"; }
}

interface SnapshotSessionRow { snapshot_id: string; snapshot_sequence: number; item_count: number; status: string }
interface SnapshotCursorRow {
  snapshot_id: string; after_note_id: string; workspace_id: string; device_id: string;
  snapshot_sequence: number; item_count: number; status: string;
}
interface SnapshotItemRow { note_id: string; server_version: number; snapshot_json: string }

function normalizeLimit(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value)) return DEFAULT_RESYNC_PAGE_SIZE;
  return Math.max(1, Math.min(MAX_RESYNC_PAGE_SIZE, Math.floor(value)));
}
function snapshotJsonSql(alias: string): string {
  return \`json_object(
    'id', \${alias}.id, 'workspaceId', \${alias}.workspace_id,
    'title', json_extract(\${alias}.synthetic_payload_json, '$.title'),
    'content', json_extract(\${alias}.synthetic_payload_json, '$.content'),
    'version', \${alias}.version, 'createdAt', \${alias}.created_at,
    'updatedAt', \${alias}.updated_at, 'deletedAt', \${alias}.deleted_at,
    'lastModifiedByDeviceId', \${alias}.last_modified_by_device_id
  )\`;
}

async function ensureSnapshotCursor(db: ResyncDatabase, snapshotId: string, afterNoteId: string, now: string): Promise<string> {
  const candidate = crypto.randomUUID();
  const inserted = await db.prepare(
    \`INSERT OR IGNORE INTO resync_snapshot_cursors (cursor_token, snapshot_id, after_note_id, created_at)
     SELECT ?, snapshot_id, ?, ? FROM resync_snapshots
     WHERE snapshot_id = ? AND status = 'completed'\`,
  ).bind(candidate, afterNoteId, now, snapshotId).run();
  if (!inserted.success) throw new Error("Unable to persist resync page cursor.");
  const stored = await db.prepare(
    "SELECT cursor_token FROM resync_snapshot_cursors WHERE snapshot_id = ? AND after_note_id = ?",
  ).bind(snapshotId, afterNoteId).first<{ cursor_token: string }>();
  if (!stored) throw new ResyncWorkspaceUnavailableError();
  return stored.cursor_token;
}

async function ensureResumePullCursor(db: ResyncDatabase, workspaceId: string, deviceId: string, sequence: number, now: string): Promise<string> {
  const candidate = crypto.randomUUID();
  const inserted = await db.prepare(
    \`INSERT OR IGNORE INTO sync_cursors (cursor_token, workspace_id, device_id, sequence, created_at)
     SELECT ?, ?, ?, ?, ? WHERE EXISTS (
       SELECT 1 FROM workspaces w JOIN devices d ON d.workspace_id = w.id
       WHERE w.id = ? AND w.status = 'active' AND w.data_mode = 'synthetic-plaintext-v1'
         AND d.id = ? AND d.status = 'approved'
     )\`,
  ).bind(candidate, workspaceId, deviceId, sequence, now, workspaceId, deviceId).run();
  if (!inserted.success) throw new Error("Unable to persist resync Pull watermark cursor.");
  const stored = await db.prepare(
    "SELECT cursor_token FROM sync_cursors WHERE workspace_id = ? AND device_id = ? AND sequence = ?",
  ).bind(workspaceId, deviceId, sequence).first<{ cursor_token: string }>();
  if (!stored) throw new ResyncWorkspaceUnavailableError();
  return stored.cursor_token;
}

function validateSnapshot(value: unknown, expected: { noteId: string; workspaceId: string; serverVersion: number }): ResyncNoteSnapshot {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Stored resync snapshot is not an object.");
  const note = value as Record<string, unknown>;
  if (
    note.id !== expected.noteId || note.workspaceId !== expected.workspaceId
    || note.version !== Number(expected.serverVersion)
    || typeof note.title !== "string" || typeof note.content !== "string"
    || typeof note.createdAt !== "string" || typeof note.updatedAt !== "string"
    || !(note.deletedAt === null || typeof note.deletedAt === "string")
    || typeof note.lastModifiedByDeviceId !== "string"
  ) throw new Error("Stored resync snapshot failed integrity validation.");
  return note as unknown as ResyncNoteSnapshot;
}

/** Creates/replays an immutable snapshot. Session, high-water mark and items commit in one D1 batch. */
export async function createResyncSnapshot(db: ResyncDatabase, requestId: string, context: ResyncContext): Promise<ResyncSnapshotStart> {
  if (context.pilotMode !== "synthetic") throw new ResyncPilotModeDisabledError();
  if (!UUID_V4.test(requestId)) throw new ResyncRequestInvalidError();
  const candidateId = crypto.randomUUID();
  const statements = [
    db.prepare(
      \`INSERT OR IGNORE INTO resync_snapshots
       (snapshot_id, workspace_id, device_id, request_id, snapshot_sequence, item_count, status, created_at)
       SELECT ?, ?, ?, ?, COALESCE((SELECT MAX(sequence) FROM changes WHERE workspace_id = ?), 0), 0, 'building', ?
       WHERE EXISTS (
         SELECT 1 FROM workspaces w JOIN devices d ON d.workspace_id = w.id
         WHERE w.id = ? AND w.status = 'active' AND w.data_mode = 'synthetic-plaintext-v1'
           AND d.id = ? AND d.status = 'approved'
       )\`,
    ).bind(candidateId, context.workspaceId, context.deviceId, requestId, context.workspaceId, context.now, context.workspaceId, context.deviceId),
    db.prepare(
      \`INSERT OR IGNORE INTO resync_snapshot_items (snapshot_id, note_id, server_version, snapshot_json)
       SELECT s.snapshot_id, n.id, n.version, \${snapshotJsonSql("n")}
       FROM resync_snapshots s JOIN notes n ON n.workspace_id = s.workspace_id
       WHERE s.snapshot_id = ? AND s.status = 'building'\`,
    ).bind(candidateId),
    db.prepare(
      \`UPDATE resync_snapshots SET item_count = (
         SELECT COUNT(*) FROM resync_snapshot_items i WHERE i.snapshot_id = resync_snapshots.snapshot_id
       ), status = 'completed' WHERE snapshot_id = ? AND status = 'building'\`,
    ).bind(candidateId),
  ];
  const results = await db.batch(statements);
  if (results.some(result => !result.success)) throw new Error("Resync snapshot transaction failed.");

  const session = await db.prepare(
    `SELECT s.snapshot_id, s.snapshot_sequence, s.item_count, s.status
     FROM resync_snapshots s
     JOIN workspaces w ON w.id = s.workspace_id
     JOIN devices d ON d.id = s.device_id AND d.workspace_id = s.workspace_id
     WHERE s.workspace_id = ? AND s.device_id = ? AND s.request_id = ?
       AND w.status = 'active' AND w.data_mode = 'synthetic-plaintext-v1'
       AND d.status = 'approved'`,
  ).bind(context.workspaceId, context.deviceId, requestId).first<SnapshotSessionRow>();
  if (!session) throw new ResyncWorkspaceUnavailableError();
  if (session.status !== "completed") throw new Error("Resync snapshot was not committed as complete.");

  const sequence = Number(session.snapshot_sequence);
  const itemCount = Number(session.item_count);
  if (!Number.isSafeInteger(sequence) || sequence < 0 || !Number.isSafeInteger(itemCount) || itemCount < 0) {
    throw new Error("Stored resync session metadata is invalid.");
  }
  const [pageCursor, resumePullCursor] = await Promise.all([
    ensureSnapshotCursor(db, session.snapshot_id, "", context.now),
    ensureResumePullCursor(db, context.workspaceId, context.deviceId, sequence, context.now),
  ]);
  return { schemaVersion: 1, snapshotId: session.snapshot_id, snapshotSequence: sequence, itemCount, pageCursor, resumePullCursor };
}

/** Reads a deterministic, retry-safe page from an immutable device-bound snapshot. */
export async function readResyncSnapshotPage(db: ResyncDatabase, cursor: string, requestedLimit: number | undefined, context: ResyncContext): Promise<ResyncSnapshotPage> {
  if (context.pilotMode !== "synthetic") throw new ResyncPilotModeDisabledError();
  if (typeof cursor !== "string" || cursor.length < 20 || cursor.length > 128) throw new ResyncCursorInvalidError();

  const position = await db.prepare(
    \`SELECT c.snapshot_id, c.after_note_id, s.workspace_id, s.device_id, s.snapshot_sequence, s.item_count, s.status
     FROM resync_snapshot_cursors c JOIN resync_snapshots s ON s.snapshot_id = c.snapshot_id
     JOIN workspaces w ON w.id = s.workspace_id
     JOIN devices d ON d.id = s.device_id AND d.workspace_id = s.workspace_id
     WHERE c.cursor_token = ? AND s.workspace_id = ? AND s.device_id = ?
       AND s.status = 'completed' AND w.status = 'active'
       AND w.data_mode = 'synthetic-plaintext-v1' AND d.status = 'approved'\`,
  ).bind(cursor, context.workspaceId, context.deviceId).first<SnapshotCursorRow>();
  if (!position) throw new ResyncCursorInvalidError();

  const limit = normalizeLimit(requestedLimit);
  const rows = await db.prepare(
    \`SELECT note_id, server_version, snapshot_json FROM resync_snapshot_items
     WHERE snapshot_id = ? AND note_id > ? ORDER BY note_id ASC LIMIT ?\`,
  ).bind(position.snapshot_id, position.after_note_id, limit + 1).all<SnapshotItemRow>();
  if (!rows.success) throw new Error("Unable to read resync snapshot page.");

  const selected = (rows.results ?? []).slice(0, limit);
  const hasMore = (rows.results ?? []).length > limit;
  const items = selected.map(row => {
    let parsed: unknown;
    try { parsed = JSON.parse(row.snapshot_json); }
    catch { throw new Error("Stored resync snapshot is invalid JSON."); }
    return validateSnapshot(parsed, { noteId: row.note_id, workspaceId: context.workspaceId, serverVersion: Number(row.server_version) });
  });
  const afterNoteId = selected.length > 0 ? selected[selected.length - 1]!.note_id : position.after_note_id;
  const [nextCursor, resumePullCursor] = await Promise.all([
    ensureSnapshotCursor(db, position.snapshot_id, afterNoteId, context.now),
    ensureResumePullCursor(db, context.workspaceId, context.deviceId, Number(position.snapshot_sequence), context.now),
  ]);
  return {
    schemaVersion: 1, snapshotId: position.snapshot_id, snapshotSequence: Number(position.snapshot_sequence),
    items, nextCursor, hasMore, itemCount: Number(position.item_count), resumePullCursor, limit,
  };
}
