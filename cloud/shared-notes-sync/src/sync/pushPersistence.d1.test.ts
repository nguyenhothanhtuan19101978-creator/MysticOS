import { env } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vitest";
import type { PushOperation } from "./operationContract";
import {
  persistPushBatch,
  PushPilotModeDisabledError,
  InvalidPushBatchError,
  type PushD1Database,
} from "./pushPersistence";

interface SeedStatement {
  bind(...values: unknown[]): SeedStatement;
  run(): Promise<unknown>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
}

interface TestDatabase extends PushD1Database {
  prepare(query: string): SeedStatement;
}

const db = (env as unknown as { DB: TestDatabase }).DB;
const workspaceId = "123e4567-e89b-42d3-a456-426614174010";
const deviceId = "123e4567-e89b-42d3-a456-426614174000";
const noteId = "223e4567-e89b-42d3-a456-426614174020";
const fixedNow = "2026-11-19T05:00:00.000Z";
const context = { workspaceId, deviceId, now: fixedNow, pilotMode: "synthetic" };

function operation(
  kind: PushOperation["operation"],
  overrides: Partial<PushOperation> = {},
): PushOperation {
  const operationId = crypto.randomUUID();
  const base: PushOperation = {
    operationId,
    schemaVersion: 1,
    workspaceId,
    deviceId,
    entityType: "note",
    entityId: noteId,
    operation: kind,
    baseVersion: kind === "CREATE" ? null : 1,
    createdAt: fixedNow,
    payload: kind === "CREATE"
      ? { kind: "CREATE", note: { id: noteId, title: "Synthetic note", content: "Initial fixture" } }
      : kind === "UPDATE"
        ? { kind: "UPDATE", changes: { content: "Updated fixture" } }
        : kind === "DELETE"
          ? { kind: "DELETE", deletedAt: fixedNow }
          : { kind: "RESTORE" },
  };
  return { ...base, ...overrides };
}

async function seedWorkspace(): Promise<void> {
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

  await db.prepare(
    `INSERT INTO devices (
      id, workspace_id, status, role, signing_public_jwk, ecdh_public_jwk,
      signing_key_id, ecdh_key_id, created_at, approved_at
    ) VALUES (?, ?, 'approved', 'admin', '{}', '{}', 'signing-key-1', 'ecdh-key-1', ?, ?)`,
  ).bind(deviceId, workspaceId, fixedNow, fixedNow).run();
}

async function push(op: PushOperation) {
  return persistPushBatch(db, {
    schemaVersion: 1,
    workspaceId,
    operations: [op],
  }, context);
}

