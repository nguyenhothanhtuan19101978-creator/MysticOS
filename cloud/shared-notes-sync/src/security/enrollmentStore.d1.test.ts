import { env } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vitest";
import {
  commitBootstrapEnrollment,
  commitPairEnrollment,
  claimEnrollmentSigningJob,
  completeEnrollmentSigningJob,
  getEnrollmentSigningJob,
  requeueEnrollmentSigningJob,
  EnrollmentCapabilityRejectedError,
  EnrollmentIdempotencyConflictError,
  type BootstrapEnrollmentCommitInput,
  type EnrollmentD1Database,
  type EnrollmentD1Statement,
  type EnrollmentDeviceInput,
  type PairEnrollmentCommitInput,
} from "./enrollmentStore";

interface TestStatement extends EnrollmentD1Statement {
  run(): Promise<{ success: boolean; meta?: { changes?: number } }>;
}
interface TestDatabase extends EnrollmentD1Database {
  prepare(query: string): TestStatement;
  batch(statements: EnrollmentD1Statement[]): Promise<unknown[]>;
}

const db = (env as unknown as { DB: TestDatabase }).DB;
const workspaceId = "123e4567-e89b-42d3-a456-426614174010";
const adminDeviceId = "123e4567-e89b-42d3-a456-426614174000";
const fixedNow = "2026-11-20T06:00:00.000Z";
const tokenHash = "a".repeat(64);
const pairingCodeHash = "b".repeat(64);
const pairingNonceHash = "c".repeat(64);

function hex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, "0")).join("");
}

