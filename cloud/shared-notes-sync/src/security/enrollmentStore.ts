export interface EnrollmentD1Statement {
  bind(...values: unknown[]): EnrollmentD1Statement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
}

export interface EnrollmentD1Database {
  prepare(query: string): EnrollmentD1Statement;
  batch(statements: EnrollmentD1Statement[]): Promise<unknown[]>;
}

export interface EnrollmentDeviceInput {
  readonly deviceId: string;
  readonly deviceLabel: string;
  readonly signingKeyId: string;
  readonly signingPublicJwk: JsonWebKey;
  readonly ecdhKeyId: string;
  readonly ecdhPublicJwk: JsonWebKey;
  readonly fingerprintSha256: string;
}

export interface BootstrapEnrollmentCommitInput {
  readonly requestId: string;
  readonly requestHash: string;
  /** SHA-256 of the decoded 32-byte bootstrap capability; use enrollmentCapabilitySha256. */
  readonly tokenHash: string;
  readonly workspaceId: string;
  readonly device: EnrollmentDeviceInput;
  readonly responsePayload: Readonly<Record<string, unknown>>;
  readonly now: string;
}

export interface PairEnrollmentCommitInput {
  readonly requestId: string;
  readonly requestHash: string;
  readonly pairingSessionId: string;
  /** SHA-256 of decoded 32-byte pairing code and nonce; use enrollmentCapabilitySha256 for both. */
  readonly pairingCodeHash: string;
  readonly pairingNonceHash: string;
  readonly workspaceId: string;
  readonly device: EnrollmentDeviceInput;
  readonly responsePayload: Readonly<Record<string, unknown>>;
  readonly now: string;
}

export interface StoredEnrollmentResult {
  readonly requestId: string;
  readonly requestHash: string;
  readonly kind: "bootstrap" | "pair";
  readonly workspaceId: string;
  readonly deviceId: string;
  readonly responsePayload: Readonly<Record<string, unknown>>;
  readonly replayed: boolean;
}

interface EnrollmentRequestRow {
  request_id: string;
  kind: "bootstrap" | "pair";
  request_hash: string;
  status: "processing" | "completed";
  claim_id: string;
  response_payload_json: string | null;
  workspace_id: string | null;
  device_id: string | null;
}

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const SHA256_HEX = /^[0-9a-f]{64}$/;
const BASE64URL_32 = /^[A-Za-z0-9_-]{43}$/;
const MAX_RESPONSE_PAYLOAD_BYTES = 16 * 1024;
const FORBIDDEN_RESULT_KEYS = new Set([
  "signature",
  "proofsignature",
  "bootstrapcode",
  "pairingcode",
  "pairingnonce",
  "privatekey",
  "capability",
  "capabilityvalue",
  "token",
  "code",
  "nonce",
  "d",
]);

export class EnrollmentIdempotencyConflictError extends Error {
  constructor() {
    super("Enrollment request ID was already used with a different kind or canonical request hash.");
    this.name = "EnrollmentIdempotencyConflictError";
  }
}

export class EnrollmentCapabilityRejectedError extends Error {
  constructor() {
    super("Enrollment capability is unavailable, expired, consumed, or no longer authorized.");
    this.name = "EnrollmentCapabilityRejectedError";
  }
}

export class EnrollmentPersistenceInvariantError extends Error {
  constructor() {
    super("Enrollment transaction did not produce a complete durable result.");
    this.name = "EnrollmentPersistenceInvariantError";
  }
}

function requireUuid(value: string, field: string): void {
  if (!UUID_V4.test(value)) throw new Error(`Invalid ${field}.`);
}

function requireHash(value: string, field: string): void {
  if (!SHA256_HEX.test(value)) throw new Error(`Invalid ${field}.`);
}

function requireTimestamp(value: string): void {
  const parsed = new Date(value);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString() !== value) {
    throw new Error("Enrollment timestamp must be canonical UTC ISO-8601 with milliseconds.");
  }
}

