export interface ChallengeD1Statement {
  bind(...values: unknown[]): ChallengeD1Statement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run?(): Promise<{ meta?: { changes?: number } }>;
}

export interface ChallengeD1Database {
  prepare(query: string): ChallengeD1Statement;
}

export interface IssueChallengeInput {
  deviceId: string;
  method: string;
  pathAndQuery: string;
  bodySha256Hex: string;
  now?: Date;
}

export interface IssuedChallenge {
  challengeId: string;
  nonceBase64Url: string;
  expiresAt: string;
}

export interface ConsumeChallengeInput {
  challengeId: string;
  deviceId: string;
  method: string;
  pathAndQuery: string;
  bodySha256Hex: string;
  nonceBase64Url: string;
  now?: Date;
}

export class DeviceNotApprovedError extends Error {
  constructor() {
    super("Device is not approved for this workspace.");
    this.name = "DeviceNotApprovedError";
  }
}

export class ChallengeRateLimitError extends Error {
  constructor() {
    super("Challenge issuance limit reached for this device.");
    this.name = "ChallengeRateLimitError";
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SHA256_HEX = /^[0-9a-f]{64}$/;
const BASE64URL = /^[A-Za-z0-9_-]{43}$/;
const CHALLENGE_LIFETIME_MS = 60_000;
const MAX_CHALLENGE_PRUNE_BATCH = 500;

function normalizeMethod(method: string): string {
  const normalized = method.toUpperCase();
  if (!/^[A-Z]{3,10}$/.test(normalized)) throw new Error("Invalid HTTP method.");
  return normalized;
}

function validateRequestBinding(pathAndQuery: string, bodySha256Hex: string): void {
  if (!pathAndQuery.startsWith("/") || /[\r\n]/.test(pathAndQuery)) {
    throw new Error("Invalid path and query.");
  }
  if (!SHA256_HEX.test(bodySha256Hex)) throw new Error("Invalid body SHA-256.");
}

function encodeBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function hashNonce(nonceBase64Url: string): Promise<string> {
  const bytes = new TextEncoder().encode(nonceBase64Url);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * Deletes only expired challenge rows, with a strict per-invocation batch cap.
 * The expiry predicate remains authoritative for consumption even before pruning.
 */
export async function pruneExpiredDeviceChallenges(
  db: ChallengeD1Database,
  input: { now?: Date; limit?: number } = {},
): Promise<number> {
  const now = input.now ?? new Date();
  if (!Number.isFinite(now.getTime())) throw new Error("Invalid challenge prune time.");

  const limit = input.limit ?? MAX_CHALLENGE_PRUNE_BATCH;
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_CHALLENGE_PRUNE_BATCH) {
    throw new Error(`Challenge prune limit must be between 1 and ${MAX_CHALLENGE_PRUNE_BATCH}.`);
  }

  const statement = db.prepare(
    `DELETE FROM challenges
    WHERE id IN (
      SELECT id
      FROM challenges
      WHERE expires_at <= ?
      ORDER BY expires_at ASC
      LIMIT ?
    )`,
  );
  const boundStatement = statement.bind(now.toISOString(), limit);
  if (!boundStatement.run) throw new Error("D1 run() is required for challenge pruning.");

  const result = await boundStatement.run();
  return result.meta?.changes ?? 0;
}

export async function issueDeviceChallenge(
  db: ChallengeD1Database,
  input: IssueChallengeInput,
): Promise<IssuedChallenge> {
  if (!UUID.test(input.deviceId)) throw new Error("Invalid device ID.");
  const method = normalizeMethod(input.method);
  validateRequestBinding(input.pathAndQuery, input.bodySha256Hex);

  const now = input.now ?? new Date();
  if (!Number.isFinite(now.getTime())) throw new Error("Invalid challenge issue time.");

  const challengeId = globalThis.crypto.randomUUID();
  const nonceBytes = globalThis.crypto.getRandomValues(new Uint8Array(32));
  const nonceBase64Url = encodeBase64Url(nonceBytes);
  const nonceHash = await hashNonce(nonceBase64Url);
  const createdAt = now.toISOString();
  const expiresAt = new Date(now.getTime() + CHALLENGE_LIFETIME_MS).toISOString();

  const inserted = await db.prepare(
    `INSERT INTO challenges (
      id, device_id, method, path_and_query, body_sha256_hex,
      nonce_hash, expires_at, consumed_at, created_at
    )
    SELECT ?, ?, ?, ?, ?, ?, ?, NULL, ?
    WHERE EXISTS (
      SELECT 1
      FROM devices d
      INNER JOIN workspaces w ON w.id = d.workspace_id
      WHERE d.id = ? AND d.status = 'approved' AND w.status = 'active'
    )
    AND (
      SELECT COUNT(*)
      FROM challenges recent
      WHERE recent.device_id = ?
        AND recent.created_at > ?
    ) < 20
    RETURNING id`,
  ).bind(
    challengeId,
    input.deviceId,
    method,
    input.pathAndQuery,
    input.bodySha256Hex,
    nonceHash,
    expiresAt,
    createdAt,
    input.deviceId,
    input.deviceId,
    new Date(now.getTime() - 60_000).toISOString(),
  ).first<{ id: string }>();

  if (!inserted) {
    const approved = await db.prepare(
      `SELECT d.id
      FROM devices d
      INNER JOIN workspaces w ON w.id = d.workspace_id
      WHERE d.id = ? AND d.status = 'approved' AND w.status = 'active'`,
    ).bind(input.deviceId).first<{ id: string }>();
    if (!approved) throw new DeviceNotApprovedError();
    throw new ChallengeRateLimitError();
  }

  return { challengeId, nonceBase64Url, expiresAt };
}

/**
 * Atomically consumes a challenge only when every request binding matches,
 * the challenge is unexpired and the device is still approved.
 * A successful call can return true only once.
 */
export async function consumeDeviceChallenge(
  db: ChallengeD1Database,
  input: ConsumeChallengeInput,
): Promise<boolean> {
  if (!UUID.test(input.challengeId) || !UUID.test(input.deviceId)) return false;
  if (!BASE64URL.test(input.nonceBase64Url)) return false;

  let method: string;
  try {
    method = normalizeMethod(input.method);
    validateRequestBinding(input.pathAndQuery, input.bodySha256Hex);
  } catch {
    return false;
  }

  const now = input.now ?? new Date();
  if (!Number.isFinite(now.getTime())) return false;

  const nonceHash = await hashNonce(input.nonceBase64Url);
  const consumed = await db.prepare(
    `UPDATE challenges
    SET consumed_at = ?
    WHERE id = ?
      AND device_id = ?
      AND method = ?
      AND path_and_query = ?
      AND body_sha256_hex = ?
      AND nonce_hash = ?
      AND consumed_at IS NULL
      AND expires_at > ?
      AND EXISTS (
        SELECT 1
        FROM devices d
        INNER JOIN workspaces w ON w.id = d.workspace_id
        WHERE d.id = challenges.device_id
          AND d.status = 'approved'
          AND w.status = 'active'
      )
    RETURNING id`,
  ).bind(
    now.toISOString(),
    input.challengeId,
    input.deviceId,
    method,
    input.pathAndQuery,
    input.bodySha256Hex,
    nonceHash,
    now.toISOString(),
  ).first<{ id: string }>();

  return consumed !== null;
}
