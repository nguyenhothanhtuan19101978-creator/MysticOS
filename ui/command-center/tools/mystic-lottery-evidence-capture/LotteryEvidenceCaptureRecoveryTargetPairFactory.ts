import { randomUUID } from "node:crypto";
import { mkdirSync, mkdtempSync } from "node:fs";
import { join, resolve } from "node:path";

import type { LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver } from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import { SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider } from "./SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.js";
import { SqliteLotteryEvidenceCaptureAuditSink } from "./SqliteLotteryEvidenceCaptureAuditSink.js";
import { constructLotteryEvidenceCaptureProtectedAdapter, type LotteryEvidenceCaptureQuiescenceCoordinatorDependency } from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";

export interface LotteryEvidenceCaptureRecoveryTargetPair {
  readonly pairIdentity: string;
  readonly auditStoreId: string;
  readonly archiveStoreId: string;
  /**
   * The allocated candidate directory. This is diagnostic/allocation metadata;
   * it is not a durable ID-to-path registry or an activation pointer.
   */
  readonly directoryPath: string;
  readonly auditStore: SqliteLotteryEvidenceCaptureAuditSink;
  readonly archiveStore: SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider;
  readonly state: "ready" | "abandoned" | "closed" | "close_failed";
  /** Close both stores while permanently marking this candidate as disposable. */
  abandon(): void;
  /** Close both stores without changing the candidate's disposition. */
  close(): void;
}

export interface LotteryEvidenceCaptureRecoveryTargetPairFactoryOptions {
  readonly rootDirectory: string;
  readonly archiveTrustedKeys: LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver;
  readonly dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency;
}

const STORE_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const FACTORY_ISSUED_PAIRS = new WeakSet<object>();

/** Runtime brand: only pair objects emitted by this factory instance module are registrable. */
export function isFactoryIssuedLotteryEvidenceCaptureRecoveryTargetPair(
  value: unknown,
): value is LotteryEvidenceCaptureRecoveryTargetPair {
  return (
    typeof value === "object" &&
    value !== null &&
    FACTORY_ISSUED_PAIRS.has(value)
  );
}

function createStoreId(prefix: "audit" | "archive"): string {
  return prefix + "-" + randomUUID();
}

/**
 * Allocates a fresh, independent SQLite audit/archive target pair.
 *
 * Each call creates a new candidate directory and new database files. The
 * factory never opens a caller-supplied database path, overwrites an existing
 * database, activates a candidate, or deletes a failed candidate directory.
 *
 * The factory mints pair and store identities but does not persist their mapping.
 * Register a successfully restored pair in the provider-owned resolver catalog
 * before activation so the IDs can be resolved safely after process restart.
 */
export class LotteryEvidenceCaptureRecoveryTargetPairFactory {
  private readonly rootDirectory: string;
  private readonly archiveTrustedKeys: LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver;
  private readonly dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency;

  constructor(options: LotteryEvidenceCaptureRecoveryTargetPairFactoryOptions) {
    if (
      typeof options.rootDirectory !== "string" ||
      !options.rootDirectory.trim()
    ) {
      throw new Error("Recovery target root directory is required");
    }
    if (
      !options.archiveTrustedKeys ||
      typeof options.archiveTrustedKeys.resolve !== "function"
    ) {
      throw new Error("Recovery archive trusted-key resolver is required");
    }

    this.rootDirectory = resolve(options.rootDirectory);
    this.archiveTrustedKeys = options.archiveTrustedKeys;
    this.dependency = options.dependency;
    constructLotteryEvidenceCaptureProtectedAdapter({
      dependency: this.dependency,
      participantId: "audit.bootstrap",
      construct: () => undefined,
    });
  }