function normalizeDeviceLabel(value: string): string {
  const normalized = value.normalize("NFC").trim();
  if (
    normalized.length < 1 ||
    normalized.length > 80 ||
    /[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(normalized)
  ) {
    throw new Error("Invalid enrollment device label.");
  }
  return normalized;
}

function publicJwkJson(value: JsonWebKey, field: string): string {
  if (
    value.kty !== "EC" ||
    value.crv !== "P-256" ||
    typeof value.x !== "string" ||
    typeof value.y !== "string" ||
    !BASE64URL_32.test(value.x) ||
    !BASE64URL_32.test(value.y) ||
    value.d !== undefined ||
    Object.keys(value).some(key => !["kty", "crv", "x", "y"].includes(key))
  ) {
    throw new Error(`Invalid public ${field} JWK.`);
  }
  return JSON.stringify({ kty: "EC", crv: "P-256", x: value.x, y: value.y });
}

function validateDevice(device: EnrollmentDeviceInput): {
  deviceLabel: string;
  signingJwkJson: string;
  ecdhJwkJson: string;
} {
  requireUuid(device.deviceId, "device ID");
  requireUuid(device.signingKeyId, "signing key ID");
  requireUuid(device.ecdhKeyId, "ECDH key ID");
  if (device.signingKeyId === device.ecdhKeyId) throw new Error("Enrollment key IDs must be distinct.");
  requireHash(device.fingerprintSha256, "device fingerprint");
  const signingJwkJson = publicJwkJson(device.signingPublicJwk, "signing");
  const ecdhJwkJson = publicJwkJson(device.ecdhPublicJwk, "ECDH");
  if (signingJwkJson === ecdhJwkJson) {
    throw new Error("Signing and ECDH public keys must be distinct.");
  }
  return {
    deviceLabel: normalizeDeviceLabel(device.deviceLabel),
    signingJwkJson,
    ecdhJwkJson,
  };
}

function serializeResponsePayload(
  payload: Readonly<Record<string, unknown>>,
  expected: {
    requestId: string;
    requestHash: string;
    workspaceId: string;
    deviceId: string;
    signingKeyId: string;
    ecdhKeyId: string;
    fingerprintSha256: string;
    committedAt: string;
    status: "approved" | "pending";
  },
): string {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new Error("Enrollment response payload must be an object.");
  }
  const inspect = (value: unknown): void => {
    if (Array.isArray(value)) {
      for (const item of value) inspect(item);
      return;
    }
    if (value && typeof value === "object") {
      for (const [key, child] of Object.entries(value)) {
        const normalizedKey = key.replace(/[-_]/g, "").toLowerCase();
        if (FORBIDDEN_RESULT_KEYS.has(normalizedKey)) {
          throw new Error("Enrollment response payload must not persist capabilities, signatures, or private-key material.");
        }
        inspect(child);
      }
    }
  };
  inspect(payload);
  const allowedClaimKeys = new Set([
    "schemaVersion",
    "requestId",
    "requestHash",
    "hubKeyId",
    "status",
    "deviceId",
    "workspaceId",
    "signingKeyId",
    "ecdhKeyId",
    "fingerprintSha256",
    "committedAt",
    ...(expected.status === "approved" ? ["approvalReceiptId"] : []),
  ]);
  if (Object.keys(payload).some(key => !allowedClaimKeys.has(key))) {
    throw new Error("Enrollment response payload must match the exact public claims schema.");
  }
  if (
    payload.schemaVersion !== 1 ||
    payload.requestId !== expected.requestId ||
    payload.requestHash !== expected.requestHash ||
    payload.workspaceId !== expected.workspaceId ||
    payload.deviceId !== expected.deviceId ||
    payload.signingKeyId !== expected.signingKeyId ||
    payload.ecdhKeyId !== expected.ecdhKeyId ||
    payload.fingerprintSha256 !== expected.fingerprintSha256 ||
    payload.committedAt !== expected.committedAt ||
    typeof payload.hubKeyId !== "string" ||
    !UUID_V4.test(payload.hubKeyId) ||
    payload.status !== expected.status
  ) {
    throw new Error("Enrollment response payload does not match the committed request and identity.");
  }
  if (expected.status === "approved") {
    if (typeof payload.approvalReceiptId !== "string") {
      throw new Error("Bootstrap response claims must include a stable approval receipt ID.");
    }
    requireUuid(payload.approvalReceiptId, "approval receipt ID");
  } else if (payload.approvalReceiptId !== undefined) {
    throw new Error("Pair response claims must not include a bootstrap approval receipt.");
  }
  const json = JSON.stringify(payload);
  if (new TextEncoder().encode(json).byteLength > MAX_RESPONSE_PAYLOAD_BYTES) {
    throw new Error("Enrollment response payload exceeds the 16 KiB persistence limit.");
  }
  return json;
}

