import { env } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vitest";
import {
  createResyncSnapshot,
  readResyncSnapshotPage,
  ResyncCursorInvalidError,
  ResyncPilotModeDisabledError,
  ResyncRequestInvalidError,
  ResyncWorkspaceUnavailableError,
  type ResyncDatabase,
} from "./resyncPersistence";

const db = (env as unknown as { DB: ResyncDatabase }).DB;
const workspaceId = "123e4567-e89b-42d3-a456-426614174010";
const deviceId = "123e4567-e89b-42d3-a456-426614174000";
const otherDeviceId = "123e4567-e89b-42d3-a456-426614174001";
const fixedNow = "2026-11-19T06:00:00.000Z";
const context = { workspaceId, deviceId, now: fixedNow, pilotMode: "synthetic" };

async function seedWorkspace(): Promise<void> {
  await db.prepare("DELETE FROM resync_snapshot_cursors").run();
  await db.prepare("DELETE FROM resync_snapshot_items").run();
  await db.prepare("DELETE FROM resync_snapshots").run();
  await db.prepare("DELETE FROM sync_cursors").run();
  await db.prepare("DELETE FROM challenges").run();
  await db.prepare("DELETE FROM conflicts").run();
  await db.prepare("DELETE FROM changes").run();
  await db.prepare("DELETE FROM operations").run();
  await db.prepare("DELETE FROM notes").run();
  await db.prepare("DELETE FROM devices").run();
  await db.prepare("DELETE FROM workspaces").run();

  await db.prepare(
    "INSERT INTO workspaces (id, schema_version, status, data_mode, created_at) VALUES (?, 1, 'active', 'synthetic-plaintext-v1', ?)",
  ).bind(workspaceId, fixedNow).run();

  for (const id of [deviceId, otherDeviceId]) {
    const signingPublicJwk = JSON.stringify({ fixture: `signing-${id}` });
    const ecdhPublicJwk = JSON.stringify({ fixture: `ecdh-${id}` });
    await db.prepare(
      `INSERT INTO devices (
        id, workspace_id, status, role, signing_public_jwk, ecdh_public_jwk,
        signing_key_id, ecdh_key_id, created_at, approved_at
      ) VALUES (?, ?, 'approved', 'admin', ?, ?, ?, ?, ?, ?)`,
    ).bind(
      id, workspaceId, signingPublicJwk, ecdhPublicJwk,
      `signing-key-${id}`, `ecdh-key-${id}`, fixedNow, fixedNow,
    ).run();
  }
}

async function addNote(id: string, title: string, deletedAt: string | null = null): Promise<void> {
  const operationId = crypto.randomUUID();
  await db.prepare(
    `INSERT INTO operations (
      operation_id, workspace_id, device_id, entity_id, request_sha256_hex,
      status, outcome_json, created_at
    ) VALUES (?, ?, ?, ?, ?, 'completed', '{}', ?)`,
  ).bind(operationId, workspaceId, deviceId, id, "b".repeat(64), fixedNow).run();

  const payload = JSON.stringify({
    schemaVersion: 1,
    protection: "synthetic-plaintext-v1",
    title,
    content: `Body for ${title}`,
  });
  await db.prepare(
    `INSERT INTO notes (
      workspace_id, id, version, synthetic_payload_json, deleted_at,
      last_modified_by_device_id, last_operation_id, created_at, updated_at
    ) VALUES (?, ?, 1, ?, ?, ?, ?, ?, ?)`,
  ).bind(workspaceId, id, payload, deletedAt, deviceId, operationId, fixedNow, fixedNow).run();

  await db.prepare(
    `INSERT INTO changes (
      change_id, cursor_token, operation_id, workspace_id, entity_id,
      operation_type, server_version, synthetic_snapshot_json, changed_at
    ) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`,
  ).bind(
    crypto.randomUUID(), crypto.randomUUID(), operationId, workspaceId, id,
    deletedAt ? "DELETE" : "CREATE",
    JSON.stringify({
      id, workspaceId, title, content: `Body for ${title}`, version: 1,
      createdAt: fixedNow, updatedAt: fixedNow, deletedAt,
      lastModifiedByDeviceId: deviceId,
    }),
    fixedNow,
  ).run();
}