describe("synthetic Push persistence against local D1 runtime", () => {
  beforeEach(seedWorkspace);


  it("enforces the synthetic discriminator at the D1 table boundary", async () => {
    const e2eeOrUnknownPayload = JSON.stringify({
      schemaVersion: 1,
      protection: "e2ee-v1",
      title: "not accepted",
      content: "not accepted",
    });
    await expect(db.prepare(
      `INSERT INTO notes (
        workspace_id, id, version, synthetic_payload_json, deleted_at,
        last_modified_by_device_id, last_operation_id, created_at, updated_at
      ) VALUES (?, ?, 1, ?, NULL, ?, 'manual-test', ?, ?)`,
    ).bind(workspaceId, noteId, e2eeOrUnknownPayload, deviceId, fixedNow, fixedNow).run()).rejects.toBeDefined();
  });

  it("atomically accepts CREATE, stores the synthetic payload, and writes one change", async () => {
    const op = operation("CREATE");
    const [outcome] = await push(op);

    expect(outcome).toMatchObject({
      operationId: op.operationId,
      status: "accepted",
      serverVersion: 1,
    });
    expect(outcome?.changeCursor).toEqual(expect.any(String));

    const note = await db.prepare(
      "SELECT version, synthetic_payload_json, last_operation_id FROM notes WHERE workspace_id = ? AND id = ?",
    ).bind(workspaceId, noteId).first<{
      version: number;
      synthetic_payload_json: string;
      last_operation_id: string;
    }>();
    expect(note?.version).toBe(1);
    expect(JSON.parse(note!.synthetic_payload_json)).toEqual({
      schemaVersion: 1,
      protection: "synthetic-plaintext-v1",
      title: "Synthetic note",
      content: "Initial fixture",
    });
    expect(note?.last_operation_id).toBe(op.operationId);

    const counts = await db.prepare(
      "SELECT (SELECT COUNT(*) FROM operations) AS operations, (SELECT COUNT(*) FROM changes) AS changes",
    ).first<{ operations: number; changes: number }>();
    expect(Number(counts?.operations)).toBe(1);
    expect(Number(counts?.changes)).toBe(1);
  });

  it("replays the original outcome as duplicate without a second mutation", async () => {
    const op = operation("CREATE");
    const first = await push(op);
    const replay = await push(op);
    expect(first[0]?.status).toBe("accepted");
    expect(replay[0]?.status).toBe("duplicate");

    const row = await db.prepare(
      "SELECT version FROM notes WHERE workspace_id = ? AND id = ?",
    ).bind(workspaceId, noteId).first<{ version: number }>();
    const count = await db.prepare("SELECT COUNT(*) AS count FROM changes")
      .first<{ count: number }>();
    expect(row?.version).toBe(1);
    expect(Number(count?.count)).toBe(1);
  });

  it("treats property-order-only changes as the same JCS idempotent operation", async () => {
    const op = operation("CREATE");
    const first = await push(op);
    const reordered: PushOperation = {
      payload: {
        note: {
          content: (op.payload.note as { content: string }).content,
          title: (op.payload.note as { title: string }).title,
          id: (op.payload.note as { id: string }).id,
        },
        kind: "CREATE",
      },
      createdAt: op.createdAt,
      baseVersion: op.baseVersion,
      operation: op.operation,
      entityId: op.entityId,
      entityType: op.entityType,
      deviceId: op.deviceId,
      workspaceId: op.workspaceId,
      schemaVersion: op.schemaVersion,
      operationId: op.operationId,
    };
    const replay = await push(reordered);

    expect(first[0]?.status).toBe("accepted");
    expect(replay[0]?.status).toBe("duplicate");
    const counts = await db.prepare(
      "SELECT (SELECT COUNT(*) FROM notes) AS notes, (SELECT COUNT(*) FROM operations) AS operations, (SELECT COUNT(*) FROM changes) AS changes",
    ).first<{ notes: number; operations: number; changes: number }>();
    expect(Number(counts?.notes)).toBe(1);
    expect(Number(counts?.operations)).toBe(1);
    expect(Number(counts?.changes)).toBe(1);
  });

  it("rejects reuse of an operation ID with a different canonical payload", async () => {
    const op = operation("CREATE");
    await push(op);
    const changed = {
      ...op,
      payload: { kind: "CREATE", note: { id: noteId, title: "Different", content: "Different" } },
    } as PushOperation;
    await expect(push(changed)).rejects.toMatchObject({ name: "IdempotencyKeyReuseError" });
  });

  it("increments the version and updates the synthetic payload on UPDATE", async () => {
    await push(operation("CREATE"));
    const update = operation("UPDATE", {
      baseVersion: 1,
      payload: { kind: "UPDATE", changes: { title: "Renamed", content: "Changed" } },
    });
    const [outcome] = await push(update);
    expect(outcome).toMatchObject({ status: "accepted", serverVersion: 2 });

    const row = await db.prepare(
      "SELECT version, synthetic_payload_json FROM notes WHERE workspace_id = ? AND id = ?",
    ).bind(workspaceId, noteId).first<{ version: number; synthetic_payload_json: string }>();
    expect(row?.version).toBe(2);
    expect(JSON.parse(row!.synthetic_payload_json)).toMatchObject({
      title: "Renamed",
      content: "Changed",
      protection: "synthetic-plaintext-v1",
    });
  });

  it("preserves both snapshots on a stale base-version conflict without mutating the note", async () => {
    await push(operation("CREATE"));
    const stale = operation("UPDATE", {
      baseVersion: 4,
      payload: { kind: "UPDATE", changes: { content: "Machine 2 candidate" } },
    });
    const [outcome] = await push(stale);
    expect(outcome?.status).toBe("conflict");
    expect(outcome?.conflict).toMatchObject({
      expectedBaseVersion: 4,
      actualServerVersion: 1,
      hubSnapshot: { version: 1, content: "Initial fixture" },
      submittedCandidate: {
        operation: "UPDATE",
        payload: { changes: { content: "Machine 2 candidate" } },
      },
    });

    const row = await db.prepare(
      "SELECT version FROM notes WHERE workspace_id = ? AND id = ?",
    ).bind(workspaceId, noteId).first<{ version: number }>();
    const counts = await db.prepare(
      "SELECT (SELECT COUNT(*) FROM changes) AS changes, (SELECT COUNT(*) FROM conflicts) AS conflicts",
    ).first<{ changes: number; conflicts: number }>();
    expect(row?.version).toBe(1);
    expect(Number(counts?.changes)).toBe(1);
    expect(Number(counts?.conflicts)).toBe(1);
  });

  it("applies DELETE and RESTORE as separate versioned mutations", async () => {
    await push(operation("CREATE"));
    const deleted = await push(operation("DELETE", { baseVersion: 1 }));
    expect(deleted[0]).toMatchObject({ status: "accepted", serverVersion: 2 });

    const deletedRow = await db.prepare(
      "SELECT version, deleted_at FROM notes WHERE workspace_id = ? AND id = ?",
    ).bind(workspaceId, noteId).first<{ version: number; deleted_at: string | null }>();
    expect(deletedRow?.version).toBe(2);
    expect(deletedRow?.deleted_at).toBe(fixedNow);

    const restored = await push(operation("RESTORE", { baseVersion: 2 }));
    expect(restored[0]).toMatchObject({ status: "accepted", serverVersion: 3 });
    const restoredRow = await db.prepare(
      "SELECT version, deleted_at FROM notes WHERE workspace_id = ? AND id = ?",
    ).bind(workspaceId, noteId).first<{ version: number; deleted_at: string | null }>();
    expect(restoredRow?.version).toBe(3);
    expect(restoredRow?.deleted_at).toBeNull();
  });

  it("rejects CREATE when a note ID is retained as a tombstone", async () => {
    await push(operation("CREATE"));
    await push(operation("DELETE", { baseVersion: 1 }));
    const second = operation("CREATE");
    const outcome = await push(second);
    expect(outcome[0]).toMatchObject({
      status: "rejected",
      error: { code: "NOTE_ALREADY_EXISTS" },
    });
  });



  it("rejects lone-surrogate strings before reserving an idempotency key", async () => {
    const invalid = operation("CREATE", {
      payload: {
        kind: "CREATE",
        note: { id: noteId, title: "Invalid \\uD800 title", content: "Synthetic fixture" },
      },
    });
    await expect(push(invalid)).rejects.toBeInstanceOf(InvalidPushBatchError);
    const count = await db.prepare("SELECT COUNT(*) AS count FROM operations")
      .first<{ count: number }>();
    expect(Number(count?.count)).toBe(0);
  });

  it("rejects invalid operation envelopes before reserving an idempotency key", async () => {
    const invalid = operation("CREATE", { workspaceId: "not-a-uuid" });
    await expect(push(invalid)).rejects.toBeInstanceOf(InvalidPushBatchError);
    const count = await db.prepare("SELECT COUNT(*) AS count FROM operations")
      .first<{ count: number }>();
    expect(Number(count?.count)).toBe(0);
  });

  it("fails closed unless the Worker explicitly runs in synthetic mode", async () => {
    await expect(persistPushBatch(db, {
      schemaVersion: 1,
      workspaceId,
      operations: [operation("CREATE")],
    }, { ...context, pilotMode: "production" })).rejects.toBeInstanceOf(PushPilotModeDisabledError);
    const count = await db.prepare("SELECT COUNT(*) AS count FROM operations")
      .first<{ count: number }>();
    expect(Number(count?.count)).toBe(0);
  });

  it("fails closed for a suspended workspace before creating an idempotency record", async () => {
    await db.prepare("UPDATE workspaces SET status = 'suspended' WHERE id = ?")
      .bind(workspaceId).run();
    await expect(push(operation("CREATE"))).rejects.toMatchObject({
      name: "PushWorkspaceUnavailableError",
    });
    const count = await db.prepare("SELECT COUNT(*) AS count FROM operations")
      .first<{ count: number }>();
    expect(Number(count?.count)).toBe(0);
  });
});
