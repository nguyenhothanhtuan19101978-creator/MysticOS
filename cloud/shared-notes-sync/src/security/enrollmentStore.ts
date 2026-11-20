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
  readonly signingJobId: string;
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
  signing_job_id: string | null;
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
  // Serialize the exact public receipt schema in one fixed property order.
  // This is the immutable byte sequence later hashed and supplied to the signer.
  const canonicalPayload = {
    schemaVersion: payload.schemaVersion,
    requestId: payload.requestId,
    requestHash: payload.requestHash,
    hubKeyId: payload.hubKeyId,
    status: payload.status,
    deviceId: payload.deviceId,
    workspaceId: payload.workspaceId,
    signingKeyId: payload.signingKeyId,
    ecdhKeyId: payload.ecdhKeyId,
    fingerprintSha256: payload.fingerprintSha256,
    committedAt: payload.committedAt,
    ...(expected.status === "approved" ? { approvalReceiptId: payload.approvalReceiptId } : {}),
  };
  const json = JSON.stringify(canonicalPayload);
  if (new TextEncoder().encode(json).byteLength > MAX_RESPONSE_PAYLOAD_BYTES) {
    throw new Error("Enrollment response payload exceeds the 16 KiB persistence limit.");
  }
  return json;
}


async function sha256Hex(value: string): Promise<string> {
  const digest = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

async function readStoredResult(
  db: EnrollmentD1Database,
  requestId: string,
  requestHash: string,
  kind: "bootstrap" | "pair",
  claimId: string,
): Promise<StoredEnrollmentResult> {
  const row = await db.prepare(
    `SELECT r.request_id, r.kind, r.request_hash, r.status, r.claim_id,
            r.response_payload_json, r.workspace_id, r.device_id,
            j.job_id AS signing_job_id
     FROM device_enrollment_requests r
     LEFT JOIN enrollment_signing_jobs j ON j.request_id = r.request_id
     WHERE r.request_id = ?`,
  ).bind(requestId).first<EnrollmentRequestRow>();

  if (!row) throw new EnrollmentCapabilityRejectedError();
  if (row.kind !== kind || row.request_hash !== requestHash) {
    throw new EnrollmentIdempotencyConflictError();
  }
  if (
    row.status !== "completed" ||
    !row.response_payload_json ||
    !row.workspace_id ||
    !row.device_id ||
    !row.signing_job_id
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
    signingJobId: row.signing_job_id,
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
  const signingJobId = globalThis.crypto.randomUUID();
  const payloadSha256 = await sha256Hex(responseJson);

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
    db.prepare(
      `INSERT INTO enrollment_signing_jobs (
         job_id, request_id, key_id, purpose, algorithm, payload_json,
         payload_sha256, status, attempt_count, created_at, updated_at
       )
       SELECT ?, r.request_id, json_extract(r.response_payload_json, '$.hubKeyId'),
              'mysticos.shared-notes.enrollment-receipt.v1', 'ECDSA_SHA_256',
              r.response_payload_json, ?, 'pending', 0, ?, ?
       FROM device_enrollment_requests r
       WHERE r.request_id = ? AND r.kind = 'bootstrap' AND r.request_hash = ?
         AND r.status = 'completed' AND r.claim_id = ?
       ON CONFLICT(request_id) DO NOTHING`,
    ).bind(signingJobId, payloadSha256, input.now, input.now, input.requestId, input.requestHash, claimId),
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
  const signingJobId = globalThis.crypto.randomUUID();
  const payloadSha256 = await sha256Hex(responseJson);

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
    db.prepare(
      `INSERT INTO enrollment_signing_jobs (
         job_id, request_id, key_id, purpose, algorithm, payload_json,
         payload_sha256, status, attempt_count, created_at, updated_at
       )
       SELECT ?, r.request_id, json_extract(r.response_payload_json, '$.hubKeyId'),
              'mysticos.shared-notes.enrollment-receipt.v1', 'ECDSA_SHA_256',
              r.response_payload_json, ?, 'pending', 0, ?, ?
       FROM device_enrollment_requests r
       WHERE r.request_id = ? AND r.kind = 'pair' AND r.request_hash = ?
         AND r.status = 'completed' AND r.claim_id = ?
       ON CONFLICT(request_id) DO NOTHING`,
    ).bind(signingJobId, payloadSha256, input.now, input.now, input.requestId, input.requestHash, claimId),
  ]);

  return readStoredResult(db, input.requestId, input.requestHash, "pair", claimId);
}


