import { env } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vitest";
import {
  issueDeviceChallenge,
  type ChallengeD1Database,
} from "../security/challengeStore";
import { canonicalizeDeviceRequest } from "../security/deviceRequestSignature";
import { handleProtectedSyncRequest, type SyncHttpDatabase } from "./httpHandlers";
interface TestStatement {
  bind(...values: unknown[]): TestStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<{ success: boolean; meta?: { changes?: number } }>;
  all<T = Record<string, unknown>>(): Promise<{ success: boolean; results?: T[] }>;
}

interface TestDatabase {
  prepare(query: string): TestStatement;
  batch(statements: TestStatement[]): Promise<Array<{ success: boolean; meta?: { changes?: number } }>>;
}

const rawDb = (env as unknown as { DB: TestDatabase }).DB;
const challengeDb = rawDb as unknown as ChallengeD1Database;
const workspaceId = "123e4567-e89b-42d3-a456-426614174010";
const deviceId = "123e4567-e89b-42d3-a456-426614174000";
const noteId = "223e4567-e89b-42d3-a456-426614174020";

function hex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, "0")).join("");
}

function base64url(bytes: ArrayBuffer): string {
  let binary = "";
  for (const byte of new Uint8Array(bytes)) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function seed(publicJwk: JsonWebKey): Promise<void> {
  await rawDb.prepare("DELETE FROM sync_cursors").run();
  await rawDb.prepare("DELETE FROM challenges").run();
  await rawDb.prepare("DELETE FROM conflicts").run();
  await rawDb.prepare("DELETE FROM changes").run();
  await rawDb.prepare("DELETE FROM operations").run();
  await rawDb.prepare("DELETE FROM notes").run();
  await rawDb.prepare("DELETE FROM devices").run();
  await rawDb.prepare("DELETE FROM workspaces").run();

  const now = new Date().toISOString();
  await rawDb.prepare(
    "INSERT INTO workspaces (id, schema_version, status, data_mode, created_at) VALUES (?, 1, 'active', 'synthetic-plaintext-v1', ?)",
  ).bind(workspaceId, now).run();
  await rawDb.prepare(
    `INSERT INTO devices (
      id, workspace_id, status, role, signing_public_jwk, ecdh_public_jwk,
      signing_key_id, ecdh_key_id, created_at, approved_at
    ) VALUES (?, ?, 'approved', 'admin', ?, '{}', 'signing-key', 'ecdh-key', ?, ?)`,
  ).bind(deviceId, workspaceId, JSON.stringify(publicJwk), now, now).run();
}

async function signedRequest(
  method: "POST" | "GET",
  pathAndQuery: string,
  bodyText: string | Uint8Array,
  privateKey: CryptoKey,
): Promise<Request> {
  const bodyBytes = typeof bodyText === "string" ? new TextEncoder().encode(bodyText) : bodyText;
  const bodyBuffer = bodyBytes.buffer.slice(
    bodyBytes.byteOffset,
    bodyBytes.byteOffset + bodyBytes.byteLength,
  ) as ArrayBuffer;
  const bodySha256Hex = hex(await crypto.subtle.digest("SHA-256", bodyBuffer));
  const timestampUnixSeconds = Math.floor(Date.now() / 1000);
  const challenge = await issueDeviceChallenge(challengeDb, {
    deviceId,
    method,
    pathAndQuery,
    bodySha256Hex,
  });
  const canonical = canonicalizeDeviceRequest({
    method,
    pathAndQuery,
    timestampUnixSeconds,
    challengeId: challenge.challengeId,
    nonceBase64Url: challenge.nonceBase64Url,
    bodySha256Hex,
  });
  const signature = base64url(await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    privateKey,
    new TextEncoder().encode(canonical),
  ));
  const headers = new Headers({
    "x-mysticos-device-id": deviceId,
    "x-mysticos-challenge-id": challenge.challengeId,
    "x-mysticos-timestamp": String(timestampUnixSeconds),
    "x-mysticos-nonce": challenge.nonceBase64Url,
    "x-mysticos-signature": signature,
  });
  if (method === "POST") headers.set("content-type", "application/json");
  return new Request(`https://hub.test${pathAndQuery}`, {
    method,
    headers,
    ...(method === "POST" ? { body: bodyBuffer } : {}),
  });
}

