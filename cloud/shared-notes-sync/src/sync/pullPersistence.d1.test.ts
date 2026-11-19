import { env } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vitest";
import {
  readPullPage,
  PullCursorInvalidError,
  PullPilotModeDisabledError,
  PullWorkspaceUnavailableError,
  type PullD1Database,
} from "./pullPersistence";

const db = (env as unknown as { DB: PullD1Database }).DB;
const workspaceId = "123e4567-e89b-42d3-a456-426614174010";
const deviceId = "123e4567-e89b-42d3-a456-426614174000";
const otherDeviceId = "123e4567-e89b-42d3-a456-426614174001";
const noteId = "223e4567-e89b-42d3-a456-426614174020";
const fixedNow = "2026-11-19T05:00:00.000Z";
const context = { workspaceId, deviceId, now: fixedNow, pilotMode: "synthetic" };

async function seedWorkspace(): Promise<void> {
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

async function addChanges(count: number): Promise<void> {
  for (let version = 1; version <= count; version += 1) {
    const operationId = crypto.randomUUID();
    await db.prepare(
      `INSERT INTO operations (
        operation_id, workspace_id, device_id, entity_id, request_sha256_hex,
        status, outcome_json, created_at
      ) VALUES (?, ?, ?, ?, ?, 'completed', '{}', ?)`,
    ).bind(operationId, workspaceId, deviceId, noteId, "a".repeat(64), fixedNow).run();

    const snapshot = {
      id: noteId,
      workspaceId,
      title: `Note v${version}`,
      content: `Content v${version}`,
      version,
      createdAt: fixedNow,
      updatedAt: fixedNow,
      deletedAt: version === count ? fixedNow : null,
      lastModifiedByDeviceId: deviceId,
    };
    await db.prepare(
      `INSERT INTO changes (
        change_id, cursor_token, operation_id, workspace_id, entity_id,
        operation_type, server_version, synthetic_snapshot_json, changed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).bind(
      crypto.randomUUID(), crypto.randomUUID(), operationId, workspaceId, noteId,
      version === 1 ? "CREATE" : version === count ? "DELETE" : "UPDATE",
      version, JSON.stringify(snapshot), fixedNow,
    ).run();
  }
}

describe("synthetic Pull persistence against local D1 runtime", () => {
  beforeEach(seedWorkspace);

  it("returns changes in server sequence order with complete snapshots and an opaque device cursor", async () => {
    await addChanges(3);
    const page = await readPullPage(db, undefined, 2, context);
    expect(page.changes).toHaveLength(2);
    expect(page.changes.map(change => change.serverVersion)).toEqual([1, 2]);
    expect(page.changes[0]).toMatchObject({
      entityType: "note",
      entityId: noteId,
      operation: "CREATE",
      snapshot: { title: "Note v1", content: "Content v1", version: 1, deletedAt: null },
    });
    expect(page.changes[0]?.cursor).toMatch(/^[0-9a-f-]{36}$/i);
    expect(page.nextCursor).toMatch(/^[0-9a-f-]{36}$/i);
    expect(page.hasMore).toBe(true);
  });

  it("continues from the cursor without repeating earlier changes", async () => {
    await addChanges(3);
    const first = await readPullPage(db, undefined, 2, context);
    const second = await readPullPage(db, first.nextCursor, 2, context);
    expect(second.changes).toHaveLength(1);
    expect(second.changes[0]?.serverVersion).toBe(3);
    expect(second.changes[0]?.snapshot.deletedAt).toBe(fixedNow);
    expect(second.hasMore).toBe(false);
  });

  it("rejects a cursor issued to a different approved device", async () => {
    await addChanges(1);
    const first = await readPullPage(db, undefined, 1, context);
    await expect(readPullPage(db, first.nextCursor, 1, {
      ...context,
      deviceId: otherDeviceId,
    })).rejects.toBeInstanceOf(PullCursorInvalidError);
  });

  it("rejects unknown and malformed cursors", async () => {
    await expect(readPullPage(db, "not-a-valid-cursor", 10, context))
      .rejects.toBeInstanceOf(PullCursorInvalidError);
    await expect(readPullPage(db, "x".repeat(36), 10, context))
      .rejects.toBeInstanceOf(PullCursorInvalidError);
  });

  it("clamps page size and returns no more than 200 changes", async () => {
    await addChanges(205);
    const page = await readPullPage(db, undefined, 500, context);
    expect(page.changes).toHaveLength(200);
    expect(page.hasMore).toBe(true);
    expect(page.changes[0]?.serverVersion).toBe(1);
    expect(page.changes[199]?.serverVersion).toBe(200);
  });

  it("creates a valid initial cursor when there are no changes and reuses it when empty", async () => {
    const first = await readPullPage(db, undefined, undefined, context);
    expect(first.changes).toEqual([]);
    expect(first.hasMore).toBe(false);
    const second = await readPullPage(db, first.nextCursor, undefined, context);
    expect(second.changes).toEqual([]);
    expect(second.nextCursor).toBe(first.nextCursor);
  });


  it("reuses one durable cursor for repeated reads at the same device position", async () => {
    const first = await readPullPage(db, undefined, undefined, context);
    const countAfterFirst = await db.prepare(
      "SELECT COUNT(*) AS count FROM sync_cursors WHERE workspace_id = ? AND device_id = ?",
    ).bind(workspaceId, deviceId).first<{ count: number }>();

    const retry = await readPullPage(db, undefined, undefined, context);
    const countAfterRetry = await db.prepare(
      "SELECT COUNT(*) AS count FROM sync_cursors WHERE workspace_id = ? AND device_id = ?",
    ).bind(workspaceId, deviceId).first<{ count: number }>();

    expect(retry.nextCursor).toBe(first.nextCursor);
    expect(Number(countAfterRetry?.count)).toBe(Number(countAfterFirst?.count));
  });

  it("reuses a continuation cursor when the same page position is retried", async () => {
    await addChanges(2);
    const initial = await readPullPage(db, undefined, 1, context);
    const firstContinuation = await readPullPage(db, initial.nextCursor, 1, context);
    const retryContinuation = await readPullPage(db, initial.nextCursor, 1, context);
    expect(retryContinuation.nextCursor).toBe(firstContinuation.nextCursor);
    expect(retryContinuation.changes.map(change => change.changeId))
      .toEqual(firstContinuation.changes.map(change => change.changeId));
    const count = await db.prepare(
      "SELECT COUNT(*) AS count FROM sync_cursors WHERE workspace_id = ? AND device_id = ?",
    ).bind(workspaceId, deviceId).first<{ count: number }>();
    expect(Number(count?.count)).toBe(2);
  });

  it("fails closed when synthetic mode is disabled or workspace/device is unavailable", async () => {
    await expect(readPullPage(db, undefined, 10, {
      ...context,
      pilotMode: "production",
    })).rejects.toBeInstanceOf(PullPilotModeDisabledError);

    await db.prepare("UPDATE devices SET status = 'revoked' WHERE id = ?")
      .bind(deviceId).run();
    await expect(readPullPage(db, undefined, 10, context))
      .rejects.toBeInstanceOf(PullWorkspaceUnavailableError);
  });
});
