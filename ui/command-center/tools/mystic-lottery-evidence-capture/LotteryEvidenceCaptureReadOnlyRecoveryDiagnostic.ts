import { createHash } from "node:crypto";
import {
  copyFileSync,
  createReadStream,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  statSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

import type { LotteryEvidenceCaptureRecoveryLiveStatePointer } from "./LotteryEvidenceCaptureRecoveryActivation.js";
import {
  verifyLotteryEvidenceCaptureRecoverySnapshot,
  createLotteryEvidenceCaptureRecoverySnapshot,
  type LotteryEvidenceCaptureRecoverySnapshot,
} from "./LotteryEvidenceCaptureRecoverySnapshot.js";
import {
  serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  type LotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  type LotteryEvidenceCaptureIndependentRecoveryAnchorTrustedKeyResolver,
} from "./LotteryEvidenceCaptureIndependentRecoveryAnchor.js";
import type { LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver } from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import type { LotteryEvidenceCaptureQuiescenceFreezeCapability } from "./LotteryEvidenceCaptureQuiescenceCoordinator.js";
import {
  assertLotteryEvidenceCaptureQuiescenceDependencyGraph,
  type LotteryEvidenceCaptureQuiescenceCoordinatorDependency,
} from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";

const POINTER_TABLE = "lottery_evidence_capture_recovery_live_pointer";
const REGISTRY_TABLE = "lottery_evidence_capture_recovery_target_pair_registry";
const AUDIT_EVENTS_TABLE = "lottery_evidence_capture_audit_events";
const AUDIT_CHAIN_TABLE = "lottery_evidence_capture_audit_chain";
const OUTBOX_TABLE = "lottery_evidence_capture_audit_checkpoint_outbox";
const ARCHIVE_TABLE = "lottery_evidence_capture_checkpoint_archive";
const REGISTRY_FILENAME = "recovery-target-pair-registry.sqlite";
const DIRECTORY_PATTERN = /^recovery-candidate-[A-Za-z0-9_-]+$/;
const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const DIGEST_PATTERN = /^[a-f0-9]{64}$/;

interface RegistryRow {
  readonly pair_identity: string;
  readonly audit_store_id: string;
  readonly archive_store_id: string;
  readonly directory_name: string;
  readonly snapshot_created_at: string;
  readonly payload_digest: string;
}

export interface LotteryEvidenceCaptureReadOnlyRecoveryDiagnosticOptions {
  /** Canonical coordinator and opaque capability returned by a completed freeze drain. */
  readonly dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency;
  readonly freezeCapability: LotteryEvidenceCaptureQuiescenceFreezeCapability;
  readonly activationDatabasePath: string;
  readonly targetRootDirectory: string;
  /** Obtain this statement from the independent anchor authority, not local SQLite. */
  readonly anchor: LotteryEvidenceCaptureIndependentRecoveryAnchorStatement;
  readonly anchorTrustedKeys: LotteryEvidenceCaptureIndependentRecoveryAnchorTrustedKeyResolver;
  readonly archiveTrustedKeys: LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver;
}

export interface LotteryEvidenceCaptureReadOnlyRecoveryDiagnosticReport {
  readonly schemaVersion: 1;
  readonly generatedAt: string;
  readonly status: "verified" | "recovery-required";
  readonly readOnly: true;
  readonly sourceSnapshot:
    "not-created" | "temporary-copy-of-quiesced-local-files";
  readonly captureAdmissionFrozen: boolean;
  readonly pointer: LotteryEvidenceCaptureRecoveryLiveStatePointer | null;
  readonly registry: {
    readonly pairIdentity: string;
    readonly auditStoreId: string;
    readonly archiveStoreId: string;
    readonly directoryName: string;
    readonly snapshotCreatedAt: string;
    readonly payloadDigest: string;
  } | null;
  readonly snapshot: {
    readonly currentPayloadDigest: string;
    readonly seedPayloadDigest: string;
    readonly seedDigestMatchesPointer: boolean;
    readonly valid: boolean;
    readonly anchorSequence: number;
    readonly auditEventCount: number;
    readonly archiveEntryCount: number;
    readonly errors: readonly string[];
  } | null;
  readonly sqlite: {
    readonly integrity: Readonly<Record<string, "ok">>;
    readonly sourceFiles: readonly {
      readonly role: string;
      readonly component: "database" | "wal" | "shm";
      readonly sha256: string;
      readonly sizeBytes: number;
    }[];
  } | null;
  readonly errors: readonly string[];
}

async function sha256File(path: string): Promise<string> {
  return await new Promise<string>((resolveHash, rejectHash) => {
    const hash = createHash("sha256");
    const stream = createReadStream(path);
    stream.on("data", (chunk) => hash.update(chunk));
    stream.on("error", rejectHash);
    stream.on("end", () => resolveHash(hash.digest("hex")));
  });
}

function exactKeys(value: unknown, expected: readonly string[]): boolean {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const keys = Object.keys(value as Record<string, unknown>).sort();
  const wanted = [...expected].sort();
  return (
    keys.length === wanted.length &&
    keys.every((key, index) => key === wanted[index])
  );
}

function isValidPointer(
  value: unknown,
): value is LotteryEvidenceCaptureRecoveryLiveStatePointer {
  if (
    !exactKeys(value, [
      "generation",
      "activationId",
      "payloadDigest",
      "auditStoreId",
      "archiveStoreId",
    ])
  )
    return false;
  const pointer = value as Record<string, unknown>;
  return (
    Number.isSafeInteger(pointer.generation) &&
    (pointer.generation as number) >= 1 &&
    typeof pointer.activationId === "string" &&
    ID_PATTERN.test(pointer.activationId) &&
    typeof pointer.auditStoreId === "string" &&
    ID_PATTERN.test(pointer.auditStoreId) &&
    typeof pointer.archiveStoreId === "string" &&
    ID_PATTERN.test(pointer.archiveStoreId) &&
    pointer.auditStoreId !== pointer.archiveStoreId &&
    typeof pointer.payloadDigest === "string" &&
    DIGEST_PATTERN.test(pointer.payloadDigest)
  );
}

function sameCanonicalPath(left: string, right: string): boolean {
  const a = resolve(left);
  const b = resolve(right);
  return process.platform === "win32"
    ? a.toLowerCase() === b.toLowerCase()
    : a === b;
}

function assertRegularNonSymlinkFile(path: string): void {
  const info = lstatSync(path);
  if (info.isSymbolicLink() || !info.isFile()) {
    throw new Error("diagnostic_source_not_regular_file:" + basename(path));
  }
  if (!sameCanonicalPath(realpathSync(path), resolve(path))) {
    throw new Error("diagnostic_source_path_redirected:" + basename(path));
  }
}

function fingerprint(path: string): string {
  const info = statSync(path, { bigint: true });
  return [info.dev, info.ino, info.size, info.mtimeNs, info.ctimeNs].join(":");
}

/**
 * Copy the main DB and any WAL/SHM sidecars into a private temporary directory.
 * SQLite is opened only on these copies, never on the source files. The caller
 * must freeze capture and recovery mutations for a coherent cross-file snapshot.
 */
interface SourceSnapshotManifestItem {
  readonly path: string;
  readonly component: "database" | "wal" | "shm";
  readonly fingerprint: string;
  readonly sha256: string;
  readonly sizeBytes: number;
}

async function assertSourceSnapshotUnchanged(
  manifest: readonly SourceSnapshotManifestItem[],
): Promise<void> {
  for (const item of manifest) {
    if (!existsSync(item.path)) {
      throw new Error(
        "diagnostic_source_changed_after_copy:" + basename(item.path),
      );
    }
    assertRegularNonSymlinkFile(item.path);
    if (
      fingerprint(item.path) !== item.fingerprint ||
      statSync(item.path).size !== item.sizeBytes ||
      (await sha256File(item.path)) !== item.sha256
    ) {
      throw new Error(
        "diagnostic_source_changed_after_copy:" + basename(item.path),
      );
    }
  }
}

async function copySqliteSnapshot(
  sourcePath: string,
  destinationDirectory: string,
): Promise<{
  readonly databasePath: string;
  readonly hashes: readonly {
    readonly component: "database" | "wal" | "shm";
    readonly sha256: string;
    readonly sizeBytes: number;
  }[];
  readonly sourceManifest: readonly SourceSnapshotManifestItem[];
}> {
  assertRegularNonSymlinkFile(sourcePath);
  const sourcePaths = [
    { path: sourcePath, component: "database" as const, required: true },
    { path: sourcePath + "-wal", component: "wal" as const, required: false },
    { path: sourcePath + "-shm", component: "shm" as const, required: false },
  ];
  const before = new Map<string, SourceSnapshotManifestItem>();
  for (const item of sourcePaths) {
    if (!existsSync(item.path)) {
      if (item.required)
        throw new Error(
          "diagnostic_source_database_missing:" + basename(item.path),
        );
      continue;
    }
    assertRegularNonSymlinkFile(item.path);
    before.set(item.path, {
      path: item.path,
      component: item.component,
      fingerprint: fingerprint(item.path),
      sha256: await sha256File(item.path),
      sizeBytes: statSync(item.path).size,
    });
  }

  const destinationPath = join(destinationDirectory, basename(sourcePath));
  const hashes: Array<{
    component: "database" | "wal" | "shm";
    sha256: string;
    sizeBytes: number;
  }> = [];
  for (const item of sourcePaths) {
    const source = before.get(item.path);
    if (!source) continue;
    if (item.component !== "shm") {
      const destination =
        item.component === "database"
          ? destinationPath
          : destinationPath + "-wal";
      copyFileSync(item.path, destination);
      if (
        (await sha256File(destination)) !== source.sha256 ||
        statSync(destination).size !== source.sizeBytes
      ) {
        throw new Error(
          "diagnostic_copy_digest_mismatch:" + basename(item.path),
        );
      }
    }
    hashes.push({
      component: item.component,
      sha256: source.sha256,
      sizeBytes: source.sizeBytes,
    });
  }
  for (const item of sourcePaths) {
    const existedBefore = before.has(item.path);
    const existsAfter = existsSync(item.path);
    if (existedBefore && existsAfter) assertRegularNonSymlinkFile(item.path);
    if (
      existedBefore !== existsAfter ||
      (existedBefore &&
        fingerprint(item.path) !== before.get(item.path)!.fingerprint)
    ) {
      throw new Error(
        "diagnostic_source_changed_during_copy:" + basename(item.path),
      );
    }
  }
  return {
    databasePath: destinationPath,
    hashes: Object.freeze(hashes),
    sourceManifest: Object.freeze([...before.values()]),
  };
}

function openReadOnlyDatabase(path: string): DatabaseSync {
  const database = new DatabaseSync(path, { readOnly: true, timeout: 5000 });
  try {
    // query_only is connection-local; no source database is opened by this helper.
    database.exec("PRAGMA query_only = ON");
    const setting = database.prepare("PRAGMA query_only").get() as
      { query_only?: number } | undefined;
    if (setting?.query_only !== 1)
      throw new Error("diagnostic_sqlite_query_only_not_enabled");
    return database;
  } catch (error) {
    database.close();
    throw error;
  }
}

function assertTableColumns(
  database: DatabaseSync,
  table: string,
  columns: readonly string[],
): void {
  const rows = database
    .prepare("PRAGMA table_info('" + table + "')")
    .all() as unknown as Array<{ name: string }>;
  const actual = rows.map((row) => row.name).sort();
  const expected = [...columns].sort();
  if (
    actual.length !== expected.length ||
    actual.some((name, index) => name !== expected[index])
  ) {
    throw new Error("diagnostic_schema_mismatch:" + table);
  }
}

function integrityCheck(database: DatabaseSync, role: string): void {
  const rows = database
    .prepare("PRAGMA integrity_check")
    .all() as unknown as Array<{ integrity_check: string }>;
  if (rows.length !== 1 || rows[0].integrity_check !== "ok") {
    throw new Error(
      "diagnostic_sqlite_integrity_failed:" +
        role +
        ":" +
        rows.map((row) => row.integrity_check).join("|"),
    );
  }
}

function readPointer(
  database: DatabaseSync,
): LotteryEvidenceCaptureRecoveryLiveStatePointer | null {
  assertTableColumns(database, POINTER_TABLE, [
    "singleton_id",
    "generation",
    "activation_id",
    "payload_digest",
    "audit_store_id",
    "archive_store_id",
  ]);
  const rows = database
    .prepare(
      "SELECT generation, activation_id, payload_digest, audit_store_id, archive_store_id " +
        "FROM " +
        POINTER_TABLE +
        " WHERE singleton_id = 1",
    )
    .all() as unknown as Array<{
    generation: number;
    activation_id: string;
    payload_digest: string;
    audit_store_id: string;
    archive_store_id: string;
  }>;
  if (rows.length === 0) return null;
  if (rows.length !== 1)
    throw new Error("diagnostic_activation_pointer_cardinality_invalid");
  const row = rows[0];
  const pointer = {
    generation: row.generation,
    activationId: row.activation_id,
    payloadDigest: row.payload_digest,
    auditStoreId: row.audit_store_id,
    archiveStoreId: row.archive_store_id,
  };
  if (!isValidPointer(pointer))
    throw new Error("diagnostic_activation_pointer_malformed");
  return Object.freeze(pointer);
}

function readRegistryRow(
  database: DatabaseSync,
  pointer: LotteryEvidenceCaptureRecoveryLiveStatePointer,
): RegistryRow {
  assertTableColumns(database, REGISTRY_TABLE, [
    "pair_identity",
    "audit_store_id",
    "archive_store_id",
    "directory_name",
    "snapshot_created_at",
    "payload_digest",
    "registered_at",
  ]);
  const rows = database
    .prepare(
      "SELECT pair_identity, audit_store_id, archive_store_id, directory_name, " +
        "snapshot_created_at, payload_digest FROM " +
        REGISTRY_TABLE +
        " WHERE audit_store_id = ? OR archive_store_id = ?",
    )
    .all(
      pointer.auditStoreId,
      pointer.archiveStoreId,
    ) as unknown as RegistryRow[];
  if (rows.length !== 1)
    throw new Error("diagnostic_registry_pair_missing_or_ambiguous");
  const row = rows[0];
  if (
    row.audit_store_id !== pointer.auditStoreId ||
    row.archive_store_id !== pointer.archiveStoreId ||
    row.payload_digest !== pointer.payloadDigest ||
    !ID_PATTERN.test(row.pair_identity) ||
    !DIRECTORY_PATTERN.test(row.directory_name) ||
    !Number.isFinite(Date.parse(row.snapshot_created_at)) ||
    new Date(row.snapshot_created_at).toISOString() !== row.snapshot_created_at
  ) {
    throw new Error("diagnostic_pointer_registry_pair_mismatch");
  }
  return row;
}

function readSnapshotPayload(
  audit: DatabaseSync,
  archive: DatabaseSync,
  createdAt: string,
) {
  assertTableColumns(audit, AUDIT_EVENTS_TABLE, [
    "idempotency_key",
    "event_type",
    "event_json",
    "appended_at",
  ]);
  assertTableColumns(audit, AUDIT_CHAIN_TABLE, [
    "sequence",
    "idempotency_key",
    "event_hash",
    "previous_chain_hash",
    "chain_hash",
    "algorithm_version",
  ]);
  assertTableColumns(audit, OUTBOX_TABLE, [
    "checkpoint_sequence",
    "checkpoint_json",
    "state",
    "archive_entry_json",
    "archive_record_id",
    "created_at",
  ]);
  assertTableColumns(archive, ARCHIVE_TABLE, [
    "archive_sequence",
    "archive_record_id",
    "canonical_entry",
  ]);

  const events = audit
    .prepare(
      "SELECT idempotency_key, event_json FROM " +
        AUDIT_EVENTS_TABLE +
        " ORDER BY appended_at ASC, idempotency_key ASC",
    )
    .all() as unknown as Array<{ idempotency_key: string; event_json: string }>;
  const chain = audit
    .prepare(
      "SELECT sequence, idempotency_key, event_hash, previous_chain_hash, chain_hash, algorithm_version " +
        "FROM " +
        AUDIT_CHAIN_TABLE +
        " ORDER BY sequence ASC",
    )
    .all() as unknown as Array<{
    sequence: number;
    idempotency_key: string;
    event_hash: string;
    previous_chain_hash: string;
    chain_hash: string;
    algorithm_version: 1;
  }>;
  const outbox = audit
    .prepare(
      "SELECT checkpoint_sequence, checkpoint_json, state, archive_entry_json, archive_record_id, created_at " +
        "FROM " +
        OUTBOX_TABLE +
        " ORDER BY checkpoint_sequence ASC",
    )
    .all() as unknown as Array<{
    checkpoint_sequence: number;
    checkpoint_json: string;
    state: "pending" | "prepared" | "archived_verified";
    archive_entry_json: string | null;
    archive_record_id: string | null;
    created_at: string;
  }>;
  const archiveRows = archive
    .prepare(
      "SELECT archive_sequence, archive_record_id, canonical_entry FROM " +
        ARCHIVE_TABLE +
        " ORDER BY archive_sequence ASC",
    )
    .all() as unknown as Array<{
    archive_sequence: number;
    archive_record_id: string;
    canonical_entry: string;
  }>;

  return {
    schemaVersion: 1 as const,
    createdAt,
    auditEvents: events.map((row) => ({
      idempotencyKey: row.idempotency_key,
      eventJson: row.event_json,
    })),
    auditChain: chain.map((row) => ({
      sequence: row.sequence,
      idempotencyKey: row.idempotency_key,
      eventHash: row.event_hash,
      previousChainHash: row.previous_chain_hash,
      chainHash: row.chain_hash,
      algorithmVersion: row.algorithm_version,
    })),
    checkpointOutbox: outbox.map((row) => ({
      checkpointSequence: row.checkpoint_sequence,
      checkpointJson: row.checkpoint_json,
      state: row.state,
      archiveEntryJson: row.archive_entry_json,
      archiveRecordId: row.archive_record_id,
      createdAt: row.created_at,
    })),
    archiveEntries: archiveRows.map((row) => row.canonical_entry),
  };
}

function emptyReport(input: {
  readonly generatedAt: string;
  readonly errors: readonly string[];
  readonly captureAdmissionFrozen: boolean;
}): LotteryEvidenceCaptureReadOnlyRecoveryDiagnosticReport {
  return Object.freeze({
    schemaVersion: 1,
    generatedAt: input.generatedAt,
    status: "recovery-required",
    readOnly: true,
    sourceSnapshot: "not-created",
    captureAdmissionFrozen: input.captureAdmissionFrozen,
    pointer: null,
    registry: null,
    snapshot: null,
    sqlite: null,
    errors: Object.freeze([...input.errors]),
  });
}

/**
 * Produce a bounded evidence report using temporary copies of the SQLite files.
 * This function never opens a source database with SQLite and never writes to
 * source DB/WAL/SHM files. A coordinator-issued freeze capability is validated
 * before and after the copy so a caller-supplied boolean cannot assert
 * quiescence.
 */
export async function createLotteryEvidenceCaptureReadOnlyRecoveryDiagnostic(
  options: LotteryEvidenceCaptureReadOnlyRecoveryDiagnosticOptions,
): Promise<LotteryEvidenceCaptureReadOnlyRecoveryDiagnosticReport> {
  const generatedAt = new Date().toISOString();
  let coordinator: ReturnType<
    typeof assertLotteryEvidenceCaptureQuiescenceDependencyGraph
  >["coordinator"];
  try {
    coordinator = assertLotteryEvidenceCaptureQuiescenceDependencyGraph([
      options.dependency,
    ]).coordinator;
    coordinator.validateFreezeCapability(options.freezeCapability);
  } catch (error) {
    const detail =
      error instanceof Error
        ? error.message
        : "unknown_freeze_validation_error";
    return emptyReport({
      generatedAt,
      captureAdmissionFrozen: false,
      errors: [
        "diagnostic_requires_valid_coordinator_freeze_capability:" + detail,
      ],
    });
  }

  const errors: string[] = [];
  const sourceFiles: Array<{
    role: string;
    component: "database" | "wal" | "shm";
    sha256: string;
    sizeBytes: number;
  }> = [];
  const sourceManifest: SourceSnapshotManifestItem[] = [];
  const integrity: Record<string, "ok"> = {};
  const databases: DatabaseSync[] = [];
  let pointer: LotteryEvidenceCaptureRecoveryLiveStatePointer | null = null;
  let registry: LotteryEvidenceCaptureReadOnlyRecoveryDiagnosticReport["registry"] =
    null;
  let snapshotResult: LotteryEvidenceCaptureReadOnlyRecoveryDiagnosticReport["snapshot"] =
    null;
  const temporaryRoot = mkdtempSync(
    join(tmpdir(), "xosomb-recovery-diagnostic-"),
  );
  try {
    const targetRoot = realpathSync(resolve(options.targetRootDirectory));
    const registrySourcePath = join(targetRoot, REGISTRY_FILENAME);
    const activationSourcePath = resolve(options.activationDatabasePath);
    const activationCopyDir = join(temporaryRoot, "activation");
    const registryCopyDir = join(temporaryRoot, "registry");
    mkdirSync(activationCopyDir);
    mkdirSync(registryCopyDir);

    const activationCopy = await copySqliteSnapshot(
      activationSourcePath,
      activationCopyDir,
    );
    const registryCopy = await copySqliteSnapshot(
      registrySourcePath,
      registryCopyDir,
    );
    sourceFiles.push(
      ...activationCopy.hashes.map((item) => ({ role: "activation", ...item })),
    );
    sourceFiles.push(
      ...registryCopy.hashes.map((item) => ({ role: "registry", ...item })),
    );
    sourceManifest.push(
      ...activationCopy.sourceManifest,
      ...registryCopy.sourceManifest,
    );

    const activationDb = openReadOnlyDatabase(activationCopy.databasePath);
    databases.push(activationDb);
    integrityCheck(activationDb, "activation");
    integrity.activation = "ok";
    pointer = readPointer(activationDb);
    if (!pointer) throw new Error("diagnostic_activation_pointer_missing");

    const registryDb = openReadOnlyDatabase(registryCopy.databasePath);
    databases.push(registryDb);
    integrityCheck(registryDb, "registry");
    integrity.registry = "ok";
    const row = readRegistryRow(registryDb, pointer);

    const candidatePath = resolve(targetRoot, row.directory_name);
    const candidateInfo = lstatSync(candidatePath);
    if (
      candidateInfo.isSymbolicLink() ||
      !candidateInfo.isDirectory() ||
      dirname(candidatePath) !== targetRoot ||
      !sameCanonicalPath(realpathSync(candidatePath), candidatePath)
    ) {
      throw new Error(
        "diagnostic_candidate_directory_missing_redirected_or_escaped",
      );
    }
    const auditSourcePath = join(candidatePath, "audit.sqlite");
    const archiveSourcePath = join(candidatePath, "archive.sqlite");
    assertRegularNonSymlinkFile(auditSourcePath);
    assertRegularNonSymlinkFile(archiveSourcePath);

    const auditCopyDir = join(temporaryRoot, "audit");
    const archiveCopyDir = join(temporaryRoot, "archive");
    mkdirSync(auditCopyDir);
    mkdirSync(archiveCopyDir);
    const auditCopy = await copySqliteSnapshot(auditSourcePath, auditCopyDir);
    const archiveCopy = await copySqliteSnapshot(
      archiveSourcePath,
      archiveCopyDir,
    );
    sourceFiles.push(
      ...auditCopy.hashes.map((item) => ({ role: "audit", ...item })),
    );
    sourceFiles.push(
      ...archiveCopy.hashes.map((item) => ({ role: "archive", ...item })),
    );
    sourceManifest.push(
      ...auditCopy.sourceManifest,
      ...archiveCopy.sourceManifest,
    );
    // Recheck every source DB and sidecar after all four copies have completed.
    // Per-database checks alone cannot detect a later source changing while a
    // different database is being copied.
    await assertSourceSnapshotUnchanged(sourceManifest);

    const auditDb = openReadOnlyDatabase(auditCopy.databasePath);
    databases.push(auditDb);
    integrityCheck(auditDb, "audit");
    integrity.audit = "ok";
    const archiveDb = openReadOnlyDatabase(archiveCopy.databasePath);
    databases.push(archiveDb);
    integrityCheck(archiveDb, "archive");
    integrity.archive = "ok";

    const snapshot: LotteryEvidenceCaptureRecoverySnapshot =
      createLotteryEvidenceCaptureRecoverySnapshot(
        readSnapshotPayload(auditDb, archiveDb, row.snapshot_created_at),
      );
    // The pointer/registry digest is the immutable seed-snapshot identity.
    // The active audit/archive pair may have a valid appended tail, so its
    // current snapshot digest is expected to differ after live operations.
    const seedDigestMatches = pointer.payloadDigest === row.payload_digest;
    // Validate the external anchor only after pointer and registry structure are
    // established, so earlier fail-closed diagnostics retain their precise cause.
    serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
      options.anchor,
    );
    const verification = await verifyLotteryEvidenceCaptureRecoverySnapshot({
      snapshot,
      anchor: options.anchor,
      anchorTrustedKeys: options.anchorTrustedKeys,
      archiveTrustedKeys: options.archiveTrustedKeys,
    });
    // Recheck every source after all temporary-copy reads and cryptographic
    // verification. This detects a source mutation that begins after the
    // initial cross-database copy check but before the report is finalized.
    // It narrows (but cannot eliminate) the final check-to-return race; the
    // operator's quiescence attestation remains mandatory.
    await assertSourceSnapshotUnchanged(sourceManifest);
    const verificationErrors = [
      ...(!seedDigestMatches
        ? ["diagnostic_seed_digest_does_not_match_pointer_and_registry"]
        : []),
      ...verification.errors,
    ];
    snapshotResult = Object.freeze({
      currentPayloadDigest: snapshot.payloadDigest,
      seedPayloadDigest: row.payload_digest,
      seedDigestMatchesPointer: seedDigestMatches,
      valid: seedDigestMatches && verification.valid,
      anchorSequence: options.anchor.anchorSequence,
      auditEventCount: snapshot.payload.auditEvents.length,
      archiveEntryCount: snapshot.payload.archiveEntries.length,
      errors: Object.freeze(verificationErrors),
    });
    if (!snapshotResult.valid) errors.push(...verificationErrors);

    registry = Object.freeze({
      pairIdentity: row.pair_identity,
      auditStoreId: row.audit_store_id,
      archiveStoreId: row.archive_store_id,
      directoryName: row.directory_name,
      snapshotCreatedAt: row.snapshot_created_at,
      payloadDigest: row.payload_digest,
    });
  } catch (error) {
    errors.push(
      error instanceof Error ? error.message : "diagnostic_unknown_error",
    );
  } finally {
    for (const database of databases.reverse()) {
      try {
        database.close();
      } catch {
        errors.push("diagnostic_temporary_database_close_failed");
      }
    }
    try {
      rmSync(temporaryRoot, { recursive: true, force: true });
    } catch {
      errors.push("diagnostic_temporary_snapshot_cleanup_failed");
    }
  }

  let freezeCapabilityValid = true;
  try {
    coordinator.validateFreezeCapability(options.freezeCapability);
  } catch (error) {
    freezeCapabilityValid = false;
    errors.push(
      "diagnostic_freeze_capability_invalidated:" +
        (error instanceof Error
          ? error.message
          : "unknown_freeze_validation_error"),
    );
  }

  return Object.freeze({
    schemaVersion: 1,
    generatedAt,
    status:
      errors.length === 0 && snapshotResult?.valid && freezeCapabilityValid
        ? "verified"
        : "recovery-required",
    readOnly: true,
    sourceSnapshot: "temporary-copy-of-quiesced-local-files",
    captureAdmissionFrozen: freezeCapabilityValid,
    pointer,
    registry,
    snapshot: snapshotResult,
    sqlite:
      integrity.activation &&
      integrity.registry &&
      integrity.audit &&
      integrity.archive
        ? Object.freeze({
            integrity: Object.freeze(integrity),
            sourceFiles: Object.freeze(
              sourceFiles.map((item) => Object.freeze(item)),
            ),
          })
        : null,
    errors: Object.freeze(errors),
  });
}

/** Stable JSON suitable for stdout or an operator-controlled evidence sink. */
export function serializeLotteryEvidenceCaptureReadOnlyRecoveryDiagnosticReport(
  report: LotteryEvidenceCaptureReadOnlyRecoveryDiagnosticReport,
): string {
  return JSON.stringify(report, null, 2) + "\n";
}