async function makeDevice(deviceId = crypto.randomUUID()): Promise<EnrollmentDeviceInput> {
  const signing = await crypto.subtle.generateKey(
    { name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"],
  ) as CryptoKeyPair;
  const ecdh = await crypto.subtle.generateKey(
    { name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"],
  ) as CryptoKeyPair;
  const signingExport = await crypto.subtle.exportKey("jwk", signing.publicKey);
  const ecdhExport = await crypto.subtle.exportKey("jwk", ecdh.publicKey);
  const signingPublicJwk = {
    kty: "EC" as const, crv: "P-256" as const, x: signingExport.x!, y: signingExport.y!,
  };
  const ecdhPublicJwk = {
    kty: "EC" as const, crv: "P-256" as const, x: ecdhExport.x!, y: ecdhExport.y!,
  };
  const fingerprint = hex(await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(JSON.stringify([signingPublicJwk, ecdhPublicJwk])),
  ));
  return {
    deviceId,
    deviceLabel: "  Machine 2  ",
    signingKeyId: crypto.randomUUID(),
    signingPublicJwk,
    ecdhKeyId: crypto.randomUUID(),
    ecdhPublicJwk,
    fingerprintSha256: fingerprint,
  };
}

function responsePayload(
  kind: "bootstrap" | "pair",
  requestId: string,
  requestHash: string,
  targetWorkspaceId: string,
  device: EnrollmentDeviceInput,
): Record<string, unknown> {
  return {
    schemaVersion: 1,
    requestId,
    requestHash,
    hubKeyId: "55555555-5555-4555-8555-555555555555",
    status: kind === "bootstrap" ? "approved" : "pending",
    deviceId: device.deviceId,
    workspaceId: targetWorkspaceId,
    signingKeyId: device.signingKeyId,
    ecdhKeyId: device.ecdhKeyId,
    fingerprintSha256: device.fingerprintSha256,
    committedAt: fixedNow,
    ...(kind === "bootstrap" ? { approvalReceiptId: crypto.randomUUID() } : {}),
  };
}

async function clearState(): Promise<void> {
  // The production table is append-only. The isolated D1 test harness resets
  // fixtures by temporarily removing only the no-delete guard.
  await db.prepare("DROP TRIGGER IF EXISTS trg_enrollment_signing_job_no_delete").run();
  await db.prepare("DELETE FROM enrollment_signing_jobs").run();
  await db.prepare(
    `CREATE TRIGGER trg_enrollment_signing_job_no_delete
     BEFORE DELETE ON enrollment_signing_jobs
     BEGIN SELECT RAISE(ABORT, 'enrollment signing jobs are append-only'); END`,
  ).run();
  await db.prepare("DELETE FROM device_pairing_sessions").run();
  await db.prepare("DELETE FROM workspace_bootstrap_tokens").run();
  await db.prepare("DELETE FROM device_enrollment_requests").run();
  await db.prepare("DELETE FROM challenges").run();
  await db.prepare("DELETE FROM conflicts").run();
  await db.prepare("DELETE FROM changes").run();
  await db.prepare("DELETE FROM operations").run();
  await db.prepare("DELETE FROM notes").run();
  await db.prepare("DELETE FROM devices").run();
  await db.prepare("DELETE FROM workspaces").run();
}

async function seedEmpty(): Promise<void> {
  await clearState();
}

async function seedBase(): Promise<void> {
  await clearState();
  await db.prepare(
    "INSERT INTO workspaces (id, schema_version, status, data_mode, created_at) VALUES (?, 1, 'active', 'synthetic-plaintext-v1', ?)",
  ).bind(workspaceId, fixedNow).run();
  await db.prepare(
    `INSERT INTO devices (
      id, workspace_id, status, role, signing_public_jwk, ecdh_public_jwk,
      signing_key_id, ecdh_key_id, created_at, approved_at
    ) VALUES (?, ?, 'approved', 'admin', '{}', '{}', ?, ?, ?, ?)`,
  ).bind(
    adminDeviceId, workspaceId, crypto.randomUUID(), crypto.randomUUID(), fixedNow, fixedNow,
  ).run();
}

async function seedBootstrapToken(expiresAt = "2026-11-20T06:15:00.000Z"): Promise<void> {
  await db.prepare(
    "INSERT INTO workspace_bootstrap_tokens (token_hash, expires_at, created_at) VALUES (?, ?, ?)",
  ).bind(tokenHash, expiresAt, fixedNow).run();
}

async function seedPairingSession(
  sessionId = crypto.randomUUID(),
  expiresAt = "2026-11-20T06:10:00.000Z",
  codeHash = pairingCodeHash,
  nonceHash = pairingNonceHash,
): Promise<string> {
  await db.prepare(
    `INSERT INTO device_pairing_sessions (
      session_id, workspace_id, creator_device_id, code_hash, nonce_hash,
      status, expires_at, created_at
    ) VALUES (?, ?, ?, ?, ?, 'open', ?, ?)`,
  ).bind(
    sessionId, workspaceId, adminDeviceId, codeHash, nonceHash, expiresAt, fixedNow,
  ).run();
  return sessionId;
}

async function bootstrapInput(overrides: Partial<BootstrapEnrollmentCommitInput> = {}): Promise<BootstrapEnrollmentCommitInput> {
  const device = overrides.device ?? await makeDevice();
  const requestId = overrides.requestId ?? crypto.randomUUID();
  const requestHash = overrides.requestHash ?? "d".repeat(64);
  const targetWorkspaceId = overrides.workspaceId ?? crypto.randomUUID();
  return {
    requestId,
    requestHash,
    tokenHash,
    workspaceId: targetWorkspaceId,
    device,
    responsePayload: responsePayload("bootstrap", requestId, requestHash, targetWorkspaceId, device),
    now: fixedNow,
    ...overrides,
  };
}

async function pairInput(
  pairingSessionId: string,
  overrides: Partial<PairEnrollmentCommitInput> = {},
): Promise<PairEnrollmentCommitInput> {
  const device = overrides.device ?? await makeDevice();
  const requestId = overrides.requestId ?? crypto.randomUUID();
  const requestHash = overrides.requestHash ?? "e".repeat(64);
  return {
    requestId,
    requestHash,
    pairingSessionId,
    pairingCodeHash,
    pairingNonceHash,
    workspaceId,
    device,
    responsePayload: responsePayload("pair", requestId, requestHash, workspaceId, device),
    now: fixedNow,
    ...overrides,
  };
}

describe("durable enrollment idempotency against local D1 runtime", () => {
  beforeEach(seedBase);

  it("consumes a bootstrap token and creates one approved workspace/device atomically", async () => {
    await seedEmpty();
    await seedBootstrapToken();
    const input = await bootstrapInput();
    const first = await commitBootstrapEnrollment(db, input);
    const replay = await commitBootstrapEnrollment(db, input);

    expect(first).toMatchObject({
      kind: "bootstrap", requestId: input.requestId, requestHash: input.requestHash,
      workspaceId: input.workspaceId, deviceId: input.device.deviceId, replayed: false,
    });
    expect(replay).toMatchObject({ ...first, replayed: true });
    expect(replay.responsePayload).toEqual(first.responsePayload);

    const counts = await db.prepare(
      `SELECT
        (SELECT COUNT(*) FROM workspaces WHERE id = ?) AS workspaces,
        (SELECT COUNT(*) FROM devices WHERE id = ?) AS devices,
        (SELECT COUNT(*) FROM device_enrollment_requests WHERE request_id = ?) AS requests,
        (SELECT COUNT(*) FROM workspace_bootstrap_tokens WHERE token_hash = ? AND consumed_at IS NOT NULL) AS consumed`,
    ).bind(input.workspaceId, input.device.deviceId, input.requestId, tokenHash)
      .first<{ workspaces: number; devices: number; requests: number; consumed: number }>();
    expect(Number(counts?.workspaces)).toBe(1);
    expect(Number(counts?.devices)).toBe(1);
    expect(Number(counts?.requests)).toBe(1);
    expect(Number(counts?.consumed)).toBe(1);

    const storedDevice = await db.prepare(
      "SELECT status, device_label, fingerprint_sha256 FROM devices WHERE id = ?",
    ).bind(input.device.deviceId).first<{ status: string; device_label: string; fingerprint_sha256: string }>();
    expect(storedDevice).toMatchObject({
      status: "approved", device_label: "Machine 2", fingerprint_sha256: input.device.fingerprintSha256,
    });
  });

  it("returns one stored result to concurrent retries with the same bootstrap request ID and hash", async () => {
    await seedEmpty();
    await seedBootstrapToken();
    const input = await bootstrapInput();
    const results = await Promise.all([
      commitBootstrapEnrollment(db, input),
      commitBootstrapEnrollment(db, input),
    ]);

    expect(results.map(result => result.replayed).sort()).toEqual([false, true]);
    expect(results[0].responsePayload).toEqual(results[1].responsePayload);
    expect(results[0].signingJobId).toBe(results[1].signingJobId);
    const counts = await db.prepare(
      `SELECT
        (SELECT COUNT(*) FROM enrollment_signing_jobs WHERE request_id = ?) AS signing_jobs,
        (SELECT COUNT(*) FROM workspaces) AS workspaces,
        (SELECT COUNT(*) FROM devices WHERE id = ?) AS devices,
        (SELECT COUNT(*) FROM device_enrollment_requests WHERE request_id = ?) AS requests`,
    ).bind(input.requestId, input.device.deviceId, input.requestId)
      .first<{ signing_jobs: number; workspaces: number; devices: number; requests: number }>();
    expect(Number(counts?.signing_jobs)).toBe(1);
    expect(Number(counts?.workspaces)).toBe(1);
    expect(Number(counts?.devices)).toBe(1);
    expect(Number(counts?.requests)).toBe(1);
  });

  it("rejects a changed canonical hash for an existing bootstrap request ID", async () => {
    await seedEmpty();
    await seedBootstrapToken();
    const original = await bootstrapInput();
    await commitBootstrapEnrollment(db, original);
    const changedHash = "f".repeat(64);
    const changed = await bootstrapInput({
      ...original,
      requestHash: changedHash,
      responsePayload: responsePayload("bootstrap", original.requestId, changedHash, original.workspaceId, original.device),
    });
    await expect(commitBootstrapEnrollment(db, changed))
      .rejects.toBeInstanceOf(EnrollmentIdempotencyConflictError);
  });

  it("does not bootstrap a second workspace even with a fresh capability", async () => {
    const replacementTokenHash = "f".repeat(64);
    await db.prepare(
      "INSERT INTO workspace_bootstrap_tokens (token_hash, expires_at, created_at) VALUES (?, ?, ?)",
    ).bind(replacementTokenHash, "2026-11-20T06:15:00.000Z", fixedNow).run();
    const input = await bootstrapInput({ tokenHash: replacementTokenHash });
    await expect(commitBootstrapEnrollment(db, input))
      .rejects.toBeInstanceOf(EnrollmentCapabilityRejectedError);
    const state = await db.prepare(
      `SELECT
        (SELECT COUNT(*) FROM workspaces) AS workspaces,
        (SELECT COUNT(*) FROM workspace_bootstrap_tokens WHERE token_hash = ? AND consumed_at IS NOT NULL) AS consumed`,
    ).bind(replacementTokenHash).first<{ workspaces: number; consumed: number }>();
    expect(Number(state?.workspaces)).toBe(1);
    expect(Number(state?.consumed)).toBe(0);
  });

  it("does not let a second request consume an already-used bootstrap token", async () => {
    await seedEmpty();
    await seedBootstrapToken();
    const first = await bootstrapInput();
    await commitBootstrapEnrollment(db, first);
    const second = await bootstrapInput();
    await expect(commitBootstrapEnrollment(db, second))
      .rejects.toBeInstanceOf(EnrollmentCapabilityRejectedError);

    const count = await db.prepare("SELECT COUNT(*) AS count FROM workspaces")
      .first<{ count: number }>();
    expect(Number(count?.count)).toBe(1);
  });

  it("rejects an expired bootstrap token without creating enrollment state", async () => {
    await seedEmpty();
    await seedBootstrapToken("2026-11-20T05:59:59.999Z");
    const input = await bootstrapInput();
    await expect(commitBootstrapEnrollment(db, input))
      .rejects.toBeInstanceOf(EnrollmentCapabilityRejectedError);
    const count = await db.prepare(
      `SELECT
        (SELECT COUNT(*) FROM workspace_bootstrap_tokens WHERE consumed_at IS NOT NULL) AS consumed,
        (SELECT COUNT(*) FROM device_enrollment_requests) AS requests,
        (SELECT COUNT(*) FROM workspaces) AS workspaces`,
    ).first<{ consumed: number; requests: number; workspaces: number }>();
    expect(Number(count?.consumed)).toBe(0);
    expect(Number(count?.requests)).toBe(0);
    expect(Number(count?.workspaces)).toBe(0);
  });

  it("rolls back the token claim and request row when device insertion fails", async () => {
    await seedEmpty();
    await seedBootstrapToken();
    const input = await bootstrapInput();
    await db.prepare(
      `CREATE TRIGGER test_abort_enrollment_device
       BEFORE INSERT ON devices WHEN NEW.id = '${input.device.deviceId}'
       BEGIN SELECT RAISE(ABORT, 'injected test failure'); END`,
    ).run();
    try {
      await expect(commitBootstrapEnrollment(db, input)).rejects.toBeDefined();
    } finally {
      await db.prepare("DROP TRIGGER test_abort_enrollment_device").run();
    }

    const state = await db.prepare(
      `SELECT
        (SELECT COUNT(*) FROM workspace_bootstrap_tokens WHERE token_hash = ? AND consumed_at IS NOT NULL) AS consumed,
        (SELECT COUNT(*) FROM device_enrollment_requests WHERE request_id = ?) AS requests,
        (SELECT COUNT(*) FROM workspaces WHERE id = ?) AS workspaces`,
    ).bind(tokenHash, input.requestId, input.workspaceId)
      .first<{ consumed: number; requests: number; workspaces: number }>();
    expect(Number(state?.consumed)).toBe(0);
    expect(Number(state?.requests)).toBe(0);
    expect(Number(state?.workspaces)).toBe(0);
  });

  it("rejects persistence of raw capabilities or signatures in the response payload", async () => {
    await seedEmpty();
    await seedBootstrapToken();
    const input = await bootstrapInput({
      responsePayload: {
        schemaVersion: 1,
        requestId: "11111111-1111-4111-8111-111111111111",
        requestHash: "d".repeat(64),
        workspaceId: crypto.randomUUID(),
        deviceId: crypto.randomUUID(),
        status: "approved",
        signature: "must-not-persist",
      },
    });
    await expect(commitBootstrapEnrollment(db, input)).rejects.toThrow(/must not persist/);
    const count = await db.prepare("SELECT COUNT(*) AS count FROM workspace_bootstrap_tokens WHERE consumed_at IS NOT NULL")
      .first<{ count: number }>();
    expect(Number(count?.count)).toBe(0);
  });

  it("rejects unrecognized authority claims from the persisted response payload", async () => {
    await seedEmpty();
    await seedBootstrapToken();
    const base = await bootstrapInput();
    const input = await bootstrapInput({
      ...base,
      responsePayload: { ...base.responsePayload, role: "owner", isSuperAdmin: true },
    });

    await expect(commitBootstrapEnrollment(db, input))
      .rejects.toThrow(/exact public claims schema/);
    const counts = await db.prepare(
      `SELECT
        (SELECT COUNT(*) FROM workspace_bootstrap_tokens WHERE consumed_at IS NOT NULL) AS consumed,
        (SELECT COUNT(*) FROM device_enrollment_requests) AS requests,
        (SELECT COUNT(*) FROM workspaces) AS workspaces`,
    ).first<{ consumed: number; requests: number; workspaces: number }>();
    expect(Number(counts?.consumed)).toBe(0);
    expect(Number(counts?.requests)).toBe(0);
    expect(Number(counts?.workspaces)).toBe(0);
  });

  it("claims one pairing session and creates a pending device, then replays the stored claims", async () => {
    const sessionId = await seedPairingSession();
    const input = await pairInput(sessionId);
    const first = await commitPairEnrollment(db, input);
    const replay = await commitPairEnrollment(db, input);

    expect(first).toMatchObject({
      kind: "pair", requestId: input.requestId, requestHash: input.requestHash,
      workspaceId, deviceId: input.device.deviceId, replayed: false,
    });
    expect(replay).toMatchObject({ ...first, replayed: true });

    const session = await db.prepare(
      "SELECT status, claimed_device_id, request_id, fingerprint_sha256 FROM device_pairing_sessions WHERE session_id = ?",
    ).bind(sessionId).first<{
      status: string; claimed_device_id: string; request_id: string; fingerprint_sha256: string;
    }>();
    expect(session).toMatchObject({
      status: "claimed",
      claimed_device_id: input.device.deviceId,
      request_id: input.requestId,
      fingerprint_sha256: input.device.fingerprintSha256,
    });
    const pending = await db.prepare("SELECT status FROM devices WHERE id = ?")
      .bind(input.device.deviceId).first<{ status: string }>();
    expect(pending?.status).toBe("pending");
  });

  it("returns one stored result to concurrent retries with the same pair request ID and hash", async () => {
    const sessionId = await seedPairingSession();
    const input = await pairInput(sessionId);
    const results = await Promise.all([
      commitPairEnrollment(db, input),
      commitPairEnrollment(db, input),
    ]);

    expect(results.map(result => result.replayed).sort()).toEqual([false, true]);
    expect(results[0].responsePayload).toEqual(results[1].responsePayload);
    expect(results[0].signingJobId).toBe(results[1].signingJobId);
    const counts = await db.prepare(
      `SELECT
        (SELECT COUNT(*) FROM enrollment_signing_jobs WHERE request_id = ?) AS signing_jobs,
        (SELECT COUNT(*) FROM device_pairing_sessions WHERE session_id = ? AND status = 'claimed') AS claimed,
        (SELECT COUNT(*) FROM devices WHERE id = ? AND status = 'pending') AS pending,
        (SELECT COUNT(*) FROM device_enrollment_requests WHERE request_id = ?) AS requests`,
    ).bind(input.requestId, sessionId, input.device.deviceId, input.requestId)
      .first<{ signing_jobs: number; claimed: number; pending: number; requests: number }>();
    expect(Number(counts?.signing_jobs)).toBe(1);
    expect(Number(counts?.claimed)).toBe(1);
    expect(Number(counts?.pending)).toBe(1);
    expect(Number(counts?.requests)).toBe(1);
  });

  it("allows only one pending device and rejects another join until it is resolved", async () => {
    const firstSession = await seedPairingSession();
    const first = await pairInput(firstSession);
    await commitPairEnrollment(db, first);

    const secondCodeHash = "d".repeat(64);
    const secondNonceHash = "e".repeat(64);
    const secondSession = await seedPairingSession(
      crypto.randomUUID(),
      "2026-11-20T06:10:00.000Z",
      secondCodeHash,
      secondNonceHash,
    );
    const second = await pairInput(secondSession, {
      pairingCodeHash: secondCodeHash,
      pairingNonceHash: secondNonceHash,
    });
    await expect(commitPairEnrollment(db, second))
      .rejects.toBeInstanceOf(EnrollmentCapabilityRejectedError);

    const extraPending = await makeDevice();
    await expect(db.prepare(
      `INSERT INTO devices (
        id, workspace_id, status, role, signing_public_jwk, ecdh_public_jwk,
        signing_key_id, ecdh_key_id, created_at, device_label, fingerprint_sha256
      ) VALUES (?, ?, 'pending', 'admin', ?, ?, ?, ?, ?, ?, ?)`,
    ).bind(
      extraPending.deviceId,
      workspaceId,
      JSON.stringify(extraPending.signingPublicJwk),
      JSON.stringify(extraPending.ecdhPublicJwk),
      extraPending.signingKeyId,
      extraPending.ecdhKeyId,
      fixedNow,
      "Machine 3",
      extraPending.fingerprintSha256,
    ).run()).rejects.toBeDefined();

    const count = await db.prepare(
      `SELECT
        (SELECT COUNT(*) FROM devices WHERE workspace_id = ? AND status = 'pending') AS pending,
        (SELECT COUNT(*) FROM device_enrollment_requests WHERE kind = 'pair') AS requests`,
    ).bind(workspaceId).first<{ pending: number; requests: number }>();
    expect(Number(count?.pending)).toBe(1);
    expect(Number(count?.requests)).toBe(1);
  });

  it("permits only one open pairing session for the Pilot workspace", async () => {
    await seedPairingSession();
    await expect(seedPairingSession(
      crypto.randomUUID(),
      "2026-11-20T06:10:00.000Z",
      "d".repeat(64),
      "e".repeat(64),
    )).rejects.toBeDefined();
  });

  it("allows only one of two concurrent request IDs to claim the same pairing session", async () => {
    const sessionId = await seedPairingSession();
    const first = await pairInput(sessionId);
    const second = await pairInput(sessionId);
    const results = await Promise.allSettled([
      commitPairEnrollment(db, first),
      commitPairEnrollment(db, second),
    ]);

    expect(results.filter(result => result.status === "fulfilled")).toHaveLength(1);
    const rejected = results.find(result => result.status === "rejected");
    expect(rejected).toMatchObject({
      status: "rejected",
      reason: expect.any(EnrollmentCapabilityRejectedError),
    });
    const counts = await db.prepare(
      `SELECT
        (SELECT COUNT(*) FROM device_pairing_sessions WHERE session_id = ? AND status = 'claimed') AS claimed,
        (SELECT COUNT(*) FROM devices WHERE workspace_id = ? AND status = 'pending') AS pending,
        (SELECT COUNT(*) FROM device_enrollment_requests WHERE kind = 'pair') AS requests`,
    ).bind(sessionId, workspaceId).first<{ claimed: number; pending: number; requests: number }>();
    expect(Number(counts?.claimed)).toBe(1);
    expect(Number(counts?.pending)).toBe(1);
    expect(Number(counts?.requests)).toBe(1);
  });

  it("rejects a changed canonical hash for an existing pairing request ID", async () => {
    const sessionId = await seedPairingSession();
    const original = await pairInput(sessionId);
    await commitPairEnrollment(db, original);
    const changedHash = "9".repeat(64);
    const changed = await pairInput(sessionId, {
      ...original,
      requestHash: changedHash,
      responsePayload: responsePayload("pair", original.requestId, changedHash, workspaceId, original.device),
    });
    await expect(commitPairEnrollment(db, changed))
      .rejects.toBeInstanceOf(EnrollmentIdempotencyConflictError);
  });

  it("keeps consumed bootstrap tokens and completed results immutable", async () => {
    await seedEmpty();
    await seedBootstrapToken();
    const bootstrap = await bootstrapInput();
    await commitBootstrapEnrollment(db, bootstrap);
    await expect(db.prepare(
      "UPDATE workspace_bootstrap_tokens SET consumed_at = NULL, request_id = NULL, request_hash = NULL WHERE token_hash = ?",
    ).bind(tokenHash).run()).rejects.toBeDefined();
    await expect(db.prepare(
      "UPDATE workspace_bootstrap_tokens SET expires_at = ? WHERE token_hash = ?",
    ).bind("2026-11-20T07:00:00.000Z", tokenHash).run()).rejects.toBeDefined();
    await expect(db.prepare(
      "UPDATE device_enrollment_requests SET request_hash = ? WHERE request_id = ?",
    ).bind("f".repeat(64), bootstrap.requestId).run()).rejects.toBeDefined();
  });

  it("does not allow a claimed pairing session to be reopened", async () => {
    const sessionId = await seedPairingSession();
    const pair = await pairInput(sessionId);
    await commitPairEnrollment(db, pair);
    await expect(db.prepare(
      `UPDATE device_pairing_sessions
       SET status = 'open', claimed_device_id = NULL, request_id = NULL,
           request_hash = NULL, fingerprint_sha256 = NULL, claimed_at = NULL
       WHERE session_id = ?`,
    ).bind(sessionId).run()).rejects.toBeDefined();
    await expect(db.prepare(
      "UPDATE device_pairing_sessions SET code_hash = ? WHERE session_id = ?",
    ).bind("f".repeat(64), sessionId).run()).rejects.toBeDefined();
    await expect(db.prepare(
      "UPDATE devices SET signing_key_id = ? WHERE id = ?",
    ).bind(crypto.randomUUID(), pair.device.deviceId).run()).rejects.toBeDefined();
  });

  it("allows only one concurrent bootstrap request to consume the one-time token", async () => {
    await seedEmpty();
    await seedBootstrapToken();
    const first = await bootstrapInput();
    const second = await bootstrapInput();
    const results = await Promise.allSettled([
      commitBootstrapEnrollment(db, first),
      commitBootstrapEnrollment(db, second),
    ]);

    expect(results.filter(result => result.status === "fulfilled")).toHaveLength(1);
    expect(results.filter(result => result.status === "rejected")).toHaveLength(1);
    const counts = await db.prepare(
      `SELECT
        (SELECT COUNT(*) FROM workspaces) AS workspaces,
        (SELECT COUNT(*) FROM devices WHERE status = 'approved') AS approved,
        (SELECT COUNT(*) FROM device_enrollment_requests) AS requests`,
    ).first<{ workspaces: number; approved: number; requests: number }>();
    expect(Number(counts?.workspaces)).toBe(1);
    expect(Number(counts?.approved)).toBe(1);
    expect(Number(counts?.requests)).toBe(1);
  });

  it("enforces the two-approved-device ceiling under concurrent approval writes", async () => {
    const pending = await makeDevice();
    const competingApproval = await makeDevice();
    await db.prepare(
      `INSERT INTO devices (
        id, workspace_id, status, role, signing_public_jwk, ecdh_public_jwk,
        signing_key_id, ecdh_key_id, created_at, device_label, fingerprint_sha256
      ) VALUES (?, ?, 'pending', 'admin', ?, ?, ?, ?, ?, ?, ?)`,
    ).bind(
      pending.deviceId,
      workspaceId,
      JSON.stringify(pending.signingPublicJwk),
      JSON.stringify(pending.ecdhPublicJwk),
      pending.signingKeyId,
      pending.ecdhKeyId,
      fixedNow,
      pending.deviceLabel.trim(),
      pending.fingerprintSha256,
    ).run();

    const results = await Promise.allSettled([
      db.prepare("UPDATE devices SET status = 'approved', approved_at = ? WHERE id = ? AND status = 'pending'")
        .bind(fixedNow, pending.deviceId).run(),
      db.prepare(
        `INSERT INTO devices (
          id, workspace_id, status, role, signing_public_jwk, ecdh_public_jwk,
          signing_key_id, ecdh_key_id, created_at, approved_at
        ) VALUES (?, ?, 'approved', 'admin', ?, ?, ?, ?, ?, ?)`,
      ).bind(
        competingApproval.deviceId,
        workspaceId,
        JSON.stringify(competingApproval.signingPublicJwk),
        JSON.stringify(competingApproval.ecdhPublicJwk),
        competingApproval.signingKeyId,
        competingApproval.ecdhKeyId,
        fixedNow,
        fixedNow,
      ).run(),
    ]);
    expect(results.filter(result => result.status === "fulfilled")).toHaveLength(1);
    expect(results.filter(result => result.status === "rejected")).toHaveLength(1);

    const count = await db.prepare(
      "SELECT COUNT(*) AS count FROM devices WHERE workspace_id = ? AND status = 'approved'",
    ).bind(workspaceId).first<{ count: number }>();
    expect(Number(count?.count)).toBe(2);
    const secondApproved = await db.prepare(
      "SELECT id FROM devices WHERE id <> ? AND status = 'approved' LIMIT 1",
    ).bind(adminDeviceId).first<{ id: string }>();
    expect(secondApproved?.id).toBeTruthy();
    await expect(db.prepare(
      "UPDATE devices SET status = 'pending' WHERE id = ?",
    ).bind(secondApproved!.id).run()).rejects.toBeDefined();
  });

  it("rejects reuse of one public key across signing and ECDH identities", async () => {
    const first = await makeDevice();
    await db.prepare(
      `INSERT INTO devices (
        id, workspace_id, status, role, signing_public_jwk, ecdh_public_jwk,
        signing_key_id, ecdh_key_id, created_at
      ) VALUES (?, ?, 'pending', 'admin', ?, ?, ?, ?, ?)`,
    ).bind(
      first.deviceId, workspaceId, JSON.stringify(first.signingPublicJwk),
      JSON.stringify(first.ecdhPublicJwk), first.signingKeyId, first.ecdhKeyId, fixedNow,
    ).run();

    const second = await makeDevice();
    await expect(db.prepare(
      `INSERT INTO devices (
        id, workspace_id, status, role, signing_public_jwk, ecdh_public_jwk,
        signing_key_id, ecdh_key_id, created_at
      ) VALUES (?, ?, 'pending', 'admin', ?, ?, ?, ?, ?)`,
    ).bind(
      second.deviceId, workspaceId, JSON.stringify(first.ecdhPublicJwk),
      JSON.stringify(second.ecdhPublicJwk), second.signingKeyId, second.ecdhKeyId, fixedNow,
    ).run()).rejects.toBeDefined();
  });

  it("blocks pair enrollment when the workspace already has two approved devices", async () => {
    const secondApproved = await makeDevice();
    await db.prepare(
      `INSERT INTO devices (
        id, workspace_id, status, role, signing_public_jwk, ecdh_public_jwk,
        signing_key_id, ecdh_key_id, created_at, approved_at
      ) VALUES (?, ?, 'approved', 'admin', ?, ?, ?, ?, ?, ?)`,
    ).bind(
      secondApproved.deviceId,
      workspaceId,
      JSON.stringify(secondApproved.signingPublicJwk),
      JSON.stringify(secondApproved.ecdhPublicJwk),
      secondApproved.signingKeyId,
      secondApproved.ecdhKeyId,
      fixedNow,
      fixedNow,
    ).run();

    const sessionId = await seedPairingSession();
    const input = await pairInput(sessionId);
    await expect(commitPairEnrollment(db, input))
      .rejects.toBeInstanceOf(EnrollmentCapabilityRejectedError);
    const count = await db.prepare(
      "SELECT COUNT(*) AS count FROM devices WHERE workspace_id = ? AND status = 'pending'",
    ).bind(workspaceId).first<{ count: number }>();
    expect(Number(count?.count)).toBe(0);
  });

  it("rejects an expired pairing session without inserting a request or device", async () => {
    const sessionId = await seedPairingSession(
      crypto.randomUUID(),
      "2026-11-20T05:59:59.999Z",
    );
    const input = await pairInput(sessionId);
    await expect(commitPairEnrollment(db, input))
      .rejects.toBeInstanceOf(EnrollmentCapabilityRejectedError);
    const count = await db.prepare(
      "SELECT COUNT(*) AS count FROM devices WHERE workspace_id = ? AND status = 'pending'",
    ).bind(workspaceId).first<{ count: number }>();
    expect(Number(count?.count)).toBe(0);
  });

  it("atomically enqueues exactly one immutable signing job with bootstrap enrollment", async () => {
    await seedEmpty();
    await seedBootstrapToken();
    const input = await bootstrapInput();
    const result = await commitBootstrapEnrollment(db, input);
    const job = await getEnrollmentSigningJob(db, result.signingJobId);
    expect(job).toMatchObject({
      jobId: result.signingJobId,
      requestId: input.requestId,
      keyId: "55555555-5555-4555-8555-555555555555",
      purpose: "mysticos.shared-notes.enrollment-receipt.v1",
      algorithm: "ECDSA_SHA_256",
      status: "pending",
      attemptCount: 0,
      leaseToken: null,
      signatureP1363Hex: null,
    });
    expect(JSON.parse(job!.payloadJson)).toEqual(result.responsePayload);
    const digest = hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(job!.payloadJson)));
    expect(job!.payloadSha256).toBe(digest);
    const count = await db.prepare(
      "SELECT COUNT(*) AS count FROM enrollment_signing_jobs WHERE request_id = ?",
    ).bind(input.requestId).first<{ count: number }>();
    expect(Number(count?.count)).toBe(1);
  });

  it("atomically enqueues one signing job for Pair while keeping the new device pending", async () => {
    const sessionId = await seedPairingSession();
    const input = await pairInput(sessionId);
    const result = await commitPairEnrollment(db, input);
    const job = await getEnrollmentSigningJob(db, result.signingJobId);
    expect(job).toMatchObject({
      requestId: input.requestId,
      status: "pending",
      keyId: "55555555-5555-4555-8555-555555555555",
    });
    const device = await db.prepare("SELECT status FROM devices WHERE id = ?")
      .bind(input.device.deviceId).first<{ status: string }>();
    expect(device?.status).toBe("pending");
  });

  it("allows one lease holder, permits expiry takeover, and rejects stale completion", async () => {
    await seedEmpty();
    await seedBootstrapToken();
    const input = await bootstrapInput();
    const result = await commitBootstrapEnrollment(db, input);
    const first = await claimEnrollmentSigningJob(db, result.signingJobId, fixedNow, 5_000);
    expect(first).toMatchObject({ status: "signing", attemptCount: 1 });
    const competing = await claimEnrollmentSigningJob(db, result.signingJobId, fixedNow, 5_000);
    expect(competing).toBeNull();

    const takeoverAt = "2026-11-20T06:00:05.000Z";
    const second = await claimEnrollmentSigningJob(db, result.signingJobId, takeoverAt, 5_000);
    expect(second).toMatchObject({ status: "signing", attemptCount: 2 });
    expect(second?.leaseToken).not.toBe(first?.leaseToken);

    const signature = new Uint8Array(64);
    signature[31] = 1;
    signature[63] = 1;
    const signedAt = "2026-11-20T06:00:06.000Z";
    const stale = await completeEnrollmentSigningJob(db, {
      jobId: result.signingJobId,
      leaseToken: first!.leaseToken!,
      payloadSha256: first!.payloadSha256,
      keyId: first!.keyId,
      signatureP1363: signature,
      signedAt,
    });
    expect(stale).toBe(false);

    const completed = await completeEnrollmentSigningJob(db, {
      jobId: result.signingJobId,
      leaseToken: second!.leaseToken!,
      payloadSha256: second!.payloadSha256,
      keyId: second!.keyId,
      signatureP1363: signature,
      signedAt,
    });
    expect(completed).toBe(true);
    const stored = await getEnrollmentSigningJob(db, result.signingJobId);
    expect(stored).toMatchObject({
      status: "signed",
      attemptCount: 2,
      leaseToken: null,
      leaseExpiresAt: null,
      signatureP1363Hex: "0".repeat(62) + "01" + "0".repeat(62) + "01",
      signedAt,
    });
    expect(await claimEnrollmentSigningJob(db, result.signingJobId, "2026-11-20T06:01:00.000Z"))
      .toBeNull();
    expect(await requeueEnrollmentSigningJob(db, result.signingJobId, second!.leaseToken!, signedAt))
      .toBe(false);
    await expect(db.prepare(
      "UPDATE enrollment_signing_jobs SET signature_p1363_hex = ? WHERE job_id = ?",
    ).bind("0".repeat(128), result.signingJobId).run()).rejects.toBeDefined();
  });

  it("requeues only the current lease and allows the same immutable job to be reclaimed", async () => {
    await seedEmpty();
    await seedBootstrapToken();
    const result = await commitBootstrapEnrollment(db, await bootstrapInput());
    const lease = await claimEnrollmentSigningJob(db, result.signingJobId, fixedNow);
    expect(lease?.status).toBe("signing");
    expect(await requeueEnrollmentSigningJob(
      db, result.signingJobId, crypto.randomUUID(), fixedNow,
    )).toBe(false);
    expect(await requeueEnrollmentSigningJob(
      db, result.signingJobId, lease!.leaseToken!, fixedNow,
    )).toBe(true);
    const reclaimed = await claimEnrollmentSigningJob(
      db, result.signingJobId, "2026-11-20T06:00:01.000Z",
    );
    expect(reclaimed).toMatchObject({
      jobId: result.signingJobId,
      payloadSha256: lease!.payloadSha256,
      payloadJson: lease!.payloadJson,
      status: "signing",
      attemptCount: 2,
    });
  });

  it("rejects malformed P1363 signatures before changing a signing job", async () => {
    await seedEmpty();
    await seedBootstrapToken();
    const result = await commitBootstrapEnrollment(db, await bootstrapInput());
    const lease = await claimEnrollmentSigningJob(db, result.signingJobId, fixedNow);
    await expect(completeEnrollmentSigningJob(db, {
      jobId: result.signingJobId,
      leaseToken: lease!.leaseToken!,
      payloadSha256: lease!.payloadSha256,
      keyId: lease!.keyId,
      signatureP1363: new Uint8Array(63),
      signedAt: fixedNow,
    })).rejects.toThrow(/exactly 64-byte/);
    const stored = await getEnrollmentSigningJob(db, result.signingJobId);
    expect(stored?.status).toBe("signing");
  });
  it("does not allow an expired lease holder to complete or requeue before takeover", async () => {
    await seedEmpty();
    await seedBootstrapToken();
    const result = await commitBootstrapEnrollment(db, await bootstrapInput());
    const lease = await claimEnrollmentSigningJob(db, result.signingJobId, fixedNow, 5_000);
    const afterExpiry = "2026-11-20T06:00:05.000Z";
    const signature = new Uint8Array(64);
    signature[31] = 1;
    signature[63] = 1;
    expect(await completeEnrollmentSigningJob(db, {
      jobId: result.signingJobId,
      leaseToken: lease!.leaseToken!,
      payloadSha256: lease!.payloadSha256,
      keyId: lease!.keyId,
      signatureP1363: signature,
      signedAt: afterExpiry,
    })).toBe(false);
    expect(await requeueEnrollmentSigningJob(
      db, result.signingJobId, lease!.leaseToken!, afterExpiry,
    )).toBe(false);
    expect((await getEnrollmentSigningJob(db, result.signingJobId))?.status).toBe("signing");
  });


});