export interface EnrollmentSigningJob {
  readonly jobId: string;
  readonly requestId: string;
  readonly keyId: string;
  readonly purpose: "mysticos.shared-notes.enrollment-receipt.v1";
  readonly algorithm: "ECDSA_SHA_256";
  readonly payloadJson: string;
  readonly payloadSha256: string;
  readonly status: "pending" | "signing" | "signed" | "quarantined";
  readonly leaseToken: string | null;
  readonly leaseExpiresAt: string | null;
  readonly attemptCount: number;
  readonly signatureP1363Hex: string | null;
  readonly signedAt: string | null;
}

interface EnrollmentSigningJobRow {
  job_id: string;
  request_id: string;
  key_id: string;
  purpose: EnrollmentSigningJob["purpose"];
  algorithm: EnrollmentSigningJob["algorithm"];
  payload_json: string;
  payload_sha256: string;
  status: EnrollmentSigningJob["status"];
  lease_token: string | null;
  lease_expires_at: string | null;
  attempt_count: number;
  signature_p1363_hex: string | null;
  signed_at: string | null;
}

function signingJobFromRow(row: EnrollmentSigningJobRow): EnrollmentSigningJob {
  return {
    jobId: row.job_id,
    requestId: row.request_id,
    keyId: row.key_id,
    purpose: row.purpose,
    algorithm: row.algorithm,
    payloadJson: row.payload_json,
    payloadSha256: row.payload_sha256,
    status: row.status,
    leaseToken: row.lease_token,
    leaseExpiresAt: row.lease_expires_at,
    attemptCount: Number(row.attempt_count),
    signatureP1363Hex: row.signature_p1363_hex,
    signedAt: row.signed_at,
  };
}

export async function getEnrollmentSigningJob(
  db: EnrollmentD1Database,
  jobId: string,
): Promise<EnrollmentSigningJob | null> {
  requireUuid(jobId, "signing job ID");
  const row = await db.prepare(
    `SELECT job_id, request_id, key_id, purpose, algorithm, payload_json,
            payload_sha256, status, lease_token, lease_expires_at, attempt_count,
            signature_p1363_hex, signed_at
     FROM enrollment_signing_jobs WHERE job_id = ?`,
  ).bind(jobId).first<EnrollmentSigningJobRow>();
  return row ? signingJobFromRow(row) : null;
}

export async function claimEnrollmentSigningJob(
  db: EnrollmentD1Database,
  jobId: string,
  now: string,
  leaseMilliseconds = 60_000,
): Promise<EnrollmentSigningJob | null> {
  requireUuid(jobId, "signing job ID");
  requireTimestamp(now);
  if (!Number.isInteger(leaseMilliseconds) || leaseMilliseconds < 5_000 || leaseMilliseconds > 300_000) {
    throw new Error("Signing job lease must be between 5 and 300 seconds.");
  }
  const leaseToken = globalThis.crypto.randomUUID();
  const leaseExpiresAt = new Date(Date.parse(now) + leaseMilliseconds).toISOString();
  await db.batch([db.prepare(
    `UPDATE enrollment_signing_jobs
     SET status = 'signing', lease_token = ?, lease_expires_at = ?,
         attempt_count = attempt_count + 1, updated_at = ?
     WHERE job_id = ? AND (
       status = 'pending' OR
       (status = 'signing' AND lease_expires_at <= ?)
     )`,
  ).bind(leaseToken, leaseExpiresAt, now, jobId, now)]);
  const row = await db.prepare(
    `SELECT job_id, request_id, key_id, purpose, algorithm, payload_json,
            payload_sha256, status, lease_token, lease_expires_at, attempt_count,
            signature_p1363_hex, signed_at
     FROM enrollment_signing_jobs WHERE job_id = ? AND lease_token = ?`,
  ).bind(jobId, leaseToken).first<EnrollmentSigningJobRow>();
  if (!row) return null;

  let claims: unknown;
  try {
    claims = JSON.parse(row.payload_json);
  } catch {
    await quarantineEnrollmentSigningJob(db, jobId, leaseToken, now);
    throw new EnrollmentPersistenceInvariantError();
  }
  if (
    await sha256Hex(row.payload_json) !== row.payload_sha256 ||
    !claims || typeof claims !== "object" || Array.isArray(claims) ||
    JSON.stringify(claims) !== row.payload_json ||
    (claims as Record<string, unknown>).hubKeyId !== row.key_id
  ) {
    await quarantineEnrollmentSigningJob(db, jobId, leaseToken, now);
    throw new EnrollmentPersistenceInvariantError();
  }
  return signingJobFromRow(row);
}

