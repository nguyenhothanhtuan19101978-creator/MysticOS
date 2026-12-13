import { AsyncLocalStorage } from "node:async_hooks";
import {
  createHash,
  createPublicKey,
  randomUUID,
  verify as verifySignature,
  type KeyObject,
} from "node:crypto";
import { lstatSync, mkdirSync, realpathSync, statSync } from "node:fs";
import { hostname } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

import {
  LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_OPERATION_POLICIES,
  LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_PARTICIPANTS,
  type LotteryEvidenceCaptureQuiescenceOperationKind,
  type LotteryEvidenceCaptureQuiescenceParticipantId,
} from "./LotteryEvidenceCaptureQuiescenceParticipants.js";
import {
  CURRENT_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_DIGEST,
  HISTORICAL_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_V1_DIGEST,
  HISTORICAL_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_V2_DIGEST,
} from "./LotteryEvidenceCaptureQuiescenceManifestMigration.js";
import {
  serializeLotteryEvidenceCaptureQuiescenceOwnerTerminationPayload,
  type LotteryEvidenceCaptureQuiescenceOwnerTerminationAttestation,
  type LotteryEvidenceCaptureQuiescenceOwnerTerminationAttestationPayload,
  type LotteryEvidenceCaptureQuiescenceOwnerTerminationLeaseIdentity,
} from "./LotteryEvidenceCaptureQuiescenceOwnerTerminationAttestation.js";

const SCHEMA_VERSION = 3;
const PARTICIPANT_MANIFEST_SCHEMA_VERSION = 3;
const STALE_OWNER_RECONCILIATION_REASON = "stale_owner_reconciliation_required";
const DEFAULT_BUSY_TIMEOUT_MS = 5_000;
const DEFAULT_DRAIN_POLL_INTERVAL_MS = 25;
const DIGEST_PATTERN = /^[a-f0-9]{64}$/;
const REASON_PATTERN = /^[a-z0-9][a-z0-9._:-]{0,127}$/;
const AUTHORITY_ID_PATTERN = /^[a-z0-9][a-z0-9._-]{0,63}$/;
const EVIDENCE_REFERENCE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:/#-]{0,255}$/;

type CoordinatorMode = "OPEN" | "FREEZING" | "FROZEN" | "RECOVERY_REQUIRED";

interface CoordinatorStateRow {
  readonly schema_version: number;
  readonly mode: CoordinatorMode;
  readonly epoch: number;
  readonly freeze_id: string | null;
  readonly freeze_owner_instance_id: string | null;
  readonly freeze_owner_host: string | null;
  readonly freeze_owner_pid: number | null;
  readonly freeze_started_at: string | null;
  readonly participant_manifest_digest: string;
  readonly last_error_code: string | null;
}

interface OperationContext {
  readonly coordinatorId: string;
  readonly leaseId: string;
  readonly epoch: number;
  readonly operationKind: string;
  readonly participants: ReadonlySet<string>;
  pendingNestedOperations: number;
  readonly nestedOperationWaiters: Array<() => void>;
  readonly nestedErrors: unknown[];
  active: boolean;
}

interface FreezeAttemptRecord {
  readonly freezeId: string;
  readonly epoch: number;
  readonly ownerInstanceId: string;
  readonly ownerHost: string;
  readonly ownerPid: number;
  readonly startedAt: string;
  readonly participantManifestDigest: string;
}

interface FreezeCapabilityRecord extends FreezeAttemptRecord {
  active: boolean;
}

interface OperationLeaseRow {
  readonly lease_id: string;
  readonly epoch: number;
  readonly operation_kind: string;
  readonly participant_ids_json: string;
  readonly participant_manifest_digest: string;
  readonly owner_host: string;
  readonly owner_pid: number;
  readonly owner_instance_id: string;
  readonly acquired_at: string;
}

interface OwnerTerminationReceiptRow {
  readonly receipt_id: string;
  readonly freeze_id: string;
  readonly epoch: number;
  readonly lease_id: string;
  readonly lease_snapshot_json: string;
  readonly authority_id: string;
  readonly authority_public_key_sha256: string;
  readonly evidence_reference: string;
  readonly evidence_sha256: string;
  readonly attestation_sha256: string;
  readonly signature_sha256: string;
  readonly verified_at: string;
  readonly reconciled_at: string;
}

const operationContextStorage = new AsyncLocalStorage<OperationContext>();
const participantSet = new Set<string>(
  LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_PARTICIPANTS,
);

function isNodeError(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === code
  );
}

export function canonicalizeLotteryEvidenceCaptureQuiescenceDatabasePath(
  databasePath: string,
): string {
  if (
    typeof databasePath !== "string" ||
    !databasePath.trim() ||
    databasePath === ":memory:"
  ) {
    throw new Error("Quiescence coordinator requires a persistent SQLite path");
  }
  const absolutePath = resolve(databasePath);
  const parentPath = dirname(absolutePath);
  mkdirSync(parentPath, { recursive: true });
  const canonicalParent = realpathSync(parentPath);
  const canonicalPath = join(canonicalParent, basename(absolutePath));
  try {
    const info = lstatSync(canonicalPath);
    if (info.isSymbolicLink() || !info.isFile()) {
      throw new Error(
        "Quiescence coordinator database must be a regular non-symlink file",
      );
    }
  } catch (error) {
    if (!isNodeError(error, "ENOENT")) throw error;
  }
  return canonicalPath;
}

export function isSameLotteryEvidenceCaptureQuiescenceDatabaseFile(
  candidateDatabasePath: string,
  coordinatorDatabasePath: string,
): boolean {
  const coordinatorInfo = statSync(coordinatorDatabasePath, {
    bigint: true,
  });
  const candidateInfo = (() => {
    try {
      return statSync(candidateDatabasePath, { bigint: true });
    } catch (error) {
      if (isNodeError(error, "ENOENT")) return null;
      throw error;
    }
  })();
  if (candidateInfo === null) return false;
  if (
    coordinatorInfo.dev === 0n ||
    coordinatorInfo.ino === 0n ||
    candidateInfo.dev === 0n ||
    candidateInfo.ino === 0n
  ) {
    throw new Error(
      "SQLite database file identity cannot be established reliably",
    );
  }
  return (
    candidateInfo.dev === coordinatorInfo.dev &&
    candidateInfo.ino === coordinatorInfo.ino
  );
}

function manifestDigest(): string {
  if (PARTICIPANT_MANIFEST_SCHEMA_VERSION !== 3) {
    throw new Error("Unsupported participant manifest schema version");
  }
  return CURRENT_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_DIGEST;
}

function isCanonicalUtcTimestamp(value: string): boolean {
  const parsed = new Date(value);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString() === value;
}

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return (
    (typeof value === "object" || typeof value === "function") &&
    value !== null &&
    "then" in value &&
    typeof (value as { then?: unknown }).then === "function"
  );
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolveDelay) => setTimeout(resolveDelay, milliseconds));
}

function validatePositiveInteger(
  value: number,
  field: string,
  maximum: number,
): void {
  if (!Number.isSafeInteger(value) || value < 1 || value > maximum) {
    throw new Error(
      field + " must be a positive safe integer no greater than " + maximum,
    );
  }
}

export interface LotteryEvidenceCaptureQuiescenceCoordinatorOptions {
  readonly databasePath: string;
  readonly busyTimeoutMs?: number;
  readonly now?: () => Date;
  readonly hostId?: string;
  readonly processId?: number;
  readonly ownerTerminationAuthorities?: readonly {
    readonly authorityId: string;
    readonly publicKeyPem: string;
  }[];
}

export interface LotteryEvidenceCaptureQuiescenceOperationSnapshot {
  readonly leaseId: string;
  readonly epoch: number;
  readonly operationKind: string;
  readonly participantIds: readonly string[];
}

export interface LotteryEvidenceCaptureQuiescenceOperationLease {
  readonly leaseId: string;
  readonly epoch: number;
  readonly operationKind: string;
  readonly participantIds: readonly string[];
  readonly participantManifestDigest: string;
  readonly ownerHost: string;
  readonly ownerPid: number;
  readonly ownerInstanceId: string;
  readonly acquiredAt: string;
}

export interface LotteryEvidenceCaptureQuiescenceOwnerTerminationReconciliationReceipt {
  readonly receiptId: string;
  readonly freezeId: string;
  readonly epoch: number;
  readonly lease: LotteryEvidenceCaptureQuiescenceOwnerTerminationLeaseIdentity;
  readonly authorityId: string;
  readonly authorityPublicKeySha256: string;
  readonly evidenceReference: string;
  readonly evidenceSha256: string;
  readonly attestationSha256: string;
  readonly signatureSha256: string;
  readonly verifiedAt: string;
  readonly reconciledAt: string;
}