async function readStoredResult(
  db: EnrollmentD1Database,
  requestId: string,
  requestHash: string,
  kind: "bootstrap" | "pair",
  claimId: string,
): Promise<StoredEnrollmentResult> {
  const row = await db.prepare(
    `SELECT request_id, kind, request_hash, status, claim_id,
            response_payload_json, workspace_id, device_id
     FROM device_enrollment_requests WHERE request_id = ?`,
  ).bind(requestId).first<EnrollmentRequestRow>();

  if (!row) throw new EnrollmentCapabilityRejectedError();
  if (row.kind !== kind || row.request_hash !== requestHash) {
    throw new EnrollmentIdempotencyConflictError();
  }
  if (
    row.status !== "completed" ||
    !row.response_payload_json ||
    !row.workspace_id ||
    !row.device_id
  ) {
    throw new EnrollmentPersistenceInvariantError();
  }

  let responsePayload: unknown;
  try {
    responsePayload = JSON.parse(row.response_payload_json);
  } catch {
    throw new EnrollmentPersistenceInvariantError();
  }
  if (!responsePayload || typeof responsePayload !== "object" || Array.isArray(responsePayload)) {
    throw new EnrollmentPersistenceInvariantError();
  }

  return {
    requestId: row.request_id,
    requestHash: row.request_hash,
    kind: row.kind,
    workspaceId: row.workspace_id,
    deviceId: row.device_id,
    responsePayload: responsePayload as Record<string, unknown>,
    replayed: row.claim_id !== claimId,
  };
}

/**
 * Atomically consumes a one-time bootstrap token and creates the only initial
 * workspace/admin device. D1 batch is the transaction boundary: every write
 * below commits together or rolls back together. Only unsigned response claims
 * are persisted; transport/approval signatures are created outside this store.
 */
