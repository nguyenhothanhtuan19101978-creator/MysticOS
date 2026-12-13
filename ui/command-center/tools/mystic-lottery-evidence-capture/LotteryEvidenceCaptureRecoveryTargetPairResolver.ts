import { lstatSync, realpathSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { basename, dirname, join, resolve } from "node:path";

import type { LotteryEvidenceCaptureRecoveryLiveStatePointer } from "./LotteryEvidenceCaptureRecoveryActivation.js";
import {
  isFactoryIssuedLotteryEvidenceCaptureRecoveryTargetPair,
  type LotteryEvidenceCaptureRecoveryTargetPair,
} from "./LotteryEvidenceCaptureRecoveryTargetPairFactory.js";
import type { LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver } from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import { SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider } from "./SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.js";
import { SqliteLotteryEvidenceCaptureAuditSink } from "./SqliteLotteryEvidenceCaptureAuditSink.js";
import {
  constructLotteryEvidenceCaptureProtectedAdapter,
  type LotteryEvidenceCaptureQuiescenceCoordinatorDependency,
} from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";
import {
  canonicalizeLotteryEvidenceCaptureQuiescenceDatabasePath,
  isSameLotteryEvidenceCaptureQuiescenceDatabaseFile,
} from "./LotteryEvidenceCaptureQuiescenceCoordinator.js";

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const DIGEST_PATTERN = /^[a-f0-9]{64}$/;
const DIRECTORY_PATTERN = /^recovery-candidate-[A-Za-z0-9_-]+$/;
const REGISTRY_FILENAME = "recovery-target-pair-registry.sqlite";

interface RegistryRow {
  readonly pair_identity: string;
  readonly audit_store_id: string;
  readonly archive_store_id: string;
  readonly directory_name: string;
  readonly snapshot_created_at: string;
  readonly payload_digest: string;
}

export interface LotteryEvidenceCaptureRecoveryTargetPairSnapshotIdentity {
  readonly snapshotCreatedAt: string;
  readonly payloadDigest: string;
}

export interface LotteryEvidenceCaptureResolvedRecoveryTargetPair {
  readonly pairIdentity: string;
  readonly auditStoreId: string;
  readonly archiveStoreId: string;
  readonly directoryPath: string;
  readonly snapshotCreatedAt: string;
  readonly payloadDigest: string;
  readonly auditStore: SqliteLotteryEvidenceCaptureAuditSink;
  readonly archiveStore: SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider;
  close(): void;
}

/**
 * Provider-owned durable catalog. It stores only factory-issued pair identities
 * and child-directory names; a live pointer can never supply a filesystem path.
 */
export interface LotteryEvidenceCaptureRecoveryTargetPairResolverContract {
  register(
    pair: LotteryEvidenceCaptureRecoveryTargetPair,
    snapshot: LotteryEvidenceCaptureRecoveryTargetPairSnapshotIdentity,
  ): void;
  resolve(
    pointer: LotteryEvidenceCaptureRecoveryLiveStatePointer,
  ): Promise<LotteryEvidenceCaptureResolvedRecoveryTargetPair>;
}

export interface LotteryEvidenceCaptureRecoveryTargetPairResolverOptions {
  readonly rootDirectory: string;
  readonly archiveTrustedKeys: LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver;
  readonly dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency;
}

function isCanonicalUtcTimestamp(value: string): boolean {
  return (
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString() === value
  );
}

function isValidPointer(
  value: unknown,
): value is LotteryEvidenceCaptureRecoveryLiveStatePointer {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const pointer = value as Record<string, unknown>;
  const keys = Object.keys(pointer).sort();
  const expected = [
    "activationId",
    "archiveStoreId",
    "auditStoreId",
    "generation",
    "payloadDigest",
  ];
  return (
    keys.length === expected.length &&
    keys.every((key, index) => key === expected[index]) &&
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

function closeStores(
  archiveStore:
    SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider | undefined,
  auditStore: SqliteLotteryEvidenceCaptureAuditSink | undefined,
): void {
  const errors: string[] = [];
  try {
    archiveStore?.close();
  } catch (error) {
    errors.push(
      "archive: " +
        (error instanceof Error ? error.message : "unknown close error"),
    );
  }
  try {
    auditStore?.close();
  } catch (error) {
    errors.push(
      "audit: " +
        (error instanceof Error ? error.message : "unknown close error"),
    );
  }
  if (errors.length > 0) {
    throw new Error(
      "Recovery target pair close was incomplete: " + errors.join("; "),
    );
  }
}

export class LotteryEvidenceCaptureRecoveryTargetPairResolver implements LotteryEvidenceCaptureRecoveryTargetPairResolverContract {
  private readonly rootDirectory: string;
  private readonly archiveTrustedKeys: LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver;
  private readonly database: DatabaseSync;
  private readonly dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency;
  private readonly pendingClosePairs: Array<{
    archiveStore:
      SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider | undefined;
    auditStore: SqliteLotteryEvidenceCaptureAuditSink | undefined;
  }> = [];
  private activeResolutions = 0;
  private closed = false;

  constructor(
    options: LotteryEvidenceCaptureRecoveryTargetPairResolverOptions,
  ) {
    if (
      typeof options.rootDirectory !== "string" ||
      !options.rootDirectory.trim()
    ) {
      throw new Error("Recovery target resolver root directory is required");
    }
    if (
      !options.archiveTrustedKeys ||
      typeof options.archiveTrustedKeys.resolve !== "function"
    ) {
      throw new Error(
        "Recovery target resolver archive trusted-key resolver is required",
      );
    }

    const initialized = constructLotteryEvidenceCaptureProtectedAdapter({
      dependency: options.dependency,
      participantId: "registry.bootstrap",
      construct: () => {
        const registryPath =
          canonicalizeLotteryEvidenceCaptureQuiescenceDatabasePath(
            join(resolve(options.rootDirectory), REGISTRY_FILENAME),
          );
        if (
          registryPath === options.dependency.databasePath ||
          isSameLotteryEvidenceCaptureQuiescenceDatabaseFile(
            registryPath,
            options.dependency.databasePath,
          )
        ) {
          throw new Error(
            "Recovery target registry and quiescence coordinator require distinct database paths",
          );
        }
        const rootDirectory = dirname(registryPath);
        const database = new DatabaseSync(registryPath);
        try {
          database.exec("PRAGMA journal_mode = WAL");
          database.exec("PRAGMA synchronous = FULL");
          database.exec("PRAGMA busy_timeout = 5000");
          database.exec(`
      CREATE TABLE IF NOT EXISTS lottery_evidence_capture_recovery_target_pair_registry (
        pair_identity TEXT PRIMARY KEY NOT NULL,
        audit_store_id TEXT NOT NULL UNIQUE,
        archive_store_id TEXT NOT NULL UNIQUE,
        directory_name TEXT NOT NULL UNIQUE,
        snapshot_created_at TEXT NOT NULL,
        payload_digest TEXT NOT NULL,
        registered_at TEXT NOT NULL,
        CHECK (length(pair_identity) BETWEEN 1 AND 128),
        CHECK (length(audit_store_id) BETWEEN 1 AND 128),
        CHECK (length(archive_store_id) BETWEEN 1 AND 128),
        CHECK (audit_store_id <> archive_store_id),
        CHECK (length(payload_digest) = 64)
      )
    `);
          return { rootDirectory, database };
        } catch (error) {
          try {
            database.close();
          } catch (closeError) {
            throw new AggregateError(
              [error, closeError],
              "Recovery target resolver bootstrap failed and its SQLite connection could not be closed",
              { cause: closeError },
            );
          }
          throw error;
        }
      },
    });

    this.rootDirectory = initialized.rootDirectory;
    this.database = initialized.database;
    this.archiveTrustedKeys = options.archiveTrustedKeys;
    this.dependency = options.dependency;
  }

  private ensureOpen(): void {
    if (this.closed) throw new Error("Recovery target pair resolver is closed");
  }

  private resolveDirectoryName(directoryPath: string): string {
    const canonicalDirectory = realpathSync(resolve(directoryPath));
    if (dirname(canonicalDirectory) !== this.rootDirectory) {
      throw new Error(
        "Recovery target directory is not a direct child of the provider-owned root",
      );
    }
    const directoryName = basename(canonicalDirectory);
    if (!DIRECTORY_PATTERN.test(directoryName)) {
      throw new Error(
        "Recovery target directory name is not a factory candidate directory",
      );
    }
    this.assertDatabaseFile(canonicalDirectory, "audit.sqlite");
    this.assertDatabaseFile(canonicalDirectory, "archive.sqlite");
    return directoryName;
  }

  private assertDatabaseFile(directoryPath: string, filename: string): void {
    const expectedPath = resolve(directoryPath, filename);
    const fileInfo = lstatSync(expectedPath);
    if (
      dirname(expectedPath) !== directoryPath ||
      fileInfo.isSymbolicLink() ||
      !fileInfo.isFile()
    ) {
      throw new Error(
        "Recovery target database is missing, non-file, or outside its candidate directory: " +
          filename,
      );
    }
  }

  register(
    pair: LotteryEvidenceCaptureRecoveryTargetPair,
    snapshot: LotteryEvidenceCaptureRecoveryTargetPairSnapshotIdentity,
  ): void {
    this.ensureOpen();
    this.dependency.coordinator.runSynchronousParticipant(
      "registry.register",
      () => {
        if (!isFactoryIssuedLotteryEvidenceCaptureRecoveryTargetPair(pair)) {
          throw new Error(
            "Recovery target registry accepts only factory-issued pair objects",
          );
        }
        if (pair.state !== "ready") {
          throw new Error(
            "Only a ready recovery target pair can be registered",
          );
        }
        if (
          !ID_PATTERN.test(pair.pairIdentity) ||
          !ID_PATTERN.test(pair.auditStoreId) ||
          !ID_PATTERN.test(pair.archiveStoreId) ||
          pair.auditStoreId === pair.archiveStoreId
        ) {
          throw new Error(
            "Factory-issued recovery target pair identities are malformed",
          );
        }
        if (
          !snapshot ||
          typeof snapshot.snapshotCreatedAt !== "string" ||
          !isCanonicalUtcTimestamp(snapshot.snapshotCreatedAt) ||
          typeof snapshot.payloadDigest !== "string" ||
          !DIGEST_PATTERN.test(snapshot.payloadDigest)
        ) {
          throw new Error(
            "Recovery target registry snapshot identity is malformed",
          );
        }

        const directoryName = this.resolveDirectoryName(pair.directoryPath);
        const existing = this.database
          .prepare(
            "SELECT pair_identity, audit_store_id, archive_store_id, directory_name, " +
              "snapshot_created_at, payload_digest " +
              "FROM lottery_evidence_capture_recovery_target_pair_registry " +
              "WHERE pair_identity = ? OR audit_store_id = ? OR archive_store_id = ? OR directory_name = ?",
          )
          .all(
            pair.pairIdentity,
            pair.auditStoreId,
            pair.archiveStoreId,
            directoryName,
          ) as unknown as RegistryRow[];

        if (existing.length > 0) {
          const row = existing[0];
          const exactMatch =
            existing.length === 1 &&
            row.pair_identity === pair.pairIdentity &&
            row.audit_store_id === pair.auditStoreId &&
            row.archive_store_id === pair.archiveStoreId &&
            row.directory_name === directoryName &&
            row.snapshot_created_at === snapshot.snapshotCreatedAt &&
            row.payload_digest === snapshot.payloadDigest;
          if (exactMatch) return;
          throw new Error(
            "Recovery target registry identity collision or attempted remapping",
          );
        }

        this.database.exec("BEGIN IMMEDIATE");
        try {
          this.database
            .prepare(
              "INSERT INTO lottery_evidence_capture_recovery_target_pair_registry " +
                "(pair_identity, audit_store_id, archive_store_id, directory_name, " +
                "snapshot_created_at, payload_digest, registered_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
            )
            .run(
              pair.pairIdentity,
              pair.auditStoreId,
              pair.archiveStoreId,
              directoryName,
              snapshot.snapshotCreatedAt,
              snapshot.payloadDigest,
              new Date().toISOString(),
            );
          this.database.exec("COMMIT");
        } catch (error) {
          try {
            this.database.exec("ROLLBACK");
          } catch {
            /* transaction may already be closed */
          }
          throw error;
        }
      },
    );
  }

  async resolve(
    pointer: LotteryEvidenceCaptureRecoveryLiveStatePointer,
  ): Promise<LotteryEvidenceCaptureResolvedRecoveryTargetPair> {
    this.ensureOpen();
    this.activeResolutions += 1;
    try {
      if (!isValidPointer(pointer)) {
        throw new Error(
          "Recovery target resolver refused a malformed live-state pointer",
        );
      }

      const matches = this.database
        .prepare(
          "SELECT pair_identity, audit_store_id, archive_store_id, directory_name, " +
            "snapshot_created_at, payload_digest " +
            "FROM lottery_evidence_capture_recovery_target_pair_registry " +
            "WHERE audit_store_id = ? OR archive_store_id = ?",
        )
        .all(
          pointer.auditStoreId,
          pointer.archiveStoreId,
        ) as unknown as RegistryRow[];
      if (matches.length !== 1) {
        throw new Error(
          "Recovery live pointer references an unknown or cross-paired target identity",
        );
      }
      const row = matches[0];
      if (
        row.audit_store_id !== pointer.auditStoreId ||
        row.archive_store_id !== pointer.archiveStoreId ||
        row.payload_digest !== pointer.payloadDigest ||
        !ID_PATTERN.test(row.pair_identity) ||
        !DIRECTORY_PATTERN.test(row.directory_name) ||
        !isCanonicalUtcTimestamp(row.snapshot_created_at)
      ) {
        throw new Error(
          "Recovery live pointer does not match one registered target pair and snapshot identity",
        );
      }

      const directoryPath = resolve(this.rootDirectory, row.directory_name);
      const directoryInfo = lstatSync(directoryPath);
      if (
        dirname(directoryPath) !== this.rootDirectory ||
        directoryInfo.isSymbolicLink() ||
        !directoryInfo.isDirectory()
      ) {
        throw new Error(
          "Registered recovery target directory is missing, redirected, or escaped its provider-owned root",
        );
      }
      this.assertDatabaseFile(directoryPath, "audit.sqlite");
      this.assertDatabaseFile(directoryPath, "archive.sqlite");

      let auditStore: SqliteLotteryEvidenceCaptureAuditSink | undefined;
      let archiveStore:
        SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider | undefined;
      try {
        auditStore = new SqliteLotteryEvidenceCaptureAuditSink(
          join(directoryPath, "audit.sqlite"),
          this.dependency,
        );
        archiveStore =
          new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
            join(directoryPath, "archive.sqlite"),
            this.archiveTrustedKeys,
            this.dependency,
          );

        const auditVerification = await auditStore.verifyChain();
        if (!auditVerification.valid) {
          throw new Error(
            "Resolved audit target chain is invalid: " +
              auditVerification.errors.join(", "),
          );
        }
        await archiveStore.exportCanonicalEntries();

        let closed = false;
        let closePending = false;
        return Object.freeze({
          pairIdentity: row.pair_identity,
          auditStoreId: row.audit_store_id,
          archiveStoreId: row.archive_store_id,
          directoryPath,
          snapshotCreatedAt: row.snapshot_created_at,
          payloadDigest: row.payload_digest,
          auditStore,
          archiveStore,
          close: () => {
            if (closed || closePending) return;
            try {
              closeStores(archiveStore, auditStore);
              closed = true;
            } catch (error) {
              closePending = true;
              this.pendingClosePairs.push({ archiveStore, auditStore });
              throw error;
            }
          },
        });
      } catch (error) {
        try {
          closeStores(archiveStore, auditStore);
        } catch {
          this.pendingClosePairs.push({ archiveStore, auditStore });
        }
        throw new Error(
          "Recovery target pair could not be reopened; preserve both databases: " +
            (error instanceof Error ? error.message : "unknown resolver error"),
          { cause: error },
        );
      }
    } finally {
      this.activeResolutions -= 1;
    }
  }

  close(): void {
    if (this.closed) return;
    if (this.activeResolutions > 0) {
      throw new Error(
        "Recovery target resolver cannot close while target pair resolutions are active",
      );
    }
    const pending: typeof this.pendingClosePairs = [];
    const errors: string[] = [];
    for (const stores of this.pendingClosePairs) {
      try {
        closeStores(stores.archiveStore, stores.auditStore);
      } catch (error) {
        pending.push(stores);
        errors.push(
          error instanceof Error ? error.message : "unknown close error",
        );
      }
    }
    this.pendingClosePairs.splice(0, this.pendingClosePairs.length, ...pending);
    if (errors.length > 0) {
      throw new Error(
        "Recovery target resolver could not close pending target stores: " +
          errors.join("; "),
      );
    }
    this.database.close();
    this.closed = true;
  }
}