describe("synthetic full snapshot resync against local D1 runtime", () => {
  beforeEach(seedWorkspace);

  it("captures all notes including tombstones and returns a Pull watermark cursor", async () => {
    const activeId = "223e4567-e89b-42d3-a456-426614174020";
    const deletedId = "323e4567-e89b-42d3-a456-426614174020";
    await addNote(activeId, "Active note");
    await addNote(deletedId, "Deleted note", fixedNow);

    const start = await createResyncSnapshot(db, crypto.randomUUID(), context);
    expect(start).toMatchObject({ schemaVersion: 1, itemCount: 2 });
    expect(start.snapshotSequence).toBe(2);
    expect(start.pageCursor).toMatch(/^[0-9a-f-]{36}$/i);
    expect(start.resumePullCursor).toMatch(/^[0-9a-f-]{36}$/i);

    const watermark = await db.prepare(
      "SELECT sequence FROM sync_cursors WHERE cursor_token = ? AND workspace_id = ? AND device_id = ?",
    ).bind(start.resumePullCursor, workspaceId, deviceId).first<{ sequence: number }>();
    expect(Number(watermark?.sequence)).toBe(2);

    const page = await readResyncSnapshotPage(db, start.pageCursor, 10, context);
    expect(page.items).toHaveLength(2);
    expect(page.items.map(note => note.id)).toEqual([activeId, deletedId].sort());
    expect(page.items.find(note => note.id === deletedId)?.deletedAt).toBe(fixedNow);
    expect(page.hasMore).toBe(false);
    expect(page.itemCount).toBe(2);
    expect(page.snapshotSequence).toBe(start.snapshotSequence);
  });

  it("replays the same request ID as the original immutable snapshot", async () => {
    const requestId = crypto.randomUUID();
    const noteA = "223e4567-e89b-42d3-a456-426614174020";
    const noteB = "323e4567-e89b-42d3-a456-426614174020";
    await addNote(noteA, "At start");
    const first = await createResyncSnapshot(db, requestId, context);

    await addNote(noteB, "Added after snapshot");
    const replay = await createResyncSnapshot(db, requestId, context);
    expect(replay.snapshotId).toBe(first.snapshotId);
    expect(replay.snapshotSequence).toBe(first.snapshotSequence);
    expect(replay.itemCount).toBe(1);

    const page = await readResyncSnapshotPage(db, replay.pageCursor, 10, context);
    expect(page.items.map(note => note.id)).toEqual([noteA]);
  });

  it("returns stable page contents and next cursor when a page is retried", async () => {
    await addNote("223e4567-e89b-42d3-a456-426614174020", "First");
    await addNote("323e4567-e89b-42d3-a456-426614174020", "Second");
    await addNote("423e4567-e89b-42d3-a456-426614174020", "Third");
    const start = await createResyncSnapshot(db, crypto.randomUUID(), context);

    const firstPage = await readResyncSnapshotPage(db, start.pageCursor, 1, context);
    const retry = await readResyncSnapshotPage(db, start.pageCursor, 1, context);
    expect(retry.items).toEqual(firstPage.items);
    expect(retry.nextCursor).toBe(firstPage.nextCursor);
    expect(retry.hasMore).toBe(true);

    const next = await readResyncSnapshotPage(db, firstPage.nextCursor, 1, context);
    expect(next.items).toHaveLength(1);
    expect(next.items[0]?.id).not.toBe(firstPage.items[0]?.id);
  });

  it("rejects a snapshot page cursor from another approved device", async () => {
    await addNote("223e4567-e89b-42d3-a456-426614174020", "Private to workspace");
    const start = await createResyncSnapshot(db, crypto.randomUUID(), context);
    await expect(readResyncSnapshotPage(db, start.pageCursor, 10, {
      ...context, deviceId: otherDeviceId,
    })).rejects.toBeInstanceOf(ResyncCursorInvalidError);
  });

  it("rejects unknown and malformed page cursors", async () => {
    await expect(readResyncSnapshotPage(db, "bad", 10, context))
      .rejects.toBeInstanceOf(ResyncCursorInvalidError);
    await expect(readResyncSnapshotPage(db, "x".repeat(36), 10, context))
      .rejects.toBeInstanceOf(ResyncCursorInvalidError);
  });

  it("clamps the page size to 200", async () => {
    for (let index = 1; index <= 205; index += 1) {
      const id = `${String(index).padStart(8, "0")}-e89b-42d3-a456-426614174020`;
      await addNote(id, `Note ${index}`);
    }
    const start = await createResyncSnapshot(db, crypto.randomUUID(), context);
    const page = await readResyncSnapshotPage(db, start.pageCursor, 999, context);
    expect(page.items).toHaveLength(200);
    expect(page.limit).toBe(200);
    expect(page.hasMore).toBe(true);
  });

  it("creates a valid empty snapshot and stable empty page cursor", async () => {
    const start = await createResyncSnapshot(db, crypto.randomUUID(), context);
    expect(start.itemCount).toBe(0);
    const first = await readResyncSnapshotPage(db, start.pageCursor, undefined, context);
    const retry = await readResyncSnapshotPage(db, start.pageCursor, undefined, context);
    expect(first.items).toEqual([]);
    expect(first.hasMore).toBe(false);
    expect(retry.nextCursor).toBe(first.nextCursor);
  });

  it("rejects invalid request IDs and non-synthetic mode", async () => {
    await expect(createResyncSnapshot(db, "not-a-uuid", context))
      .rejects.toBeInstanceOf(ResyncRequestInvalidError);
    await expect(createResyncSnapshot(db, crypto.randomUUID(), {
      ...context, pilotMode: "production",
    })).rejects.toBeInstanceOf(ResyncPilotModeDisabledError);
  });

  it("fails closed after workspace suspension or device revocation", async () => {
    await db.prepare("UPDATE devices SET status = 'revoked' WHERE id = ?").bind(deviceId).run();
    await expect(createResyncSnapshot(db, crypto.randomUUID(), context))
      .rejects.toBeInstanceOf(ResyncWorkspaceUnavailableError);
  });
});