export async function commitBootstrapEnrollment(
  db: EnrollmentD1Database,
  input: BootstrapEnrollmentCommitInput,
): Promise<StoredEnrollmentResult> {
  requireUuid(input.requestId, "request ID");
  requireUuid(input.workspaceId, "workspace ID");
  requireHash(input.requestHash, "request hash");
  requireHash(input.tokenHash, "bootstrap token hash");
  requireTimestamp(input.now);
  const device = validateDevice(input.device);
  const responseJson = serializeResponsePayload(input.responsePayload, {
    requestId: input.requestId,
    requestHash: input.requestHash,
    workspaceId: input.workspaceId,
    deviceId: input.device.deviceId,
    signingKeyId: input.device.signingKeyId,
    ecdhKeyId: input.device.ecdhKeyId,
    fingerprintSha256: input.device.fingerprintSha256,
    committedAt: input.now,
    status: "approved",
  });
  const claimId = globalThis.crypto.randomUUID();

  await db.batch([
    db.prepare(
      `INSERT INTO device_enrollment_requests (
         request_id, kind, request_hash, status, claim_id,
         response_payload_json, workspace_id, device_id, created_at, completed_at
       )
       SELECT ?, 'bootstrap', ?, 'processing', ?, NULL, NULL, NULL, ?, NULL
       WHERE EXISTS (
         SELECT 1 FROM workspace_bootstrap_tokens
         WHERE token_hash = ? AND consumed_at IS NULL AND expires_at > ?
       )
       AND NOT EXISTS (SELECT 1 FROM workspaces)
       ON CONFLICT(request_id) DO NOTHING`,
    ).bind(input.requestId, input.requestHash, claimId, input.now, input.tokenHash, input.now),
    db.prepare(
      `UPDATE workspace_bootstrap_tokens
       SET consumed_at = ?, request_id = ?, request_hash = ?
       WHERE token_hash = ? AND consumed_at IS NULL AND expires_at > ?
         AND EXISTS (
           SELECT 1 FROM device_enrollment_requests
           WHERE request_id = ? AND kind = 'bootstrap' AND request_hash = ?
             AND status = 'processing' AND claim_id = ?
         )`,
    ).bind(
      input.now, input.requestId, input.requestHash,
      input.tokenHash, input.now, input.requestId, input.requestHash, claimId,
    ),
    db.prepare(
      `INSERT INTO workspaces (id, schema_version, status, data_mode, created_at)
       SELECT ?, 1, 'active', 'synthetic-plaintext-v1', ?
       WHERE EXISTS (
         SELECT 1 FROM workspace_bootstrap_tokens t
         JOIN device_enrollment_requests r ON r.request_id = t.request_id
         WHERE t.token_hash = ? AND t.request_id = ? AND t.request_hash = ?
           AND t.consumed_at = ? AND r.claim_id = ? AND r.status = 'processing'
       )`,
    ).bind(
      input.workspaceId, input.now, input.tokenHash, input.requestId,
      input.requestHash, input.now, claimId,
    ),
    db.prepare(
      `INSERT INTO devices (
         id, workspace_id, status, role, signing_public_jwk, ecdh_public_jwk,
         signing_key_id, ecdh_key_id, created_at, approved_at, device_label, fingerprint_sha256
       )
       SELECT ?, ?, 'approved', 'admin', ?, ?, ?, ?, ?, ?, ?, ?
       WHERE EXISTS (
         SELECT 1 FROM workspaces w
         JOIN workspace_bootstrap_tokens t ON t.request_id = ?
         JOIN device_enrollment_requests r ON r.request_id = t.request_id
         WHERE w.id = ? AND t.token_hash = ? AND t.request_hash = ?
           AND t.consumed_at = ? AND r.claim_id = ? AND r.status = 'processing'
       )`,
    ).bind(
      input.device.deviceId, input.workspaceId, device.signingJwkJson, device.ecdhJwkJson,
      input.device.signingKeyId, input.device.ecdhKeyId, input.now, input.now,
      device.deviceLabel, input.device.fingerprintSha256,
      input.requestId, input.workspaceId, input.tokenHash, input.requestHash, input.now, claimId,
    ),
    db.prepare(
      `UPDATE device_enrollment_requests
       SET status = 'completed', response_payload_json = ?, workspace_id = ?,
           device_id = ?, completed_at = ?
       WHERE request_id = ? AND kind = 'bootstrap' AND request_hash = ?
         AND status = 'processing' AND claim_id = ?
         AND EXISTS (
           SELECT 1 FROM workspaces w JOIN devices d ON d.workspace_id = w.id
           WHERE w.id = ? AND d.id = ?
         )`,
    ).bind(
      responseJson, input.workspaceId, input.device.deviceId, input.now,
      input.requestId, input.requestHash, claimId, input.workspaceId, input.device.deviceId,
    ),
  ]);

  return readStoredResult(db, input.requestId, input.requestHash, "bootstrap", claimId);
}

/**
 * Atomically claims one live pairing session and inserts exactly one pending
 * device. Pair-code and nonce comparisons use caller-computed SHA-256 hashes;
 * raw capabilities never enter this persistence boundary.
 */