function p1363Hex(signature: Uint8Array): string {
  if (!(signature instanceof Uint8Array) || signature.byteLength !== 64) {
    throw new Error("Hub receipt signature must be exactly 64-byte P1363.");
  }
  const hex = Array.from(signature, byte => byte.toString(16).padStart(2, "0")).join("");
  const r = BigInt(`0x${hex.slice(0, 64)}`);
  const s = BigInt(`0x${hex.slice(64)}`);
  const order = BigInt("0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551");
  if (r < 1n || r >= order || s < 1n || s >= order) {
    throw new Error("Hub receipt signature contains an out-of-range P-256 scalar.");
  }
  return hex;
}

/** Persist only a signature already verified by the trusted signer boundary. */
export async function completeEnrollmentSigningJob(
  db: EnrollmentD1Database,
  input: {
    readonly jobId: string;
    readonly leaseToken: string;
    readonly payloadSha256: string;
    readonly keyId: string;
    readonly signatureP1363: Uint8Array;
    readonly signedAt: string;
  },
): Promise<boolean> {
  requireUuid(input.jobId, "signing job ID");
  requireUuid(input.leaseToken, "signing lease token");
  requireHash(input.payloadSha256, "signing payload digest");
  requireTimestamp(input.signedAt);
  if (!input.keyId || input.keyId.length > 128) throw new Error("Invalid signing key ID.");
  const signatureHex = p1363Hex(input.signatureP1363);
  const results = await db.batch([db.prepare(
    `UPDATE enrollment_signing_jobs
     SET status = 'signed', signature_p1363_hex = ?, signed_at = ?,
         lease_token = NULL, lease_expires_at = NULL, updated_at = ?
     WHERE job_id = ? AND status = 'signing' AND lease_token = ?
       AND lease_expires_at > ? AND payload_sha256 = ? AND key_id = ?`,
  ).bind(
    signatureHex, input.signedAt, input.signedAt, input.jobId,
    input.leaseToken, input.signedAt, input.payloadSha256, input.keyId,
  )]);
  return Number((results[0] as { meta?: { changes?: number } } | undefined)?.meta?.changes ?? 0) === 1;
}

export async function requeueEnrollmentSigningJob(
  db: EnrollmentD1Database,
  jobId: string,
  leaseToken: string,
  now: string,
): Promise<boolean> {
  requireUuid(jobId, "signing job ID");
  requireUuid(leaseToken, "signing lease token");
  requireTimestamp(now);
  const results = await db.batch([db.prepare(
    `UPDATE enrollment_signing_jobs
     SET status = 'pending', lease_token = NULL, lease_expires_at = NULL, updated_at = ?
     WHERE job_id = ? AND status = 'signing' AND lease_token = ? AND lease_expires_at > ?`,
  ).bind(now, jobId, leaseToken, now)]);
  return Number((results[0] as { meta?: { changes?: number } } | undefined)?.meta?.changes ?? 0) === 1;
}

export async function quarantineEnrollmentSigningJob(
  db: EnrollmentD1Database,
  jobId: string,
  leaseToken: string,
  now: string,
): Promise<boolean> {
  requireUuid(jobId, "signing job ID");
  requireUuid(leaseToken, "signing lease token");
  requireTimestamp(now);
  const results = await db.batch([db.prepare(
    `UPDATE enrollment_signing_jobs
     SET status = 'quarantined', lease_token = NULL, lease_expires_at = NULL, updated_at = ?
     WHERE job_id = ? AND status = 'signing' AND lease_token = ? AND lease_expires_at > ?`,
  ).bind(now, jobId, leaseToken, now)]);
  return Number((results[0] as { meta?: { changes?: number } } | undefined)?.meta?.changes ?? 0) === 1;
}