export interface LotteryEvidenceCaptureQuiescenceCoordinatorStatus {
  readonly schemaVersion: number;
  readonly mode: CoordinatorMode;
  readonly epoch: number;
  readonly freezeId: string | null;
  readonly freezeOwnerInstanceId: string | null;
  readonly freezeOwnerHost: string | null;
  readonly freezeOwnerPid: number | null;
  readonly freezeStartedAt: string | null;
  readonly participantManifestDigest: string;
  readonly lastErrorCode: string | null;
  readonly activeLeaseCount: number;
}

export interface LotteryEvidenceCaptureQuiescenceFreezeAttempt {
  readonly freezeId: string;
  readonly epoch: number;
  readonly ownerInstanceId: string;
  readonly ownerHost: string;
  readonly ownerPid: number;
  readonly startedAt: string;
  readonly participantManifestDigest: string;
}

export interface LotteryEvidenceCaptureQuiescenceFreezeCapability {
  readonly freezeId: string;
  readonly epoch: number;
  readonly ownerInstanceId: string;
  readonly participantManifestDigest: string;
}

export type LotteryEvidenceCaptureQuiescenceFreezeResult =
  | {
      readonly disposition: "frozen";
      readonly attempt: LotteryEvidenceCaptureQuiescenceFreezeAttempt;
      readonly capability: LotteryEvidenceCaptureQuiescenceFreezeCapability;
    }
  | {
      readonly disposition: "drain-pending";
      readonly attempt: LotteryEvidenceCaptureQuiescenceFreezeAttempt;
      readonly activeLeaseCount: number;
    };

export class LotteryEvidenceCaptureQuiescenceCoordinator {
  readonly databasePath: string;
  readonly coordinatorId: string;
  readonly participantManifestDigest: string;

  private readonly database: DatabaseSync;
  private readonly busyTimeoutMs: number;
  private readonly now: () => Date;
  private readonly hostId: string;
  private readonly processId: number;
  private readonly processInstanceId: string;
  private readonly ownerTerminationAuthorities = new Map<
    string,
    {
      readonly publicKey: KeyObject;
      readonly publicKeySha256: string;
    }
  >();
  private readonly freezeAttempts = new WeakMap<object, FreezeAttemptRecord>();
  private readonly freezeCapabilities = new WeakMap<
    object,
    FreezeCapabilityRecord
  >();
  private activeLocalScopes = 0;
  private closed = false;

  constructor(options: LotteryEvidenceCaptureQuiescenceCoordinatorOptions) {
    this.databasePath =
      canonicalizeLotteryEvidenceCaptureQuiescenceDatabasePath(
        options.databasePath,
      );
    this.coordinatorId = randomUUID();
    this.participantManifestDigest = manifestDigest();
    this.busyTimeoutMs = options.busyTimeoutMs ?? DEFAULT_BUSY_TIMEOUT_MS;
    validatePositiveInteger(this.busyTimeoutMs, "busyTimeoutMs", 60_000);
    this.now = options.now ?? (() => new Date());
    this.hostId = options.hostId ?? hostname();
    this.processId = options.processId ?? process.pid;
    this.processInstanceId = randomUUID();
    if (
      !this.hostId.trim() ||
      !Number.isSafeInteger(this.processId) ||
      this.processId < 1
    ) {
      throw new Error("Quiescence coordinator process identity is invalid");
    }
    for (const authority of options.ownerTerminationAuthorities ?? []) {
      if (
        !AUTHORITY_ID_PATTERN.test(authority.authorityId) ||
        this.ownerTerminationAuthorities.has(authority.authorityId)
      ) {
        throw new Error(
          "Owner-termination authority ID is malformed or duplicated",
        );
      }
      if (
        typeof authority.publicKeyPem !== "string" ||
        !authority.publicKeyPem.includes("-----BEGIN PUBLIC KEY-----")
      ) {
        throw new Error(
          "Owner-termination authority configuration must contain a public key PEM, never a private key",
        );
      }
      const publicKey = createPublicKey(authority.publicKeyPem);
      if (publicKey.asymmetricKeyType !== "ed25519") {
        throw new Error("Owner-termination authority keys must use Ed25519");
      }
      const publicKeyDer = publicKey.export({ type: "spki", format: "der" });
      const publicKeySha256 = createHash("sha256")
        .update(publicKeyDer)
        .digest("hex");
      this.ownerTerminationAuthorities.set(authority.authorityId, {
        publicKey,
        publicKeySha256,
      });
    }

    this.database = new DatabaseSync(this.databasePath);
    try {
      this.database.exec("PRAGMA journal_mode = WAL");
      this.database.exec("PRAGMA synchronous = FULL");
      this.database.exec("PRAGMA busy_timeout = " + this.busyTimeoutMs);
      this.initializeSchema();
      const initializedState = this.readState();
      if (
        initializedState &&
        initializedState.schema_version === SCHEMA_VERSION &&
        initializedState.participant_manifest_digest !==
          this.participantManifestDigest
      ) {
        throw new Error(
          "Quiescence participant manifest is incompatible; run " +
            "migrateLotteryEvidenceCaptureQuiescenceManifestV2ToV3() " +
            "while the coordinator is OPEN with zero active leases",
        );
      }
    } catch (error) {
      this.database.close();
      this.closed = true;
      throw error;
    }
  }

  private currentTime(): string {
    const value = this.now();
    if (!(value instanceof Date) || !Number.isFinite(value.getTime())) {
      throw new Error("Quiescence coordinator clock returned an invalid date");
    }
    return value.toISOString();
  }

  private ensureOpen(): void {
    if (this.closed) throw new Error("Quiescence coordinator is closed");
  }

  private transaction<T>(work: () => T): T {
    this.ensureOpen();
    this.database.exec("BEGIN IMMEDIATE");
    try {
      const result = work();
      this.database.exec("COMMIT");
      return result;
    } catch (error) {
      try {
        this.database.exec("ROLLBACK");
      } catch {
        /* transaction may already be closed */
      }
      throw error;
    }
  }