export async function commitPairEnrollment(
  db: EnrollmentD1Database,
  input: PairEnrollmentCommitInput,
): Promise<StoredEnrollmentResult> {
  requireUuid(input.requestId, "request ID");
  requireUuid(input.pairingSessionId, "pairing session ID");
  requireUuid(input.workspaceId, "workspace ID");
  requireHash(input.requestHash, "request hash");
  requireHash(input.pairingCodeHash, "pairing code hash");
  requireHash(input.pairingNonceHash, "pairing nonce hash");
  requireTimestamp(input.now);
  const device = validateDevice(input.device);
  const responseJson = serializeResponsePayload(input.responsePayload, {
    requestId: input.requestId,
    requestHash: input.requestHash,
    workspaceId: input.workspaceId,
    deviceId: input.device.deviceId,
    signingKeyId: input.device.signingKeyId,
    ecdhKeyId: input.device.ecdhKeyId,
    fingerprintSha256: input.device.fingerprintSha256,
    committedAt: input.now,
    status: "pending",
  });
  const claimId = globalThis.crypto.randomUUID();

  await db.batch([
    db.prepare(
      `INSERT INTO device_enrollment_requests (
         request_id, kind, request_hash, status, claim_id,
         response_payload_json, workspace_id, device_id, created_at, completed_at
       )
       SELECT ?, 'pair', ?, 'processing', ?, NULL, NULL, NULL, ?, NULL
       WHERE EXISTS (
         SELECT 1
         FROM device_pairing_sessions s
         JOIN workspaces w ON w.id = s.workspace_id
         JOIN devices creator ON creator.id = s.creator_device_id
         WHERE s.session_id = ? AND s.workspace_id = ? AND s.code_hash = ?
           AND s.nonce_hash = ? AND s.status = 'open' AND s.expires_at > ?
           AND w.status = 'active' AND creator.status = 'approved' AND creator.role = 'admin'
           AND (
             SELECT COUNT(*) FROM devices active
             WHERE active.workspace_id = s.workspace_id
               AND active.status IN ('approved', 'pending')
           ) < 2
       )
       ON CONFLICT(request_id) DO NOTHING`,
    ).bind(
      input.requestId, input.requestHash, claimId, input.now,
      input.pairingSessionId, input.workspaceId, input.pairingCodeHash,
      input.pairingNonceHash, input.now,
    ),
    db.prepare(
      `INSERT INTO devices (
         id, workspace_id, status, role, signing_public_jwk, ecdh_public_jwk,
         signing_key_id, ecdh_key_id, created_at, approved_at, device_label, fingerprint_sha256
       )
       SELECT ?, ?, 'pending', 'admin', ?, ?, ?, ?, ?, NULL, ?, ?
       WHERE EXISTS (
         SELECT 1
         FROM device_pairing_sessions s
         JOIN workspaces w ON w.id = s.workspace_id
         JOIN devices creator ON creator.id = s.creator_device_id
         JOIN device_enrollment_requests r ON r.request_id = ?
         WHERE s.session_id = ? AND s.workspace_id = ? AND s.code_hash = ?
           AND s.nonce_hash = ? AND s.status = 'open' AND s.expires_at > ?
           AND w.status = 'active' AND creator.status = 'approved' AND creator.role = 'admin'
           AND (
             SELECT COUNT(*) FROM devices active
             WHERE active.workspace_id = s.workspace_id
               AND active.status IN ('approved', 'pending')
           ) < 2
           AND r.kind = 'pair' AND r.request_hash = ? AND r.status = 'processing' AND r.claim_id = ?
       )`,
    ).bind(
      input.device.deviceId, input.workspaceId, device.signingJwkJson, device.ecdhJwkJson,
      input.device.signingKeyId, input.device.ecdhKeyId, input.now,
      device.deviceLabel, input.device.fingerprintSha256,
      input.requestId, input.pairingSessionId, input.workspaceId,
      input.pairingCodeHash, input.pairingNonceHash, input.now,
      input.requestHash, claimId,
    ),
    db.prepare(
      `UPDATE device_pairing_sessions
       SET status = 'claimed', claimed_device_id = ?, request_id = ?,
           request_hash = ?, fingerprint_sha256 = ?, claimed_at = ?
       WHERE session_id = ? AND workspace_id = ? AND status = 'open' AND expires_at > ?
         AND code_hash = ? AND nonce_hash = ?
         AND EXISTS (
           SELECT 1 FROM devices d
           JOIN device_enrollment_requests r ON r.request_id = ?
           WHERE d.id = ? AND d.workspace_id = device_pairing_sessions.workspace_id
             AND d.status = 'pending' AND r.kind = 'pair' AND r.request_hash = ?
             AND r.status = 'processing' AND r.claim_id = ?
         )`,
    ).bind(
      input.device.deviceId, input.requestId, input.requestHash,
      input.device.fingerprintSha256, input.now,
      input.pairingSessionId, input.workspaceId, input.now,
      input.pairingCodeHash, input.pairingNonceHash,
      input.requestId, input.device.deviceId, input.requestHash, claimId,
    ),
    db.prepare(
      `UPDATE device_enrollment_requests
       SET status = 'completed', response_payload_json = ?, workspace_id = ?,
           device_id = ?, completed_at = ?
       WHERE request_id = ? AND kind = 'pair' AND request_hash = ?
         AND status = 'processing' AND claim_id = ?
         AND EXISTS (
           SELECT 1 FROM device_pairing_sessions s
           JOIN devices d ON d.id = s.claimed_device_id
           WHERE s.session_id = ? AND s.status = 'claimed'
             AND s.request_id = ? AND d.id = ?
         )`,
    ).bind(
      responseJson, input.workspaceId, input.device.deviceId, input.now,
      input.requestId, input.requestHash, claimId,
      input.pairingSessionId, input.requestId, input.device.deviceId,
    ),
  ]);

  return readStoredResult(db, input.requestId, input.requestHash, "pair", claimId);
}