describe("protected Push/Pull HTTP handlers against local D1 runtime", () => {
  let privateKey: CryptoKey;
  let publicJwk: JsonWebKey;

  beforeEach(async () => {
    const pair = await crypto.subtle.generateKey(
      { name: "ECDSA", namedCurve: "P-256" },
      true,
      ["sign", "verify"],
    );
    privateKey = pair.privateKey;
    publicJwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
    await seed(publicJwk);
  });

  it("authenticates and persists a synthetic Push through the HTTP adapter", async () => {
    const createdAt = new Date().toISOString();
    const operationId = crypto.randomUUID();
    const body = JSON.stringify({
      schemaVersion: 1,
      workspaceId,
      operations: [{
        operationId,
        schemaVersion: 1,
        workspaceId,
        deviceId,
        entityType: "note",
        entityId: noteId,
        operation: "CREATE",
        baseVersion: null,
        createdAt,
        payload: {
          kind: "CREATE",
          note: { id: noteId, title: "Synthetic HTTP fixture", content: "No real data" },
        },
      }],
    });
    const request = await signedRequest("POST", "/v1/sync/push", body, privateKey);
    const response = await handleProtectedSyncRequest(request, {
      DB: rawDb as unknown as SyncHttpDatabase,
      PILOT_MODE: "synthetic",
    });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      schemaVersion: 1,
      results: [{ operationId, status: "accepted", serverVersion: 1 }],
    });
    const stored = await rawDb.prepare(
      "SELECT version FROM notes WHERE workspace_id = ? AND id = ?",
    ).bind(workspaceId, noteId).first<{ version: number }>();
    expect(Number(stored?.version)).toBe(1);
  });

  it("authenticates Pull and returns the bounded page with effective limit metadata", async () => {
    const createdAt = new Date().toISOString();
    const operationId = crypto.randomUUID();
    const body = {
      schemaVersion: 1,
      workspaceId,
      operations: [{
        operationId,
        schemaVersion: 1,
        workspaceId,
        deviceId,
        entityType: "note",
        entityId: noteId,
        operation: "CREATE",
        baseVersion: null,
        createdAt,
        payload: {
          kind: "CREATE",
          note: { id: noteId, title: "Pull fixture", content: "Synthetic only" },
        },
      }],
    };
    const pushRequest = await signedRequest("POST", "/v1/sync/push", JSON.stringify(body), privateKey);
    const pushResponse = await handleProtectedSyncRequest(pushRequest, {
      DB: rawDb as unknown as SyncHttpDatabase,
      PILOT_MODE: "synthetic",
    });
    expect(pushResponse.status).toBe(200);

    const pullRequest = await signedRequest("GET", "/v1/sync/pull?limit=10", "", privateKey);
    const pullResponse = await handleProtectedSyncRequest(pullRequest, {
      DB: rawDb as unknown as SyncHttpDatabase,
      PILOT_MODE: "synthetic",
    });
    expect(pullResponse.status).toBe(200);
    await expect(pullResponse.json()).resolves.toMatchObject({
      schemaVersion: 1,
      limit: 10,
      hasMore: false,
      changes: [{
        operation: "CREATE",
        serverVersion: 1,
        snapshot: { id: noteId, title: "Pull fixture", content: "Synthetic only" },
      }],
    });
  });


  it("returns durable per-operation outcomes for a mixed accepted/conflict Push batch", async () => {
    const createdAt = new Date().toISOString();
    const createOperationId = crypto.randomUUID();
    const createBody = JSON.stringify({
      schemaVersion: 1,
      workspaceId,
      operations: [{
        operationId: createOperationId,
        schemaVersion: 1,
        workspaceId,
        deviceId,
        entityType: "note",
        entityId: noteId,
        operation: "CREATE",
        baseVersion: null,
        createdAt,
        payload: {
          kind: "CREATE",
          note: { id: noteId, title: "Initial", content: "Synthetic fixture" },
        },
      }],
    });
    const createRequest = await signedRequest("POST", "/v1/sync/push", createBody, privateKey);
    const createResponse = await handleProtectedSyncRequest(createRequest, {
      DB: rawDb as unknown as SyncHttpDatabase,
      PILOT_MODE: "synthetic",
    });
    expect(createResponse.status).toBe(200);

    const acceptedId = crypto.randomUUID();
    const conflictId = crypto.randomUUID();
    const batchBody = JSON.stringify({
      schemaVersion: 1,
      workspaceId,
      operations: [
        {
          operationId: acceptedId,
          schemaVersion: 1,
          workspaceId,
          deviceId,
          entityType: "note",
          entityId: noteId,
          operation: "UPDATE",
          baseVersion: 1,
          createdAt: new Date(Date.now() + 1).toISOString(),
          payload: { kind: "UPDATE", changes: { title: "Accepted update" } },
        },
        {
          operationId: conflictId,
          schemaVersion: 1,
          workspaceId,
          deviceId,
          entityType: "note",
          entityId: noteId,
          operation: "UPDATE",
          baseVersion: 1,
          createdAt: new Date(Date.now() + 2).toISOString(),
          payload: { kind: "UPDATE", changes: { content: "Stale candidate" } },
        },
      ],
    });
    const request = await signedRequest("POST", "/v1/sync/push", batchBody, privateKey);
    const response = await handleProtectedSyncRequest(request, {
      DB: rawDb as unknown as SyncHttpDatabase,
      PILOT_MODE: "synthetic",
    });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      schemaVersion: 1,
      results: [
        { operationId: acceptedId, status: "accepted", serverVersion: 2 },
        {
          operationId: conflictId,
          status: "conflict",
          conflict: {
            expectedBaseVersion: 1,
            actualServerVersion: 2,
            hubSnapshot: { title: "Accepted update", version: 2 },
            submittedCandidate: {
              operation: "UPDATE",
              payload: { kind: "UPDATE", changes: { content: "Stale candidate" } },
            },
          },
        },
      ],
    });

    const stored = await rawDb.prepare(
      "SELECT version, json_extract(synthetic_payload_json, '$.title') AS title FROM notes WHERE workspace_id = ? AND id = ?",
    ).bind(workspaceId, noteId).first<{ version: number; title: string }>();
    expect(Number(stored?.version)).toBe(2);
    expect(stored?.title).toBe("Accepted update");
  });

  it("rejects an operation ID reused with a different signed payload", async () => {
    const createdAt = new Date().toISOString();
    const operationId = crypto.randomUUID();
    const makeBody = (title: string) => JSON.stringify({
      schemaVersion: 1,
      workspaceId,
      operations: [{
        operationId,
        schemaVersion: 1,
        workspaceId,
        deviceId,
        entityType: "note",
        entityId: noteId,
        operation: "CREATE",
        baseVersion: null,
        createdAt,
        payload: { kind: "CREATE", note: { id: noteId, title, content: "Fixture" } },
      }],
    });

    const first = await signedRequest("POST", "/v1/sync/push", makeBody("First"), privateKey);
    const firstResponse = await handleProtectedSyncRequest(first, { DB: rawDb as unknown as SyncHttpDatabase, PILOT_MODE: "synthetic" });
    expect(firstResponse.status).toBe(200);

    const reused = await signedRequest("POST", "/v1/sync/push", makeBody("Different"), privateKey);
    const reusedResponse = await handleProtectedSyncRequest(reused, { DB: rawDb as unknown as SyncHttpDatabase, PILOT_MODE: "synthetic" });
    expect(reusedResponse.status).toBe(409);
    await expect(reusedResponse.json()).resolves.toMatchObject({
      error: { code: "IDEMPOTENCY_KEY_REUSE", retryable: false },
    });
  });

  it("rejects duplicate JSON keys before any Push application data is mutated", async () => {
    const createdAt = new Date().toISOString();
    const operationId = crypto.randomUUID();
    const validBody = JSON.stringify({
      schemaVersion: 1,
      workspaceId,
      operations: [{
        operationId,
        schemaVersion: 1,
        workspaceId,
        deviceId,
        entityType: "note",
        entityId: noteId,
        operation: "CREATE",
        baseVersion: null,
        createdAt,
        payload: {
          kind: "CREATE",
          note: { id: noteId, title: "Must not persist", content: "Duplicate-key fixture" },
        },
      }],
    });

    const duplicateTopLevelKey = validBody.replace(
      `"workspaceId":"${workspaceId}",`,
      `"workspaceId":"${workspaceId}","workspaceId":"${workspaceId}",`,
    );
    const duplicateNestedKey = validBody.replace(
      `"deviceId":"${deviceId}",`,
      `"deviceId":"${deviceId}","deviceId":"${deviceId}",`,
    );
    const escapedEquivalentKey = validBody.replace(
      `"workspaceId":"${workspaceId}",`,
      `"workspaceId":"${workspaceId}","\\u0077orkspaceId":"${workspaceId}",`,
    );

    const malformedUtf8 = new Uint8Array([0x7b, 0x22, 0x61, 0x22, 0x3a, 0xff, 0x7d]);
    const invalidBodies: Array<string | Uint8Array> = [
      duplicateTopLevelKey,
      duplicateNestedKey,
      escapedEquivalentKey,
      validBody + " trailing",
      malformedUtf8,
    ];

    for (const body of invalidBodies) {
      const request = await signedRequest("POST", "/v1/sync/push", body, privateKey);
      const response = await handleProtectedSyncRequest(request, {
        DB: rawDb as unknown as SyncHttpDatabase,
        PILOT_MODE: "synthetic",
      });

      expect(response.status).toBe(400);
      await expect(response.json()).resolves.toMatchObject({
        error: { code: "VALIDATION_FAILED", retryable: false },
      });
    }

    const applicationRows = await rawDb.prepare(
      `SELECT
        (SELECT COUNT(*) FROM notes) AS notes_count,
        (SELECT COUNT(*) FROM operations) AS operations_count,
        (SELECT COUNT(*) FROM changes) AS changes_count,
        (SELECT COUNT(*) FROM conflicts) AS conflicts_count`,
    ).first<{
      notes_count: number;
      operations_count: number;
      changes_count: number;
      conflicts_count: number;
    }>();

    expect(applicationRows).toMatchObject({
      notes_count: 0,
      operations_count: 0,
      changes_count: 0,
      conflicts_count: 0,
    });
  });


  it("returns CURSOR_INVALID for an unknown cursor without mutating sync state", async () => {
    const before = await rawDb.prepare(
      `SELECT
        (SELECT COUNT(*) FROM sync_cursors) AS cursors_count,
        (SELECT COUNT(*) FROM notes) AS notes_count,
        (SELECT COUNT(*) FROM operations) AS operations_count,
        (SELECT COUNT(*) FROM changes) AS changes_count,
        (SELECT COUNT(*) FROM conflicts) AS conflicts_count`,
    ).first<{
      cursors_count: number;
      notes_count: number;
      operations_count: number;
      changes_count: number;
      conflicts_count: number;
    }>();

    const request = await signedRequest(
      "GET",
      `/v1/sync/pull?cursor=${"x".repeat(36)}`,
      "",
      privateKey,
    );
    const response = await handleProtectedSyncRequest(request, {
      DB: rawDb as unknown as SyncHttpDatabase,
      PILOT_MODE: "synthetic",
    });

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({
      error: { code: "CURSOR_INVALID", retryable: false },
    });

    const after = await rawDb.prepare(
      `SELECT
        (SELECT COUNT(*) FROM sync_cursors) AS cursors_count,
        (SELECT COUNT(*) FROM notes) AS notes_count,
        (SELECT COUNT(*) FROM operations) AS operations_count,
        (SELECT COUNT(*) FROM changes) AS changes_count,
        (SELECT COUNT(*) FROM conflicts) AS conflicts_count`,
    ).first<{
      cursors_count: number;
      notes_count: number;
      operations_count: number;
      changes_count: number;
      conflicts_count: number;
    }>();

    expect(after).toEqual(before);
  });

});