  private initializeSchema(): void {
    this.transaction(() => {
      this.database.exec(`
        CREATE TABLE IF NOT EXISTS lottery_evidence_capture_quiescence_state (
          singleton_id INTEGER PRIMARY KEY CHECK (singleton_id = 1),
          schema_version INTEGER NOT NULL,
          mode TEXT NOT NULL CHECK (mode IN ('OPEN', 'FREEZING', 'FROZEN', 'RECOVERY_REQUIRED')),
          epoch INTEGER NOT NULL CHECK (epoch >= 0),
          freeze_id TEXT,
          freeze_owner_instance_id TEXT,
          freeze_owner_host TEXT,
          freeze_owner_pid INTEGER,
          freeze_started_at TEXT,
          participant_manifest_digest TEXT NOT NULL,
          last_error_code TEXT,
          updated_at TEXT NOT NULL
        )
      `);
      this.database.exec(`
        CREATE TABLE IF NOT EXISTS lottery_evidence_capture_quiescence_operation_leases (
          lease_id TEXT PRIMARY KEY NOT NULL,
          epoch INTEGER NOT NULL CHECK (epoch >= 0),
          operation_kind TEXT NOT NULL,
          participant_ids_json TEXT NOT NULL,
          participant_manifest_digest TEXT NOT NULL,
          owner_host TEXT NOT NULL,
          owner_pid INTEGER NOT NULL,
          owner_instance_id TEXT NOT NULL,
          acquired_at TEXT NOT NULL
        )
      `);
      this.database.exec(`
        CREATE INDEX IF NOT EXISTS idx_lottery_evidence_quiescence_leases_epoch
        ON lottery_evidence_capture_quiescence_operation_leases(epoch, acquired_at)
      `);
      this.database.exec(`
        CREATE TABLE IF NOT EXISTS lottery_evidence_capture_quiescence_freeze_receipts (
          freeze_id TEXT PRIMARY KEY NOT NULL,
          epoch INTEGER NOT NULL,
          owner_instance_id TEXT NOT NULL,
          owner_host TEXT NOT NULL,
          owner_pid INTEGER NOT NULL,
          participant_manifest_digest TEXT NOT NULL,
          started_at TEXT NOT NULL,
          completed_at TEXT NOT NULL,
          result TEXT NOT NULL CHECK (result IN ('completed', 'aborted-before-diagnostic', 'diagnostic-failed')),
          active_lease_count INTEGER NOT NULL CHECK (active_lease_count >= 0),
          diagnostic_report_sha256 TEXT,
          reason_code TEXT
        )
      `);
      this.database.exec(`
        CREATE TABLE IF NOT EXISTS lottery_evidence_capture_quiescence_owner_termination_receipts (
          receipt_id TEXT PRIMARY KEY NOT NULL,
          freeze_id TEXT NOT NULL,
          epoch INTEGER NOT NULL CHECK (epoch >= 0),
          lease_id TEXT NOT NULL UNIQUE,
          lease_snapshot_json TEXT NOT NULL,
          authority_id TEXT NOT NULL,
          authority_public_key_sha256 TEXT NOT NULL,
          evidence_reference TEXT NOT NULL,
          evidence_sha256 TEXT NOT NULL,
          attestation_sha256 TEXT NOT NULL,
          signature_sha256 TEXT NOT NULL,
          verified_at TEXT NOT NULL,
          reconciled_at TEXT NOT NULL
        )
      `);
      this.database.exec(`
        CREATE INDEX IF NOT EXISTS idx_lottery_evidence_quiescence_owner_receipts_freeze
        ON lottery_evidence_capture_quiescence_owner_termination_receipts(freeze_id, reconciled_at)
      `);
      this.database.exec(`
        CREATE TRIGGER IF NOT EXISTS lottery_evidence_capture_quiescence_owner_receipts_no_update
        BEFORE UPDATE ON lottery_evidence_capture_quiescence_owner_termination_receipts
        BEGIN
          SELECT RAISE(ABORT, 'quiescence owner-termination receipts are append-only');
        END
      `);
      this.database.exec(`
        CREATE TRIGGER IF NOT EXISTS lottery_evidence_capture_quiescence_owner_receipts_no_delete
        BEFORE DELETE ON lottery_evidence_capture_quiescence_owner_termination_receipts
        BEGIN
          SELECT RAISE(ABORT, 'quiescence owner-termination receipts are append-only');
        END
      `);

      // Additive schema v3: do not rewrite legacy state, leases, freeze receipts,
      // or .33 owner-termination reconciliation receipts.
      const metadataTableExisted = Boolean(
        this.database
          .prepare(
            "SELECT 1 AS present FROM sqlite_master WHERE type = 'table' AND name = ?",
          )
          .get("lottery_evidence_capture_quiescence_metadata"),
      );
      this.database.exec(`
        CREATE TABLE IF NOT EXISTS lottery_evidence_capture_quiescence_metadata (
          singleton_id INTEGER PRIMARY KEY CHECK (singleton_id = 1),
          database_uuid TEXT NOT NULL UNIQUE,
          takeover_generation INTEGER NOT NULL CHECK (takeover_generation >= 0)
        )
      `);
      if (!metadataTableExisted) {
        this.database
          .prepare(
            `
          INSERT INTO lottery_evidence_capture_quiescence_metadata
            (singleton_id, database_uuid, takeover_generation)
          VALUES (1, ?, 0)
        `,
          )
          .run(randomUUID());
      }
      this.database.exec(`
        CREATE TABLE IF NOT EXISTS lottery_evidence_capture_quiescence_takeover_challenges (
          challenge_id TEXT PRIMARY KEY NOT NULL,
          challenge TEXT NOT NULL UNIQUE,
          created_at TEXT NOT NULL,
          expires_at TEXT NOT NULL,
          status TEXT NOT NULL CHECK (status IN ('PENDING', 'CONSUMED'))
        )
      `);
      this.database.exec(`
        CREATE INDEX IF NOT EXISTS idx_lottery_evidence_quiescence_takeover_challenges_status
        ON lottery_evidence_capture_quiescence_takeover_challenges(status, expires_at)
      `);
      this.database.exec(`
        CREATE TABLE IF NOT EXISTS lottery_evidence_capture_quiescence_takeover_receipts (
          receipt_id TEXT PRIMARY KEY NOT NULL,
          takeover_generation INTEGER NOT NULL UNIQUE CHECK (takeover_generation > 0),
          database_uuid TEXT NOT NULL,
          freeze_id TEXT NOT NULL,
          freeze_epoch INTEGER NOT NULL CHECK (freeze_epoch >= 1),
          prior_mode TEXT NOT NULL CHECK (prior_mode IN ('FREEZING', 'FROZEN')),
          prior_owner_instance_id TEXT NOT NULL,
          prior_owner_host TEXT NOT NULL,
          prior_owner_pid INTEGER NOT NULL CHECK (prior_owner_pid > 0),
          new_owner_instance_id TEXT NOT NULL,
          new_owner_host TEXT NOT NULL,
          new_owner_pid INTEGER NOT NULL CHECK (new_owner_pid > 0),
          challenge_id TEXT NOT NULL UNIQUE,
          challenge_sha256 TEXT NOT NULL,
          participant_manifest_digest TEXT NOT NULL,
          lease_inventory_sha256 TEXT NOT NULL,
          authority_id TEXT NOT NULL,
          authority_public_key_sha256 TEXT NOT NULL,
          evidence_reference TEXT NOT NULL,
          evidence_sha256 TEXT NOT NULL,
          attestation_sha256 TEXT NOT NULL,
          signature_sha256 TEXT NOT NULL,
          verified_at TEXT NOT NULL,
          taken_over_at TEXT NOT NULL
        )
      `);
      this.database.exec(`
        CREATE TRIGGER IF NOT EXISTS lottery_evidence_capture_quiescence_takeover_receipts_no_update
        BEFORE UPDATE ON lottery_evidence_capture_quiescence_takeover_receipts
        BEGIN
          SELECT RAISE(ABORT, 'quiescence takeover receipts are append-only');
        END
      `);
      this.database.exec(`
        CREATE TRIGGER IF NOT EXISTS lottery_evidence_capture_quiescence_takeover_receipts_no_delete
        BEFORE DELETE ON lottery_evidence_capture_quiescence_takeover_receipts
        BEGIN
          SELECT RAISE(ABORT, 'quiescence takeover receipts are append-only');
        END
      `);

      const existing = this.readState();
      if (!existing) {
        this.database
          .prepare(
            `
          INSERT INTO lottery_evidence_capture_quiescence_state (
            singleton_id, schema_version, mode, epoch, participant_manifest_digest, updated_at
          ) VALUES (1, ?, 'OPEN', 0, ?, ?)
        `,
          )
          .run(
            SCHEMA_VERSION,
            this.participantManifestDigest,
            this.currentTime(),
          );
        return;
      }

      const integrity = this.database
        .prepare("PRAGMA integrity_check")
        .get() as { integrity_check?: string } | undefined;
      if (integrity?.integrity_check !== "ok") {
        throw new Error(
          "Quiescence coordinator migration requires SQLite integrity_check=ok",
        );
      }
      const metadata = this.database
        .prepare(
          "SELECT database_uuid, takeover_generation FROM lottery_evidence_capture_quiescence_metadata WHERE singleton_id = 1",
        )
        .get() as
        { database_uuid: string; takeover_generation: number } | undefined;
      if (
        !metadata ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          metadata.database_uuid,
        ) ||
        !Number.isSafeInteger(metadata.takeover_generation) ||
        metadata.takeover_generation < 0
      ) {
        throw new Error("Quiescence coordinator metadata is malformed");
      }

      if (existing.schema_version === 1) {
        if (
          existing.mode !== "OPEN" ||
          this.getLeaseCount() !== 0 ||
          existing.participant_manifest_digest !==
            HISTORICAL_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_V1_DIGEST
        ) {
          throw new Error(
            "Quiescence schema v1 migration requires matching manifest, OPEN mode and zero active leases",
          );
        }
        this.database
          .prepare(
            "UPDATE lottery_evidence_capture_quiescence_state SET schema_version = ?, " +
              "participant_manifest_digest = ?, updated_at = ? WHERE singleton_id = 1 AND schema_version = 1",
          )
          .run(
            SCHEMA_VERSION,
            this.participantManifestDigest,
            this.currentTime(),
          );
        return;
      }

      if (existing.schema_version === 2) {
        if (
          existing.participant_manifest_digest !==
          HISTORICAL_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_V2_DIGEST
        ) {
          throw new Error(
            "Quiescence schema v2 migration requires the exact v2 participant manifest; state and evidence were not modified",
          );
        }
        if (
          (existing.mode === "FREEZING" || existing.mode === "FROZEN") &&
          (!existing.freeze_id ||
            !existing.freeze_owner_instance_id ||
            !existing.freeze_owner_host ||
            !existing.freeze_owner_pid ||
            !existing.freeze_started_at ||
            !isCanonicalUtcTimestamp(existing.freeze_started_at))
        ) {
          throw new Error(
            "Quiescence schema v2 migration found an incomplete active freeze identity",
          );
        }
        const update = this.database
          .prepare(
            "UPDATE lottery_evidence_capture_quiescence_state SET schema_version = 3 " +
              "WHERE singleton_id = 1 AND schema_version = 2 AND participant_manifest_digest = ?",
          )
          .run(
            HISTORICAL_LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_MANIFEST_V2_DIGEST,
          );
        if (Number(update.changes) !== 1) {
          throw new Error(
            "Quiescence schema v2 migration compare-and-swap failed",
          );
        }
        return;
      }

      if (existing.schema_version !== SCHEMA_VERSION) {
        throw new Error(
          "Quiescence coordinator schema version requires an explicit migration",
        );
      }
      if (
        existing.participant_manifest_digest !== this.participantManifestDigest
      ) {
        throw new Error(
          "Quiescence participant manifest is incompatible; run migrateLotteryEvidenceCaptureQuiescenceManifestV2ToV3() while the coordinator is OPEN with zero active leases",
        );
      }
    });
  }

  private readState(): CoordinatorStateRow | null {
    const row = this.database
      .prepare(
        "SELECT schema_version, mode, epoch, freeze_id, freeze_owner_instance_id, freeze_owner_host, " +
          "freeze_owner_pid, freeze_started_at, participant_manifest_digest, last_error_code " +
          "FROM lottery_evidence_capture_quiescence_state WHERE singleton_id = 1",
      )
      .get() as unknown as CoordinatorStateRow | undefined;
    return row ?? null;
  }

  private requireState(): CoordinatorStateRow {
    const state = this.readState();
    if (!state) throw new Error("Quiescence coordinator state row is missing");
    if (
      state.schema_version !== SCHEMA_VERSION ||
      state.participant_manifest_digest !== this.participantManifestDigest
    ) {
      throw new Error(
        "Quiescence coordinator state or participant manifest is incompatible",
      );
    }
    return state;
  }

  private normalizeParticipantIds(
    participantIds: readonly LotteryEvidenceCaptureQuiescenceParticipantId[],
  ): readonly LotteryEvidenceCaptureQuiescenceParticipantId[] {
    const unique = [...new Set(participantIds)];
    if (unique.length === 0 || unique.some((id) => !participantSet.has(id))) {
      throw new Error(
        "Quiescence operation contains an unknown or empty participant set",
      );
    }
    return Object.freeze(
      unique.sort() as LotteryEvidenceCaptureQuiescenceParticipantId[],
    );
  }

  private claimLease(
    operationKind: string,
    participantIds: readonly LotteryEvidenceCaptureQuiescenceParticipantId[],
  ): OperationContext {
    const normalized = this.normalizeParticipantIds(participantIds);
    return this.transaction(() => {
      const state = this.requireState();
      if (state.mode !== "OPEN") {
        throw new Error(
          "Quiescence coordinator rejects new operations while mode is " +
            state.mode,
        );
      }
      const leaseId = randomUUID();
      const acquiredAt = this.currentTime();
      this.database
        .prepare(
          `
        INSERT INTO lottery_evidence_capture_quiescence_operation_leases (
          lease_id, epoch, operation_kind, participant_ids_json, participant_manifest_digest,
          owner_host, owner_pid, owner_instance_id, acquired_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
        )
        .run(
          leaseId,
          state.epoch,
          operationKind,
          JSON.stringify(normalized),
          this.participantManifestDigest,
          this.hostId,
          this.processId,
          this.processInstanceId,
          acquiredAt,
        );
      return {
        coordinatorId: this.coordinatorId,
        leaseId,
        epoch: state.epoch,
        operationKind,
        participants: new Set(normalized),
        pendingNestedOperations: 0,
        nestedOperationWaiters: [],
        nestedErrors: [],
        active: true,
      };
    });
  }

  private releaseLease(context: OperationContext): void {
    this.transaction(() => {
      const row = this.database
        .prepare(
          "SELECT epoch, owner_instance_id FROM lottery_evidence_capture_quiescence_operation_leases WHERE lease_id = ?",
        )
        .get(context.leaseId) as
        { epoch: number; owner_instance_id: string } | undefined;
      if (
        !row ||
        row.epoch !== context.epoch ||
        row.owner_instance_id !== this.processInstanceId
      ) {
        throw new Error(
          "Quiescence operation lease is missing or owned by a different process instance",
        );
      }
      this.database
        .prepare(
          "DELETE FROM lottery_evidence_capture_quiescence_operation_leases WHERE lease_id = ? AND epoch = ? AND owner_instance_id = ?",
        )
        .run(context.leaseId, context.epoch, this.processInstanceId);
    });
  }

  private markRecoveryRequired(reasonCode: string): void {
    if (!REASON_PATTERN.test(reasonCode)) return;
    try {
      this.transaction(() => {
        this.database
          .prepare(
            "UPDATE lottery_evidence_capture_quiescence_state SET mode = 'RECOVERY_REQUIRED', " +
              "last_error_code = ?, updated_at = ? WHERE singleton_id = 1",
          )
          .run(reasonCode, this.currentTime());
      });
    } catch {
      // Failure to persist the fail-closed state must not trigger an OPEN fallback.
    }
  }

  private assertCoordinatorContext(context: OperationContext): void {
    if (context.coordinatorId !== this.coordinatorId) {
      throw new Error(
        "Quiescence operation context belongs to a different coordinator instance",
      );
    }
    if (!context.active)
      throw new Error("Quiescence operation context has already been released");
    this.ensureOpen();
    const state = this.requireState();
    if (state.mode !== "OPEN" && state.mode !== "FREEZING") {
      throw new Error(
        "Quiescence operation context cannot continue while mode is " +
          state.mode,
      );
    }
    if (context.epoch > state.epoch) {
      throw new Error(
        "Quiescence operation context epoch is ahead of durable coordinator state",
      );
    }
  }

  private assertParticipantAllowed(
    context: OperationContext,
    participantId: LotteryEvidenceCaptureQuiescenceParticipantId,
  ): void {
    this.assertCoordinatorContext(context);
    if (
      !participantSet.has(participantId) ||
      !context.participants.has(participantId)
    ) {
      throw new Error(
        "Quiescence participant is not permitted by the active operation lease: " +
          participantId,
      );
    }
  }

  private executeNestedWithinContext<T>(
    context: OperationContext,
    work: () => T | PromiseLike<T>,
  ): Promise<T> {
    this.assertCoordinatorContext(context);
    context.pendingNestedOperations += 1;
    const nested = this.executeWithinCurrentContext(work).catch((error) => {
      context.nestedErrors.push(error);
      throw error;
    });
    const scoped = nested.finally(() => {
      context.pendingNestedOperations -= 1;
      if (context.pendingNestedOperations === 0) {
        const waiters = context.nestedOperationWaiters.splice(0);
        for (const resolveWaiter of waiters) resolveWaiter();
      }
    });
    // The parent operation observes the failure after draining all children,
    // even when a caller accidentally drops the returned Promise.
    void scoped.catch(() => undefined);
    return scoped;
  }

  private async waitForNestedOperations(
    context: OperationContext,
  ): Promise<void> {
    while (context.pendingNestedOperations > 0) {
      await new Promise<void>((resolveWaiter) => {
        context.nestedOperationWaiters.push(resolveWaiter);
      });
    }
  }

  private async executeWithinCurrentContext<T>(
    work: () => T | PromiseLike<T>,
  ): Promise<T> {
    const value = await work();
    return value as T;
  }

  private async executeAsyncLease<T>(
    operationKind: string,
    participants: readonly LotteryEvidenceCaptureQuiescenceParticipantId[],
    work: () => T | PromiseLike<T>,
  ): Promise<T> {
    const context = this.claimLease(operationKind, participants);
    this.activeLocalScopes += 1;
    let value: T | undefined;
    let operationError: unknown;
    let operationFailed = false;
    try {
      value = await operationContextStorage.run(context, async () => {
        let result: T | undefined;
        let callbackError: unknown;
        let callbackFailed = false;
        try {
          result = (await work()) as T;
        } catch (error) {
          callbackFailed = true;
          callbackError = error;
        }
        await this.waitForNestedOperations(context);
        const additionalNestedErrors = callbackFailed
          ? context.nestedErrors.filter((error) => error !== callbackError)
          : context.nestedErrors;
        if (additionalNestedErrors.length > 0) {
          const errors = callbackFailed
            ? [callbackError, ...additionalNestedErrors]
            : [...additionalNestedErrors];
          throw new AggregateError(
            errors,
            "One or more nested quiescence participants failed",
          );
        }
        if (callbackFailed) throw callbackError;
        return result as T;
      });
    } catch (error) {
      operationFailed = true;
      operationError = error;
    }

    context.active = false;
    let releaseError: unknown;
    let releaseFailed = false;
    try {
      this.releaseLease(context);
    } catch (error) {
      releaseFailed = true;
      releaseError = error;
      this.markRecoveryRequired("operation_lease_release_failed");
    } finally {
      this.activeLocalScopes -= 1;
    }

    if (operationFailed && releaseFailed) {
      throw new AggregateError(
        [operationError, releaseError],
        "Operation failed and its quiescence lease could not be released",
      );
    }
    if (releaseFailed) throw releaseError;
    if (operationFailed) throw operationError;
    return value as T;
  }

  private executeSynchronousLease<T>(
    participantId: LotteryEvidenceCaptureQuiescenceParticipantId,
    work: () => T,
  ): T {
    const context = this.claimLease("direct:" + participantId, [participantId]);
    this.activeLocalScopes += 1;
    let value: T | undefined;
    let operationError: unknown;
    let operationFailed = false;
    let asyncCallbackReturnedPromise = false;
    try {
      value = operationContextStorage.run(context, () => {
        const result = work();
        if (isPromiseLike(result)) {
          asyncCallbackReturnedPromise = true;
          throw new Error(
            "Synchronous quiescence participant returned a Promise",
          );
        }
        return result;
      });
    } catch (error) {
      operationFailed = true;
      operationError = error;
    }

    context.active = false;
    let releaseError: unknown;
    let releaseFailed = false;
    if (asyncCallbackReturnedPromise) {
      // A synchronous scope cannot safely wait for async work. Preserve its
      // lease row and block all admission rather than pretending the callback
      // has stopped mutating when it may still be running.
      this.markRecoveryRequired("async_work_in_synchronous_participant");
      this.activeLocalScopes -= 1;
      throw operationError;
    }
    try {
      this.releaseLease(context);
    } catch (error) {
      releaseFailed = true;
      releaseError = error;
      this.markRecoveryRequired("synchronous_operation_lease_release_failed");
    } finally {
      this.activeLocalScopes -= 1;
    }

    if (operationFailed && releaseFailed) {
      throw new AggregateError(
        [operationError, releaseError],
        "Synchronous participant failed and its quiescence lease could not be released",
      );
    }
    if (releaseFailed) throw releaseError;
    if (operationFailed) throw operationError;
    return value as T;
  }

  private getLeaseCount(beforeEpoch?: number): number {
    const row = (
      beforeEpoch === undefined
        ? this.database
            .prepare(
              "SELECT COUNT(*) AS count FROM lottery_evidence_capture_quiescence_operation_leases",
            )
            .get()
        : this.database
            .prepare(
              "SELECT COUNT(*) AS count FROM lottery_evidence_capture_quiescence_operation_leases WHERE epoch < ?",
            )
            .get(beforeEpoch)
    ) as { count: number };
    return row.count;
  }

  private operationLeaseIdentity(
    row: OperationLeaseRow,
  ): LotteryEvidenceCaptureQuiescenceOwnerTerminationLeaseIdentity {
    return Object.freeze({
      leaseId: row.lease_id,
      epoch: row.epoch,
      operationKind: row.operation_kind,
      participantIds: Object.freeze(
        JSON.parse(row.participant_ids_json) as string[],
      ),
      participantManifestDigest: row.participant_manifest_digest,
      ownerHost: row.owner_host,
      ownerPid: row.owner_pid,
      ownerInstanceId: row.owner_instance_id,
      acquiredAt: row.acquired_at,
    });
  }

  private validateOwnerTerminationAttestation(
    attestation: LotteryEvidenceCaptureQuiescenceOwnerTerminationAttestation,
  ): {
    readonly payload: LotteryEvidenceCaptureQuiescenceOwnerTerminationAttestationPayload;
    readonly serializedPayload: string;
    readonly attestationSha256: string;
    readonly signatureSha256: string;
    readonly authorityPublicKeySha256: string;
  } {
    if (
      !attestation ||
      typeof attestation !== "object" ||
      !attestation.payload ||
      typeof attestation.payload !== "object"
    ) {
      throw new Error("A signed owner-termination attestation is required");
    }
    const supplied = attestation.payload;
    if (
      supplied.schemaVersion !== 1 ||
      supplied.decision !== "owner_terminated_no_further_writes" ||
      !AUTHORITY_ID_PATTERN.test(supplied.authorityId)
    ) {
      throw new Error(
        "Owner-termination attestation schema, decision or authority ID is invalid",
      );
    }
    const trustedAuthority = this.ownerTerminationAuthorities.get(
      supplied.authorityId,
    );
    if (!trustedAuthority) {
      throw new Error(
        "Owner-termination attestation authority is not trusted by this coordinator",
      );
    }
    const publicKey = trustedAuthority.publicKey;
    if (
      !supplied.reconciliation ||
      typeof supplied.reconciliation.freezeId !== "string" ||
      !supplied.reconciliation.freezeId.trim() ||
      !Number.isSafeInteger(supplied.reconciliation.epoch) ||
      supplied.reconciliation.epoch < 1
    ) {
      throw new Error(
        "Owner-termination attestation reconciliation identity is invalid",
      );
    }
    if (
      !supplied.lease ||
      typeof supplied.lease.leaseId !== "string" ||
      !supplied.lease.leaseId.trim() ||
      supplied.lease.leaseId.length > 128 ||
      !Number.isSafeInteger(supplied.lease.epoch) ||
      supplied.lease.epoch < 0 ||
      typeof supplied.lease.operationKind !== "string" ||
      !supplied.lease.operationKind.trim() ||
      supplied.lease.operationKind.length > 128 ||
      !Array.isArray(supplied.lease.participantIds) ||
      supplied.lease.participantIds.length === 0 ||
      typeof supplied.lease.participantManifestDigest !== "string" ||
      !DIGEST_PATTERN.test(supplied.lease.participantManifestDigest) ||
      supplied.lease.participantManifestDigest !==
        this.participantManifestDigest ||
      typeof supplied.lease.ownerHost !== "string" ||
      !supplied.lease.ownerHost.trim() ||
      supplied.lease.ownerHost.length > 255 ||
      !Number.isSafeInteger(supplied.lease.ownerPid) ||
      supplied.lease.ownerPid < 1 ||
      typeof supplied.lease.ownerInstanceId !== "string" ||
      !supplied.lease.ownerInstanceId.trim() ||
      supplied.lease.ownerInstanceId.length > 128 ||
      typeof supplied.lease.acquiredAt !== "string" ||
      !isCanonicalUtcTimestamp(supplied.lease.acquiredAt)
    ) {
      throw new Error(
        "Owner-termination attestation lease identity is invalid",
      );
    }
    const participantIds = [...supplied.lease.participantIds];
    if (
      participantIds.some(
        (id) => typeof id !== "string" || !participantSet.has(id),
      ) ||
      new Set(participantIds).size !== participantIds.length
    ) {
      throw new Error(
        "Owner-termination attestation participant set is invalid",
      );
    }
    if (
      !supplied.evidence ||
      typeof supplied.evidence.reference !== "string" ||
      !EVIDENCE_REFERENCE_PATTERN.test(supplied.evidence.reference) ||
      typeof supplied.evidence.sha256 !== "string" ||
      !DIGEST_PATTERN.test(supplied.evidence.sha256) ||
      typeof supplied.evidence.verifiedAt !== "string" ||
      !isCanonicalUtcTimestamp(supplied.evidence.verifiedAt) ||
      Date.parse(supplied.evidence.verifiedAt) > Date.parse(this.currentTime())
    ) {
      throw new Error(
        "Owner-termination attestation evidence reference, digest or time is invalid",
      );
    }
    if (typeof attestation.signatureBase64 !== "string") {
      throw new Error("Owner-termination attestation signature is missing");
    }
    const signature = Buffer.from(attestation.signatureBase64, "base64");
    if (
      signature.length !== 64 ||
      signature.toString("base64") !== attestation.signatureBase64
    ) {
      throw new Error(
        "Owner-termination attestation signature encoding is invalid",
      );
    }

    const payload: LotteryEvidenceCaptureQuiescenceOwnerTerminationAttestationPayload =
      Object.freeze({
        schemaVersion: 1,
        authorityId: supplied.authorityId,
        decision: supplied.decision,
        reconciliation: Object.freeze({
          freezeId: supplied.reconciliation.freezeId,
          epoch: supplied.reconciliation.epoch,
        }),
        lease: Object.freeze({
          leaseId: supplied.lease.leaseId,
          epoch: supplied.lease.epoch,
          operationKind: supplied.lease.operationKind,
          participantIds: Object.freeze(participantIds.sort()),
          participantManifestDigest: supplied.lease.participantManifestDigest,
          ownerHost: supplied.lease.ownerHost,
          ownerPid: supplied.lease.ownerPid,
          ownerInstanceId: supplied.lease.ownerInstanceId,
          acquiredAt: supplied.lease.acquiredAt,
        }),
        evidence: Object.freeze({
          reference: supplied.evidence.reference,
          sha256: supplied.evidence.sha256,
          verifiedAt: supplied.evidence.verifiedAt,
        }),
      });
    const serializedPayload =
      serializeLotteryEvidenceCaptureQuiescenceOwnerTerminationPayload(payload);
    if (
      !verifySignature(
        null,
        Buffer.from(serializedPayload, "utf8"),
        publicKey,
        signature,
      )
    ) {
      throw new Error(
        "Owner-termination attestation signature verification failed",
      );
    }
    return Object.freeze({
      payload,
      serializedPayload,
      attestationSha256: createHash("sha256")
        .update(serializedPayload, "utf8")
        .digest("hex"),
      signatureSha256: createHash("sha256").update(signature).digest("hex"),
      authorityPublicKeySha256: trustedAuthority.publicKeySha256,
    });
  }

  private validateFreezeAttempt(
    attempt: LotteryEvidenceCaptureQuiescenceFreezeAttempt,
  ): FreezeAttemptRecord {
    if (!attempt || typeof attempt !== "object")
      throw new Error("Quiescence freeze attempt is required");
    const record = this.freezeAttempts.get(attempt as object);
    if (
      !record ||
      record.freezeId !== attempt.freezeId ||
      record.epoch !== attempt.epoch ||
      record.ownerInstanceId !== this.processInstanceId
    ) {
      throw new Error(
        "Quiescence freeze attempt is forged, stale or owned by a different coordinator",
      );
    }
    return record;
  }

  private validateFreezeCapabilityRecord(
    capability: LotteryEvidenceCaptureQuiescenceFreezeCapability,
  ): FreezeCapabilityRecord {
    if (!capability || typeof capability !== "object") {
      throw new Error("Quiescence freeze capability is required");
    }
    const record = this.freezeCapabilities.get(capability as object);
    if (
      !record ||
      !record.active ||
      record.freezeId !== capability.freezeId ||
      record.epoch !== capability.epoch ||
      record.ownerInstanceId !== this.processInstanceId ||
      capability.participantManifestDigest !== this.participantManifestDigest
    ) {
      throw new Error(
        "Quiescence freeze capability is forged, stale, released or owned by another coordinator",
      );
    }
    return record;
  }

  runOperation<T>(
    operationKind: LotteryEvidenceCaptureQuiescenceOperationKind,
    work: () => T | PromiseLike<T>,
  ): Promise<T> {
    const knownOperation = Object.prototype.hasOwnProperty.call(
      LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_OPERATION_POLICIES,
      operationKind,
    );
    if (!knownOperation)
      return Promise.reject(new Error("Unknown quiescence operation kind"));
    const requested =
      LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_OPERATION_POLICIES[operationKind];
    const parent = operationContextStorage.getStore();
    if (parent) {
      try {
        this.assertCoordinatorContext(parent);
        const missing = requested.filter(
          (participant) => !parent.participants.has(participant),
        );
        if (missing.length > 0) {
          throw new Error(
            "Nested quiescence operation exceeds its parent participant scope: " +
              missing.join(", "),
          );
        }
      } catch (error) {
        return Promise.reject(error);
      }
      return this.executeNestedWithinContext(parent, work);
    }
    return this.executeAsyncLease(operationKind, requested, work);
  }

  runParticipant<T>(
    participantId: LotteryEvidenceCaptureQuiescenceParticipantId,
    work: () => T | PromiseLike<T>,
  ): Promise<T> {
    if (!participantSet.has(participantId)) {
      return Promise.reject(
        new Error("Unknown quiescence participant: " + participantId),
      );
    }
    const current = operationContextStorage.getStore();
    if (current) {
      try {
        this.assertParticipantAllowed(current, participantId);
      } catch (error) {
        return Promise.reject(error);
      }
      return this.executeNestedWithinContext(current, work);
    }
    return this.executeAsyncLease(
      "direct:" + participantId,
      [participantId],
      work,
    );
  }

  runSynchronousParticipant<T>(
    participantId: LotteryEvidenceCaptureQuiescenceParticipantId,
    work: () => T,
  ): T {
    if (!participantSet.has(participantId)) {
      throw new Error("Unknown quiescence participant: " + participantId);
    }
    const current = operationContextStorage.getStore();
    if (current) {
      this.assertParticipantAllowed(current, participantId);
      const value = work();
      if (isPromiseLike(value)) {
        current.active = false;
        this.markRecoveryRequired("async_work_in_synchronous_participant");
        throw new Error(
          "Synchronous quiescence participant returned a Promise",
        );
      }
      return value;
    }
    return this.executeSynchronousLease(participantId, work);
  }

  getCurrentOperationSnapshot(): LotteryEvidenceCaptureQuiescenceOperationSnapshot | null {
    const context = operationContextStorage.getStore();
    if (!context) return null;
    this.assertCoordinatorContext(context);
    return Object.freeze({
      leaseId: context.leaseId,
      epoch: context.epoch,
      operationKind: context.operationKind,
      participantIds: Object.freeze([...context.participants].sort()),
    });
  }

  getStatus(): LotteryEvidenceCaptureQuiescenceCoordinatorStatus {
    this.ensureOpen();
    const state = this.requireState();
    return Object.freeze({
      schemaVersion: state.schema_version,
      mode: state.mode,
      epoch: state.epoch,
      freezeId: state.freeze_id,
      freezeOwnerInstanceId: state.freeze_owner_instance_id,
      freezeOwnerHost: state.freeze_owner_host,
      freezeOwnerPid: state.freeze_owner_pid,
      freezeStartedAt: state.freeze_started_at,
      participantManifestDigest: state.participant_manifest_digest,
      lastErrorCode: state.last_error_code,
      activeLeaseCount: this.getLeaseCount(),
    });
  }

  listActiveLeases(): readonly LotteryEvidenceCaptureQuiescenceOperationLease[] {
    this.ensureOpen();
    const rows = this.database
      .prepare(
        "SELECT lease_id, epoch, operation_kind, participant_ids_json, participant_manifest_digest, " +
          "owner_host, owner_pid, owner_instance_id, acquired_at " +
          "FROM lottery_evidence_capture_quiescence_operation_leases " +
          "ORDER BY epoch ASC, acquired_at ASC, lease_id ASC",
      )
      .all() as unknown as OperationLeaseRow[];
    return Object.freeze(rows.map((row) => this.operationLeaseIdentity(row)));
  }

  beginFreeze(): LotteryEvidenceCaptureQuiescenceFreezeAttempt {
    const current = operationContextStorage.getStore();
    if (current)
      throw new Error(
        "A freeze cannot be started from inside an operation lease",
      );
    const record = this.transaction(() => {
      const state = this.requireState();
      if (state.mode !== "OPEN") {
        throw new Error(
          "Quiescence freeze requires OPEN mode; current mode is " + state.mode,
        );
      }
      if (!Number.isSafeInteger(state.epoch + 1)) {
        throw new Error("Quiescence coordinator epoch is exhausted");
      }
      const next: FreezeAttemptRecord = Object.freeze({
        freezeId: randomUUID(),
        epoch: state.epoch + 1,
        ownerInstanceId: this.processInstanceId,
        ownerHost: this.hostId,
        ownerPid: this.processId,
        startedAt: this.currentTime(),
        participantManifestDigest: this.participantManifestDigest,
      });
      this.database
        .prepare(
          "UPDATE lottery_evidence_capture_quiescence_state SET mode = 'FREEZING', epoch = ?, " +
            "freeze_id = ?, freeze_owner_instance_id = ?, freeze_owner_host = ?, freeze_owner_pid = ?, " +
            "freeze_started_at = ?, last_error_code = NULL, updated_at = ? WHERE singleton_id = 1 AND mode = 'OPEN'",
        )
        .run(
          next.epoch,
          next.freezeId,
          next.ownerInstanceId,
          next.ownerHost,
          next.ownerPid,
          next.startedAt,
          next.startedAt,
        );
      return next;
    });
    const attempt = Object.freeze({ ...record });
    this.freezeAttempts.set(attempt, record);
    return attempt;
  }

  async waitForDrain(
    attempt: LotteryEvidenceCaptureQuiescenceFreezeAttempt,
    timeoutMs: number,
    pollIntervalMs = DEFAULT_DRAIN_POLL_INTERVAL_MS,
  ): Promise<LotteryEvidenceCaptureQuiescenceFreezeResult> {
    validatePositiveInteger(timeoutMs, "timeoutMs", 3_600_000);
    validatePositiveInteger(pollIntervalMs, "pollIntervalMs", 60_000);
    const record = this.validateFreezeAttempt(attempt);
    const deadline = Date.now() + timeoutMs;

    while (true) {
      this.ensureOpen();
      const state = this.requireState();
      if (
        state.mode !== "FREEZING" ||
        state.freeze_id !== record.freezeId ||
        state.epoch !== record.epoch ||
        state.freeze_owner_instance_id !== this.processInstanceId
      ) {
        throw new Error(
          "Quiescence freeze ownership or state changed while draining",
        );
      }
      const activeLeaseCount = this.getLeaseCount(record.epoch);
      if (activeLeaseCount === 0) {
        const capabilityRecord = this.transaction(() => {
          const current = this.requireState();
          if (
            current.mode !== "FREEZING" ||
            current.freeze_id !== record.freezeId ||
            current.epoch !== record.epoch ||
            current.freeze_owner_instance_id !== this.processInstanceId
          ) {
            throw new Error(
              "Quiescence freeze ownership changed before FROZEN transition",
            );
          }
          if (this.getLeaseCount(record.epoch) !== 0) {
            throw new Error(
              "A pre-freeze operation lease appeared during the FROZEN transition",
            );
          }
          this.database
            .prepare(
              "UPDATE lottery_evidence_capture_quiescence_state SET mode = 'FROZEN', updated_at = ? " +
                "WHERE singleton_id = 1 AND mode = 'FREEZING' AND freeze_id = ? AND epoch = ?",
            )
            .run(this.currentTime(), record.freezeId, record.epoch);
          return record;
        });
        const capability: LotteryEvidenceCaptureQuiescenceFreezeCapability =
          Object.freeze({
            freezeId: capabilityRecord.freezeId,
            epoch: capabilityRecord.epoch,
            ownerInstanceId: capabilityRecord.ownerInstanceId,
            participantManifestDigest:
              capabilityRecord.participantManifestDigest,
          });
        this.freezeAttempts.delete(attempt as object);
        this.freezeCapabilities.set(capability, {
          ...capabilityRecord,
          active: true,
        });
        return { disposition: "frozen", attempt, capability };
      }

      const remainingMs = deadline - Date.now();
      if (remainingMs <= 0) {
        return { disposition: "drain-pending", attempt, activeLeaseCount };
      }
      await delay(Math.min(pollIntervalMs, remainingMs));
    }
  }

  async acquireFreeze(
    timeoutMs: number,
    pollIntervalMs = DEFAULT_DRAIN_POLL_INTERVAL_MS,
  ): Promise<LotteryEvidenceCaptureQuiescenceFreezeResult> {
    const attempt = this.beginFreeze();
    return this.waitForDrain(attempt, timeoutMs, pollIntervalMs);
  }

  beginOwnerTerminationReconciliation(
    attempt: LotteryEvidenceCaptureQuiescenceFreezeAttempt,
  ): {
    readonly disposition: "recovery-required";
    readonly freezeId: string;
    readonly epoch: number;
    readonly activeLeaseCount: number;
  } {
    if (this.activeLocalScopes !== 0) {
      throw new Error(
        "Owner-termination reconciliation cannot start while local operation scopes are active",
      );
    }
    const record = this.validateFreezeAttempt(attempt);
    const result = this.transaction(() => {
      const state = this.requireState();
      if (
        state.mode !== "FREEZING" ||
        state.freeze_id !== record.freezeId ||
        state.epoch !== record.epoch ||
        state.freeze_owner_instance_id !== this.processInstanceId ||
        state.participant_manifest_digest !== this.participantManifestDigest ||
        !state.freeze_started_at ||
        !isCanonicalUtcTimestamp(state.freeze_started_at)
      ) {
        throw new Error(
          "Owner-termination reconciliation requires the exact active freeze owner, epoch and manifest",
        );
      }
      const activeLeaseCount = this.getLeaseCount(record.epoch);
      if (activeLeaseCount === 0) {
        throw new Error(
          "No operation leases remain; wait for freeze drain instead of entering owner reconciliation",
        );
      }
      this.database
        .prepare(
          "UPDATE lottery_evidence_capture_quiescence_state SET mode = 'RECOVERY_REQUIRED', " +
            "last_error_code = ?, updated_at = ? WHERE singleton_id = 1 AND mode = 'FREEZING' AND freeze_id = ? AND epoch = ?",
        )
        .run(
          STALE_OWNER_RECONCILIATION_REASON,
          this.currentTime(),
          record.freezeId,
          record.epoch,
        );
      return {
        freezeId: record.freezeId,
        epoch: record.epoch,
        activeLeaseCount,
      };
    });
    this.freezeAttempts.delete(attempt as object);
    return Object.freeze({ disposition: "recovery-required", ...result });
  }

  reconcileAbandonedLease(
    attestation: LotteryEvidenceCaptureQuiescenceOwnerTerminationAttestation,
  ): LotteryEvidenceCaptureQuiescenceOwnerTerminationReconciliationReceipt {
    this.ensureOpen();
    const validated = this.validateOwnerTerminationAttestation(attestation);
    const payload = validated.payload;
    if (payload.lease.epoch >= payload.reconciliation.epoch) {
      throw new Error(
        "Owner-termination attestation lease epoch is not older than its freeze epoch",
      );
    }
    const initialState = this.requireState();
    if (
      initialState.mode !== "RECOVERY_REQUIRED" ||
      initialState.last_error_code !== STALE_OWNER_RECONCILIATION_REASON ||
      initialState.freeze_id !== payload.reconciliation.freezeId ||
      initialState.epoch !== payload.reconciliation.epoch ||
      initialState.participant_manifest_digest !==
        this.participantManifestDigest ||
      !initialState.freeze_started_at ||
      !isCanonicalUtcTimestamp(initialState.freeze_started_at) ||
      Date.parse(payload.lease.acquiredAt) >
        Date.parse(initialState.freeze_started_at) ||
      Date.parse(payload.evidence.verifiedAt) <
        Date.parse(initialState.freeze_started_at)
    ) {
      throw new Error(
        "Owner-termination reconciliation does not match the durable RECOVERY_REQUIRED case or post-freeze evidence time",
      );
    }

    const currentRow = this.database
      .prepare(
        "SELECT lease_id, epoch, operation_kind, participant_ids_json, participant_manifest_digest, " +
          "owner_host, owner_pid, owner_instance_id, acquired_at " +
          "FROM lottery_evidence_capture_quiescence_operation_leases WHERE lease_id = ?",
      )
      .get(payload.lease.leaseId) as unknown as OperationLeaseRow | undefined;
    if (
      !currentRow ||
      JSON.stringify(this.operationLeaseIdentity(currentRow)) !==
        JSON.stringify(payload.lease)
    ) {
      throw new Error(
        "Owner-termination attestation does not exactly match an active operation lease",
      );
    }

    return this.transaction(() => {
      const state = this.requireState();
      if (
        state.mode !== "RECOVERY_REQUIRED" ||
        state.last_error_code !== STALE_OWNER_RECONCILIATION_REASON ||
        state.freeze_id !== payload.reconciliation.freezeId ||
        state.epoch !== payload.reconciliation.epoch ||
        state.participant_manifest_digest !== this.participantManifestDigest ||
        !state.freeze_started_at ||
        !isCanonicalUtcTimestamp(state.freeze_started_at) ||
        Date.parse(payload.lease.acquiredAt) >
          Date.parse(state.freeze_started_at) ||
        Date.parse(payload.evidence.verifiedAt) <
          Date.parse(state.freeze_started_at)
      ) {
        throw new Error(
          "Owner-termination reconciliation case or evidence time changed before receipt commit",
        );
      }
      const row = this.database
        .prepare(
          "SELECT lease_id, epoch, operation_kind, participant_ids_json, participant_manifest_digest, " +
            "owner_host, owner_pid, owner_instance_id, acquired_at " +
            "FROM lottery_evidence_capture_quiescence_operation_leases WHERE lease_id = ?",
        )
        .get(payload.lease.leaseId) as unknown as OperationLeaseRow | undefined;
      if (
        !row ||
        JSON.stringify(this.operationLeaseIdentity(row)) !==
          JSON.stringify(payload.lease)
      ) {
        throw new Error(
          "Operation lease changed or was released before owner-termination receipt commit",
        );
      }

      const receiptId = randomUUID();
      const reconciledAt = this.currentTime();
      const leaseSnapshotJson = JSON.stringify(payload.lease);
      this.database
        .prepare(
          `
        INSERT INTO lottery_evidence_capture_quiescence_owner_termination_receipts (
          receipt_id, freeze_id, epoch, lease_id, lease_snapshot_json, authority_id,
          authority_public_key_sha256, evidence_reference, evidence_sha256,
          attestation_sha256, signature_sha256, verified_at, reconciled_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
        )
        .run(
          receiptId,
          payload.reconciliation.freezeId,
          payload.reconciliation.epoch,
          payload.lease.leaseId,
          leaseSnapshotJson,
          payload.authorityId,
          validated.authorityPublicKeySha256,
          payload.evidence.reference,
          payload.evidence.sha256,
          validated.attestationSha256,
          validated.signatureSha256,
          payload.evidence.verifiedAt,
          reconciledAt,
        );
      const deletion = this.database
        .prepare(
          "DELETE FROM lottery_evidence_capture_quiescence_operation_leases WHERE lease_id = ? AND epoch = ? AND owner_instance_id = ?",
        )
        .run(
          payload.lease.leaseId,
          payload.lease.epoch,
          payload.lease.ownerInstanceId,
        );
      if (Number(deletion.changes) !== 1) {
        throw new Error(
          "Exact owner-terminated operation lease could not be removed",
        );
      }
      return Object.freeze({
        receiptId,
        freezeId: payload.reconciliation.freezeId,
        epoch: payload.reconciliation.epoch,
        lease: payload.lease,
        authorityId: payload.authorityId,
        authorityPublicKeySha256: validated.authorityPublicKeySha256,
        evidenceReference: payload.evidence.reference,
        evidenceSha256: payload.evidence.sha256,
        attestationSha256: validated.attestationSha256,
        signatureSha256: validated.signatureSha256,
        verifiedAt: payload.evidence.verifiedAt,
        reconciledAt,
      });
    });
  }

  listOwnerTerminationReconciliationReceipts(): readonly LotteryEvidenceCaptureQuiescenceOwnerTerminationReconciliationReceipt[] {
    this.ensureOpen();
    const rows = this.database
      .prepare(
        "SELECT receipt_id, freeze_id, epoch, lease_id, lease_snapshot_json, authority_id, authority_public_key_sha256, " +
          "evidence_reference, evidence_sha256, attestation_sha256, signature_sha256, verified_at, reconciled_at " +
          "FROM lottery_evidence_capture_quiescence_owner_termination_receipts " +
          "ORDER BY reconciled_at ASC, receipt_id ASC",
      )
      .all() as unknown as OwnerTerminationReceiptRow[];
    return Object.freeze(
      rows.map((row) =>
        Object.freeze({
          receiptId: row.receipt_id,
          freezeId: row.freeze_id,
          epoch: row.epoch,
          lease: (() => {
            const snapshot = JSON.parse(
              row.lease_snapshot_json,
            ) as LotteryEvidenceCaptureQuiescenceOwnerTerminationLeaseIdentity;
            return Object.freeze({
              ...snapshot,
              participantIds: Object.freeze([...snapshot.participantIds]),
            });
          })(),
          authorityId: row.authority_id,
          authorityPublicKeySha256: row.authority_public_key_sha256,
          evidenceReference: row.evidence_reference,
          evidenceSha256: row.evidence_sha256,
          attestationSha256: row.attestation_sha256,
          signatureSha256: row.signature_sha256,
          verifiedAt: row.verified_at,
          reconciledAt: row.reconciled_at,
        }),
      ),
    );
  }

  abortFreezeBeforeDiagnostic(
    attempt: LotteryEvidenceCaptureQuiescenceFreezeAttempt,
    reasonCode: string,
  ): void {
    if (!REASON_PATTERN.test(reasonCode))
      throw new Error("Freeze abort reason code is malformed");
    const record = this.validateFreezeAttempt(attempt);
    this.transaction(() => {
      const state = this.requireState();
      if (
        state.mode !== "FREEZING" ||
        state.freeze_id !== record.freezeId ||
        state.epoch !== record.epoch ||
        state.freeze_owner_instance_id !== this.processInstanceId
      ) {
        throw new Error(
          "Only the owning coordinator may abort this pre-diagnostic freeze",
        );
      }
      const activeLeaseCount = this.getLeaseCount(record.epoch);
      this.database
        .prepare(
          `
        INSERT INTO lottery_evidence_capture_quiescence_freeze_receipts (
          freeze_id, epoch, owner_instance_id, owner_host, owner_pid,
          participant_manifest_digest, started_at, completed_at, result,
          active_lease_count, diagnostic_report_sha256, reason_code
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'aborted-before-diagnostic', ?, NULL, ?)
      `,
        )
        .run(
          record.freezeId,
          record.epoch,
          record.ownerInstanceId,
          record.ownerHost,
          record.ownerPid,
          record.participantManifestDigest,
          record.startedAt,
          this.currentTime(),
          activeLeaseCount,
          reasonCode,
        );
      this.database
        .prepare(
          "UPDATE lottery_evidence_capture_quiescence_state SET mode = 'OPEN', freeze_id = NULL, " +
            "freeze_owner_instance_id = NULL, freeze_owner_host = NULL, freeze_owner_pid = NULL, " +
            "freeze_started_at = NULL, last_error_code = ?, updated_at = ? WHERE singleton_id = 1",
        )
        .run(reasonCode, this.currentTime());
    });
    this.freezeAttempts.delete(attempt as object);
  }

  validateFreezeCapability(
    capability: LotteryEvidenceCaptureQuiescenceFreezeCapability,
  ): void {
    const record = this.validateFreezeCapabilityRecord(capability);
    const state = this.requireState();
    if (
      state.mode !== "FROZEN" ||
      state.freeze_id !== record.freezeId ||
      state.epoch !== record.epoch ||
      state.freeze_owner_instance_id !== this.processInstanceId ||
      state.participant_manifest_digest !== this.participantManifestDigest ||
      this.getLeaseCount(record.epoch) !== 0
    ) {
      throw new Error(
        "Quiescence freeze capability no longer matches durable FROZEN state",
      );
    }
  }

  completeFreeze(
    capability: LotteryEvidenceCaptureQuiescenceFreezeCapability,
    diagnosticReportSha256: string,
  ): void {
    if (!DIGEST_PATTERN.test(diagnosticReportSha256)) {
      throw new Error(
        "Successful diagnostic report SHA-256 digest is malformed",
      );
    }
    const record = this.validateFreezeCapabilityRecord(capability);
    this.transaction(() => {
      const state = this.requireState();
      if (
        state.mode !== "FROZEN" ||
        state.freeze_id !== record.freezeId ||
        state.epoch !== record.epoch ||
        state.freeze_owner_instance_id !== this.processInstanceId ||
        this.getLeaseCount(record.epoch) !== 0
      ) {
        throw new Error(
          "Quiescence freeze cannot complete without exact FROZEN ownership and zero active leases",
        );
      }
      const completedAt = this.currentTime();
      this.database
        .prepare(
          `
        INSERT INTO lottery_evidence_capture_quiescence_freeze_receipts (
          freeze_id, epoch, owner_instance_id, owner_host, owner_pid,
          participant_manifest_digest, started_at, completed_at, result,
          active_lease_count, diagnostic_report_sha256, reason_code
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'completed', 0, ?, NULL)
      `,
        )
        .run(
          record.freezeId,
          record.epoch,
          record.ownerInstanceId,
          record.ownerHost,
          record.ownerPid,
          record.participantManifestDigest,
          record.startedAt,
          completedAt,
          diagnosticReportSha256,
        );
      this.database
        .prepare(
          "UPDATE lottery_evidence_capture_quiescence_state SET mode = 'OPEN', freeze_id = NULL, " +
            "freeze_owner_instance_id = NULL, freeze_owner_host = NULL, freeze_owner_pid = NULL, " +
            "freeze_started_at = NULL, last_error_code = NULL, updated_at = ? WHERE singleton_id = 1",
        )
        .run(completedAt);
    });
    record.active = false;
    this.freezeCapabilities.delete(capability as object);
  }

  failFreeze(
    capability: LotteryEvidenceCaptureQuiescenceFreezeCapability,
    reasonCode: string,
  ): void {
    if (!REASON_PATTERN.test(reasonCode))
      throw new Error("Freeze failure reason code is malformed");
    const record = this.validateFreezeCapabilityRecord(capability);
    this.transaction(() => {
      const state = this.requireState();
      if (
        state.mode !== "FROZEN" ||
        state.freeze_id !== record.freezeId ||
        state.epoch !== record.epoch ||
        state.freeze_owner_instance_id !== this.processInstanceId
      ) {
        throw new Error(
          "Quiescence freeze failure cannot be recorded without exact FROZEN ownership",
        );
      }
      this.database
        .prepare(
          `
        INSERT INTO lottery_evidence_capture_quiescence_freeze_receipts (
          freeze_id, epoch, owner_instance_id, owner_host, owner_pid,
          participant_manifest_digest, started_at, completed_at, result,
          active_lease_count, diagnostic_report_sha256, reason_code
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'diagnostic-failed', ?, NULL, ?)
      `,
        )
        .run(
          record.freezeId,
          record.epoch,
          record.ownerInstanceId,
          record.ownerHost,
          record.ownerPid,
          record.participantManifestDigest,
          record.startedAt,
          this.currentTime(),
          this.getLeaseCount(record.epoch),
          reasonCode,
        );
      this.database
        .prepare(
          "UPDATE lottery_evidence_capture_quiescence_state SET mode = 'RECOVERY_REQUIRED', " +
            "last_error_code = ?, updated_at = ? WHERE singleton_id = 1",
        )
        .run(reasonCode, this.currentTime());
    });
    record.active = false;
    this.freezeCapabilities.delete(capability as object);
  }

  close(): void {
    if (this.closed) return;
    if (this.activeLocalScopes !== 0) {
      throw new Error(
        "Quiescence coordinator cannot close while local operation scopes are active",
      );
    }
    this.database.close();
    this.closed = true;
  }
}