  async create(): Promise<LotteryEvidenceCaptureRecoveryTargetPair> {
    return this.dependency.coordinator.runOperation("recovery.factory", async () => {
      mkdirSync(this.rootDirectory, { recursive: true });
      const directoryPath = mkdtempSync(
        join(this.rootDirectory, "recovery-candidate-"),
      );
      const pairIdentity = randomUUID();
      const auditStoreId = createStoreId("audit");
      const archiveStoreId = createStoreId("archive");
  
      if (
        !STORE_ID_PATTERN.test(pairIdentity) ||
        !STORE_ID_PATTERN.test(auditStoreId) ||
        !STORE_ID_PATTERN.test(archiveStoreId) ||
        auditStoreId === archiveStoreId
      ) {
        throw new Error(
          "Recovery target allocation generated invalid or duplicate store identities",
        );
      }
  
      let auditStore: SqliteLotteryEvidenceCaptureAuditSink | undefined;
      let archiveStore:
        SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider | undefined;
  
      try {
        const createdAuditStore = new SqliteLotteryEvidenceCaptureAuditSink(
          join(directoryPath, "audit.sqlite"),
          this.dependency,
        );
        auditStore = createdAuditStore;
  
        const createdArchiveStore =
          constructLotteryEvidenceCaptureProtectedAdapter({
            dependency: this.dependency,
            participantId: "archive.bootstrap",
            construct: () => new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
              join(directoryPath, "archive.sqlite"),
              this.archiveTrustedKeys,
            ),
          });
        archiveStore = createdArchiveStore;
  
        const auditVerification = await createdAuditStore.verifyChain();
        if (!auditVerification.valid) {
          throw new Error(
            "Fresh recovery audit target failed chain verification: " +
              auditVerification.errors.join(", "),
          );
        }
  
        const auditState = createdAuditStore.exportRecoverySnapshotParts(
          new Date().toISOString(),
        );
        if (
          auditState.auditEvents.length !== 0 ||
          auditState.auditChain.length !== 0 ||
          auditState.checkpointOutbox.length !== 0
        ) {
          throw new Error("Fresh recovery audit target is not empty");
        }
  
        // A new archive has no genesis entry yet, so exportCanonicalEntries()
        // correctly rejects it as an empty chain. Verify emptiness through the
        // provider's complete record listing instead.
        const archiveRecordIds = await createdArchiveStore.list();
        if (archiveRecordIds.length !== 0) {
          throw new Error("Fresh recovery archive target is not empty");
        }
  
        let state: LotteryEvidenceCaptureRecoveryTargetPair["state"] = "ready";
        let terminalIntent: "abandon" | "close" | null = null;
        let auditClosed = false;
        let archiveClosed = false;
  
        const closeStores = (intent: "abandon" | "close"): void => {
          if (terminalIntent !== null && terminalIntent !== intent) {
            throw new Error(
              "Recovery target pair cannot change its terminal disposition after closing begins",
            );
          }
          terminalIntent = intent;
  
          const errors: string[] = [];
          if (!archiveClosed) {
            try {
              createdArchiveStore.close();
              archiveClosed = true;
            } catch (error) {
              errors.push(
                "archive: " +
                  (error instanceof Error
                    ? error.message
                    : "unknown close error"),
              );
            }
          }
          if (!auditClosed) {
            try {
              createdAuditStore.close();
              auditClosed = true;
            } catch (error) {
              errors.push(
                "audit: " +
                  (error instanceof Error
                    ? error.message
                    : "unknown close error"),
              );
            }
          }
  
          if (errors.length > 0) {
            state = "close_failed";
            throw new Error(
              "Recovery target pair close was incomplete; retry the same disposition: " +
                errors.join("; "),
            );
          }
  
          state = intent === "abandon" ? "abandoned" : "closed";
        };
  
        const pair = Object.freeze({
          pairIdentity,
          auditStoreId,
          archiveStoreId,
          directoryPath,
          auditStore: createdAuditStore,
          archiveStore: createdArchiveStore,
          get state() {
            return state;
          },
          abandon() {
            if (state === "abandoned") return;
            if (state === "closed") {
              throw new Error(
                "A closed recovery target pair cannot be abandoned",
              );
            }
            closeStores("abandon");
          },
          close() {
            if (state === "closed") return;
            if (state === "abandoned") {
              throw new Error(
                "An abandoned recovery target pair cannot be closed as retained",
              );
            }
            closeStores("close");
          },
        });
        FACTORY_ISSUED_PAIRS.add(pair);
        return pair;
      } catch (error) {
        const cleanupErrors: string[] = [];
        try {
          archiveStore?.close();
        } catch (cleanupError) {
          cleanupErrors.push(
            "archive: " +
              (cleanupError instanceof Error
                ? cleanupError.message
                : "unknown close error"),
          );
        }
        try {
          auditStore?.close();
        } catch (cleanupError) {
          cleanupErrors.push(
            "audit: " +
              (cleanupError instanceof Error
                ? cleanupError.message
                : "unknown close error"),
          );
        }
  
        const originalMessage =
          error instanceof Error ? error.message : "unknown allocation error";
        const cleanupMessage =
          cleanupErrors.length > 0
            ? " Cleanup errors: " + cleanupErrors.join("; ")
            : "";
  
        throw new Error(
          "Recovery target pair allocation failed; preserve and do not reuse candidate directory " +
            directoryPath +
            ": " +
            originalMessage +
            cleanupMessage,
          { cause: error },
        );
      }
    });

  }
}
