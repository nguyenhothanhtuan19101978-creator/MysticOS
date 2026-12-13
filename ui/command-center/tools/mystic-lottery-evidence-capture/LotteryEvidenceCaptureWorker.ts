import { createHash } from "node:crypto";
import type { KeyObject } from "node:crypto";
import {
  createLotteryEvidenceCaptureAuditCheckpointArchiveRecord,
  type LotteryEvidenceCaptureAuditCheckpointArchivePublisher,
  type LotteryEvidenceCaptureAuditCheckpointArchiveReader,
  type LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver,
} from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import {
  createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
  verifyLotteryEvidenceCaptureAuditCheckpointArchiveChain,
  type LotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
} from "./LotteryEvidenceCaptureAuditCheckpointArchiveChain.js";
import {
  parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
  readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain,
  serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry,
} from "./LotteryEvidenceCaptureAuditCheckpointArchiveStore.js";
import type { LotteryEvidenceCaptureRequest } from "../../src/features/mystic-number-lab/contracts/LotteryEvidenceCaptureContracts.js";
import type { LotteryEvidenceCaptureManifest } from "../../src/features/mystic-number-lab/contracts/LotteryEvidenceCaptureManifestContracts.js";
import { MYSTIC_LOTTERY_EVIDENCE_CAPTURE_MAX_REDIRECTS } from "../../src/features/mystic-number-lab/contracts/LotteryEvidenceCaptureManifestContracts.js";
import { validateLotteryEvidenceCapturePair } from "../../src/features/mystic-number-lab/validation/validateLotteryEvidenceCapturePair.js";
import { validateLotteryEvidenceCaptureRequest } from "../../src/features/mystic-number-lab/validation/validateLotteryEvidenceCapture.js";
import { validateLotteryEvidenceCaptureHttpsUrl } from "./LotteryEvidenceCaptureNetworkPolicy.js";
import {
  advanceLotteryEvidenceCaptureIndependentRecoveryAnchor,
  type LotteryEvidenceCapturePreparedAnchorStore,
} from "./LotteryEvidenceCaptureIndependentRecoveryAnchorAdvancement.js";
import {
  assertLotteryEvidenceCaptureQuiescenceDependencyGraph,
  type LotteryEvidenceCaptureQuiescenceCoordinatorDependency,
} from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";
import type {
  LotteryEvidenceCaptureIndependentRecoveryAnchorProvider,
  LotteryEvidenceCaptureIndependentRecoveryAnchorTrustedKeyResolver,
} from "./LotteryEvidenceCaptureIndependentRecoveryAnchor.js";
import {
  fingerprintLotteryEvidenceCaptureRequest,
  type LotteryEvidenceCaptureAttemptLedger,
  type LotteryEvidenceCaptureAttemptRecord,
} from "./LotteryEvidenceCaptureAttemptLedger.js";

export interface LotteryEvidenceCaptureHttpResponse {
  readonly status: number;
  readonly finalUrl: string;
  readonly redirectChain: readonly string[];
  readonly headers: Readonly<Record<string, string | undefined>>;
  /** Exact response entity bytes. The transport must not decode, normalize or transcode them. */
  readonly body: Uint8Array;
}

export interface LotteryEvidenceCaptureTransportPolicy {
  readonly maxResponseBytes: number;
  readonly maxRedirects: typeof MYSTIC_LOTTERY_EVIDENCE_CAPTURE_MAX_REDIRECTS;
  readonly timeoutMs: number;
  /** Optional exact hostname allowlist, checked before DNS for every redirect hop. */
  readonly allowedHosts?: readonly string[];
}

/**
 * A transport implementation is security-critical. It MUST:
 * - resolve and pin public destination IPs for each hop (preventing DNS rebinding);
 * - reject loopback, private, link-local, multicast, reserved and otherwise non-public IPs;
 * - manually follow HTTPS redirects and revalidate every destination;
 * - enforce the byte limit while streaming, plus the timeout and redirect limit;
 * - return the exact response entity bytes without text decoding or normalization.
 *
 * The worker deliberately does not provide a permissive default transport.
 */
export interface LotteryEvidenceCaptureTransport {
  capture(
    request: LotteryEvidenceCaptureRequest,
    policy: LotteryEvidenceCaptureTransportPolicy,
  ): Promise<LotteryEvidenceCaptureHttpResponse>;
}

export interface LotteryEvidenceCaptureImmutableStore {
  /** Must atomically create an immutable object, never overwrite an existing key. */
  putIfAbsent(input: {
    readonly key: string;
    readonly bytes: Uint8Array;
    readonly contentHash: string;
  }): Promise<{ readonly storageKey: string }>;
}

export interface LotteryEvidenceCaptureAuditSink {
  /**
   * Must durably append once per idempotencyKey. Repeating the same key and
   * identical event must return successfully without adding a duplicate;
   * reusing the key with a different event must fail. Implementations must
   * not offer update/delete operations.
   */
  append(event: {
    readonly idempotencyKey: string;
    readonly eventType: "lottery.evidence_capture.stored";
    readonly occurredAt: string;
    readonly requestId: string;
    readonly captureId: string;
    readonly sourceRecordId: string;
    readonly contentHash: string;
    readonly storageKey: string;
    readonly manifest: LotteryEvidenceCaptureManifest;
  }): Promise<void>;
  /** Required only when independent recovery anchoring is enabled. */
  verifyChain?(): Promise<{
    readonly valid: boolean;
    readonly verifiedEventCount: number;
    readonly headSequence: number;
    readonly headHash: string;
    readonly errors: readonly string[];
  }>;
  /** Required only when independent recovery anchoring is enabled. */
  getChainHashAtSequence?(sequence: number): Promise<string | null>;
}

export interface LotteryEvidenceCaptureCheckpointBatchOutbox {
  listPendingCheckpointBatches(): Promise<
    readonly {
      readonly checkpointSequence: number;
      readonly checkpoint: import("./LotteryEvidenceCaptureAuditCheckpoint.js").LotteryEvidenceCaptureAuditCheckpoint;
      readonly state: "pending" | "prepared" | "archived_verified";
      readonly archiveEntryJson: string | null;
      readonly archiveRecordId: string | null;
      readonly createdAt: string;
    }[]
  >;
  prepareCheckpointBatch(input: {
    readonly checkpointSequence: number;
    readonly archiveEntryJson: string;
    readonly archiveRecordId: string;
  }): Promise<void>;
  markCheckpointBatchArchivedVerified(input: {
    readonly checkpointSequence: number;
    readonly archiveRecordId: string;
    readonly reader: LotteryEvidenceCaptureAuditCheckpointArchiveReader;
    readonly trustedKeys: LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver;
  }): Promise<void>;
}

/**
 * Runtime-only archive credentials. Use the same Ed25519 key identity configured
 * for checkpoint signing because the current archive-chain format binds both
 * checkpoint and link signatures to the record's keyId/keyVersion.
 */
export interface LotteryEvidenceCaptureCheckpointArchiveRecovery {
  readonly outbox: LotteryEvidenceCaptureCheckpointBatchOutbox;
  readonly publisher: LotteryEvidenceCaptureAuditCheckpointArchivePublisher;
  readonly reader: LotteryEvidenceCaptureAuditCheckpointArchiveReader;
  readonly trustedKeys: LotteryEvidenceCaptureAuditCheckpointTrustedKeyResolver;
  readonly privateKey: KeyObject;
  readonly keyId: string;
  readonly keyVersion: number;
}

export interface LotteryEvidenceCaptureIndependentRecoveryAnchorRecovery {
  readonly provider: LotteryEvidenceCaptureIndependentRecoveryAnchorProvider;
  readonly trustedKeys: LotteryEvidenceCaptureIndependentRecoveryAnchorTrustedKeyResolver;
  readonly preparedStore: LotteryEvidenceCapturePreparedAnchorStore;
  readonly dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency;
  /** Dedicated Ed25519 key; must not be the archive/checkpoint signing key. */
  readonly privateKey: KeyObject;
  readonly keyId: string;
  readonly keyVersion: number;
}

export interface LotteryEvidenceCaptureWorkerOptions {
  readonly dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency;
  readonly transport: LotteryEvidenceCaptureTransport;
  readonly store: LotteryEvidenceCaptureImmutableStore;
  readonly audit: LotteryEvidenceCaptureAuditSink;
  /** Optional durable checkpoint archive recovery; credentials remain runtime-only. */
  readonly checkpointArchive?: LotteryEvidenceCaptureCheckpointArchiveRecovery;
  /** When configured, every capture path is gated by verified anchor read-back. */
  readonly independentRecoveryAnchor?: LotteryEvidenceCaptureIndependentRecoveryAnchorRecovery;
  readonly ledger: LotteryEvidenceCaptureAttemptLedger;
  readonly maxResponseBytes: number;
  readonly timeoutMs: number;
  /** Stable identity for this worker process/instance, not for an attempt. */
  readonly leaseOwner: string;
  readonly createLeaseToken: () => string;
  /** Must exceed timeoutMs so a bounded network request cannot outlive its initial lease. */
  readonly leaseDurationMs: number;
  readonly workerVersion: string;
  readonly policyVersion: string;
  readonly now: () => Date;
}

export interface LotteryEvidenceCaptureWorkerResult {
  readonly manifest: LotteryEvidenceCaptureManifest;
  readonly storageKey: string;
}

export class LotteryEvidenceCaptureWorker {
  private readonly options: LotteryEvidenceCaptureWorkerOptions;

  constructor(options: LotteryEvidenceCaptureWorkerOptions) {
    assertLotteryEvidenceCaptureQuiescenceDependencyGraph([
      options.dependency,
      ...(options.independentRecoveryAnchor
        ? [options.independentRecoveryAnchor.dependency]
        : []),
    ]);
    this.options = options;
    if (
      !Number.isSafeInteger(options.maxResponseBytes) ||
      options.maxResponseBytes < 1
    ) {
      throw new Error("maxResponseBytes must be a positive safe integer");
    }
    if (!Number.isSafeInteger(options.timeoutMs) || options.timeoutMs < 1) {
      throw new Error("timeoutMs must be a positive safe integer");
    }
    if (
      !Number.isSafeInteger(options.leaseDurationMs) ||
      options.leaseDurationMs <= options.timeoutMs
    ) {
      throw new Error("leaseDurationMs must be greater than timeoutMs");
    }
    if (!options.leaseOwner.trim()) throw new Error("leaseOwner is required");
    if (!/^[a-z0-9][a-z0-9._-]{0,99}$/i.test(options.workerVersion)) {
      throw new Error("workerVersion must be a stable identifier");
    }
    if (!/^[a-z0-9][a-z0-9._-]{0,99}$/i.test(options.policyVersion)) {
      throw new Error("policyVersion must be a stable identifier");
    }
    if (options.checkpointArchive) {
      const archive = options.checkpointArchive;
      if (
        archive.privateKey.type !== "private" ||
        archive.privateKey.asymmetricKeyType !== "ed25519"
      ) {
        throw new Error(
          "Checkpoint archive recovery requires an Ed25519 private key",
        );
      }
      if (
        !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(archive.keyId) ||
        !Number.isSafeInteger(archive.keyVersion) ||
        archive.keyVersion < 1
      ) {
        throw new Error("Checkpoint archive signing identity is malformed");
      }
    }
    if (options.independentRecoveryAnchor) {
      const anchor = options.independentRecoveryAnchor;
      if (!options.checkpointArchive) {
        throw new Error(
          "Independent recovery anchor requires checkpoint archive recovery configuration",
        );
      }
      if (
        anchor.privateKey.type !== "private" ||
        anchor.privateKey.asymmetricKeyType !== "ed25519" ||
        !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(anchor.keyId) ||
        !Number.isSafeInteger(anchor.keyVersion) ||
        anchor.keyVersion < 1
      ) {
        throw new Error(
          "Independent recovery anchor signing identity is malformed",
        );
      }
      if (!options.audit.verifyChain || !options.audit.getChainHashAtSequence) {
        throw new Error(
          "Independent recovery anchor requires an audit sink with chain verification and prefix lookup",
        );
      }
    }
  }

  /**
   * Drain durable checkpoint batches in audit sequence order. Prepared entries
   * are replayed byte-for-byte; pending entries are signed once and committed
   * to the outbox before the publisher is called.
   */
  async recoverPendingCheckpointArchives(): Promise<void> {
    return this.options.dependency.coordinator.runOperation(
      "checkpoint.recovery",
      () => this.recoverPendingCheckpointArchivesWithinOperation(),
    );
  }

  private async recoverPendingCheckpointArchivesWithinOperation(): Promise<void> {
    const archive = this.options.checkpointArchive;
    if (!archive) return;
    const batches = await archive.outbox.listPendingCheckpointBatches();
    let acknowledgedArchiveVerification:
      | ReturnType<
          typeof readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain
        >
      | undefined;
    for (const batch of batches) {
      if (batch.state === "archived_verified") {
        if (!batch.archiveEntryJson || !batch.archiveRecordId) {
          throw new Error(
            "Previously acknowledged checkpoint batch is missing its archived entry identity",
          );
        }
        const verification = await (acknowledgedArchiveVerification ??=
          readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
            reader: archive.reader,
            trustedKeys: archive.trustedKeys,
          }));
        const persistedEntry = await archive.reader.get(batch.archiveRecordId);
        const acknowledgedEntry =
          parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
            batch.archiveEntryJson,
          );
        const acknowledgedIndex = verification.loadedRecordIds.indexOf(
          batch.archiveRecordId,
        );
        const archivedCheckpoint = acknowledgedEntry.record.checkpoint;
        const batchCheckpoint = batch.checkpoint;
        const checkpointMatches =
          archivedCheckpoint.schemaVersion === batchCheckpoint.schemaVersion &&
          archivedCheckpoint.algorithm === batchCheckpoint.algorithm &&
          archivedCheckpoint.sequence === batchCheckpoint.sequence &&
          archivedCheckpoint.rootHash === batchCheckpoint.rootHash &&
          archivedCheckpoint.headChainHash === batchCheckpoint.headChainHash &&
          archivedCheckpoint.issuedAt === batchCheckpoint.issuedAt &&
          archivedCheckpoint.signature === batchCheckpoint.signature;
        if (
          !verification.valid ||
          acknowledgedEntry.record.archiveRecordId !== batch.archiveRecordId ||
          archivedCheckpoint.sequence !== batch.checkpointSequence ||
          !checkpointMatches ||
          acknowledgedIndex < 0 ||
          acknowledgedIndex + 1 !== acknowledgedEntry.archiveSequence ||
          persistedEntry !== batch.archiveEntryJson
        ) {
          throw new Error(
            "Previously acknowledged checkpoint archive entry failed integrity verification" +
              (verification.errors.length > 0
                ? ": " + verification.errors.join(", ")
                : ""),
          );
        }
        continue;
      }
      let exactEntryJson = batch.archiveEntryJson;
      let archiveRecordId = batch.archiveRecordId;

      if (batch.state === "pending") {
        const ids = await archive.reader.list();
        let headArchiveSequence = 0;
        let previousCheckpointDigest: string | null = null;
        if (ids.length > 0) {
          const current =
            await readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain(
              {
                reader: archive.reader,
                trustedKeys: archive.trustedKeys,
              },
            );
          if (!current.valid) {
            throw new Error(
              "Cannot extend an invalid checkpoint archive chain: " +
                current.errors.join(", "),
            );
          }
          headArchiveSequence = current.headArchiveSequence;
          previousCheckpointDigest = current.headCheckpointDigest;
        }
        const checkpointDigest = createHash("sha256")
          .update(JSON.stringify(batch.checkpoint), "utf8")
          .digest("hex");
        archiveRecordId =
          "checkpoint-" +
          batch.checkpointSequence +
          "-" +
          checkpointDigest.slice(0, 16);
        const record = createLotteryEvidenceCaptureAuditCheckpointArchiveRecord(
          {
            archiveRecordId,
            keyId: archive.keyId,
            keyVersion: archive.keyVersion,
            archivedAt: this.now().toISOString(),
            checkpoint: batch.checkpoint,
          },
        );
        const entry =
          createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry({
            archiveSequence: headArchiveSequence + 1,
            previousCheckpointDigest,
            record,
            privateKey: archive.privateKey,
          });
        const candidateBytes =
          serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
            entry,
          );
        await archive.outbox.prepareCheckpointBatch({
          checkpointSequence: batch.checkpointSequence,
          archiveEntryJson: candidateBytes,
          archiveRecordId,
        });

        // A competing drainer may have persisted a different signed timestamp
        // for this same deterministic archive identity. The outbox retains the
        // first prepared bytes; always use those exact durable bytes for publish.
        const refreshed = (
          await archive.outbox.listPendingCheckpointBatches()
        ).find((item) => item.checkpointSequence === batch.checkpointSequence);
        if (
          (refreshed?.state !== "prepared" &&
            refreshed?.state !== "archived_verified") ||
          !refreshed.archiveEntryJson ||
          refreshed.archiveRecordId !== archiveRecordId
        ) {
          throw new Error(
            "Checkpoint batch did not read back its prepared archive identity and bytes",
          );
        }
        exactEntryJson = refreshed.archiveEntryJson;
        archiveRecordId = refreshed.archiveRecordId;
      }

      if (!exactEntryJson || !archiveRecordId) {
        const refreshed = (
          await archive.outbox.listPendingCheckpointBatches()
        ).find((item) => item.checkpointSequence === batch.checkpointSequence);
        exactEntryJson = refreshed?.archiveEntryJson ?? null;
        archiveRecordId = refreshed?.archiveRecordId ?? null;
      }
      if (!exactEntryJson || !archiveRecordId) {
        throw new Error(
          "Checkpoint outbox batch is missing its prepared archive bytes",
        );
      }
      const preparedEntry =
        parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
          exactEntryJson,
        );
      if (
        preparedEntry.record.archiveRecordId !== archiveRecordId ||
        preparedEntry.record.checkpoint.sequence !== batch.checkpointSequence
      ) {
        throw new Error("Prepared checkpoint archive entry identity mismatch");
      }

      // Validate the exact prepared entry against the trusted key registry and
      // the complete current chain BEFORE invoking an arbitrary publisher. This
      // prevents a mismatched checkpoint/link signing identity from poisoning a
      // publisher that does not perform its own verification.
      const existingIds = await archive.reader.list();
      const existingEntries: LotteryEvidenceCaptureAuditCheckpointArchiveChainEntry[] =
        [];
      for (const existingId of existingIds) {
        const existingJson = await archive.reader.get(existingId);
        if (existingJson === null) {
          throw new Error(
            "Checkpoint archive reader returned an ID without its entry",
          );
        }
        const existingEntry =
          parseLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
            existingJson,
          );
        if (existingEntry.record.archiveRecordId !== existingId) {
          throw new Error(
            "Checkpoint archive reader returned an entry under a different record ID",
          );
        }
        existingEntries.push(existingEntry);
      }
      const existingIndex = existingIds.indexOf(archiveRecordId);
      if (
        existingIndex >= 0 &&
        existingEntries[existingIndex] &&
        serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(
          existingEntries[existingIndex],
        ) !== exactEntryJson
      ) {
        throw new Error(
          "Checkpoint archive already contains different bytes for the prepared record",
        );
      }
      const candidateEntries =
        existingIndex >= 0
          ? existingEntries
          : [...existingEntries, preparedEntry];
      if (
        preparedEntry.archiveSequence !==
        (existingIndex >= 0 ? existingIndex + 1 : existingEntries.length + 1)
      ) {
        throw new Error(
          "Prepared checkpoint archive entry does not match the next archive position",
        );
      }
      const prePublishVerification =
        await verifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
          entries: candidateEntries,
          trustedKeys: archive.trustedKeys,
        });
      if (!prePublishVerification.valid) {
        throw new Error(
          "Prepared checkpoint archive entry failed pre-publish verification: " +
            prePublishVerification.errors.join(", "),
        );
      }

      // A previous attempt may have committed the exact entry before the
      // worker crashed or failed to acknowledge the outbox. In that case the
      // verified durable entry is the publish result: do not require every
      // publisher implementation to support duplicate append retries.
      if (existingIndex < 0) {
        const published = await archive.publisher.append(exactEntryJson);
        if (published.archiveRecordId !== archiveRecordId) {
          throw new Error(
            "Checkpoint archive publisher returned a mismatched record identity",
          );
        }
      }
      const verification =
        await readAndVerifyLotteryEvidenceCaptureAuditCheckpointArchiveChain({
          reader: archive.reader,
          trustedKeys: archive.trustedKeys,
        });
      const persistedEntry = await archive.reader.get(archiveRecordId);
      if (
        !verification.valid ||
        !verification.loadedRecordIds.includes(archiveRecordId) ||
        verification.loadedRecordIds.indexOf(archiveRecordId) + 1 !==
          preparedEntry.archiveSequence ||
        persistedEntry !== exactEntryJson
      ) {
        throw new Error(
          "Published checkpoint archive did not verify as the exact entry in the complete ordered archive",
        );
      }
      await archive.outbox.markCheckpointBatchArchivedVerified({
        checkpointSequence: batch.checkpointSequence,
        archiveRecordId,
        reader: archive.reader,
        trustedKeys: archive.trustedKeys,
      });
    }
  }

  private async ensureIndependentRecoveryAnchor(): Promise<void> {
    const anchor = this.options.independentRecoveryAnchor;
    if (!anchor) return;
    const archive = this.options.checkpointArchive;
    if (!archive)
      throw new Error(
        "Independent recovery anchor has no checkpoint archive configuration",
      );
    const audit = this.options.audit;
    if (!audit.verifyChain || !audit.getChainHashAtSequence) {
      throw new Error(
        "Independent recovery anchor audit verification methods are unavailable",
      );
    }
    const archiveSigningKey = await archive.trustedKeys.resolve(
      archive.keyId,
      archive.keyVersion,
    );
    if (!archiveSigningKey || archiveSigningKey.status !== "trusted") {
      throw new Error(
        "Archive signing key is unavailable or not trusted for anchor key-separation verification",
      );
    }
    await advanceLotteryEvidenceCaptureIndependentRecoveryAnchor({
      provider: anchor.provider,
      anchorTrustedKeys: anchor.trustedKeys,
      audit: {
        verifyChain: audit.verifyChain.bind(audit),
        getChainHashAtSequence: audit.getChainHashAtSequence.bind(audit),
      },
      archiveReader: archive.reader,
      archiveTrustedKeys: archive.trustedKeys,
      outbox: archive.outbox,
      preparedStore: anchor.preparedStore,
      dependency: anchor.dependency,
      anchorPrivateKey: anchor.privateKey,
      anchorKeyId: anchor.keyId,
      anchorKeyVersion: anchor.keyVersion,
      archiveKeyId: archive.keyId,
      archiveKeyVersion: archive.keyVersion,
      archivePublicKey: archiveSigningKey.publicKey,
      now: this.options.now,
    });
  }

  private now(): Date {
    const value = this.options.now();
    if (!(value instanceof Date) || !Number.isFinite(value.getTime())) {
      throw new Error("Worker clock returned an invalid date");
    }
    return value;
  }

  private leaseExpiry(from: Date): string {
    return new Date(
      from.getTime() + this.options.leaseDurationMs,
    ).toISOString();
  }

  private async renewLease(
    record: LotteryEvidenceCaptureAttemptRecord,
  ): Promise<LotteryEvidenceCaptureAttemptRecord> {
    const renewedAt = this.now();
    const candidateExpiry = Date.parse(this.leaseExpiry(renewedAt));
    const previousExpiry = Date.parse(record.leaseExpiresAt);
    const leaseExpiresAt = new Date(
      Math.max(candidateExpiry, previousExpiry + 1),
    ).toISOString();
    const renewed = await this.options.ledger.renewLease({
      captureAttemptId: record.captureAttemptId,
      expectedRevision: record.revision,
      leaseToken: record.leaseToken,
      renewedAt: renewedAt.toISOString(),
      leaseExpiresAt,
    });
    if (renewed.disposition !== "advanced") {
      throw new Error(
        "Evidence capture attempt lease was lost before the next durable transition",
      );
    }
    return renewed.record;
  }

  async capture(
    requestValue: unknown,
    captureAttemptId: string,
  ): Promise<LotteryEvidenceCaptureWorkerResult> {
    const coordinator = this.options.dependency.coordinator;
    return coordinator.runOperation("lottery-worker.capture", () =>
      coordinator.runParticipant("capture.worker.direct", () =>
        this.captureWithinOperation(requestValue, captureAttemptId),
      ),
    );
  }

  private async captureWithinOperation(
    requestValue: unknown,
    captureAttemptId: string,
  ): Promise<LotteryEvidenceCaptureWorkerResult> {
    await this.recoverPendingCheckpointArchives();
    await this.ensureIndependentRecoveryAnchor();
    const requestResult = validateLotteryEvidenceCaptureRequest(requestValue);
    if (requestResult.valid === false) {
      throw new Error(
        "Invalid evidence capture request: " +
          requestResult.issues.map((issue) => issue.code).join(", "),
      );
    }
    const request = requestResult.value;
    const requestUrlPolicy = validateLotteryEvidenceCaptureHttpsUrl(
      request.sourceUrl,
    );
    if (requestUrlPolicy.valid === false) {
      throw new Error(
        "Evidence request destination rejected: " + requestUrlPolicy.reason,
      );
    }

    const reservedAt = this.now();
    const reservation = await this.options.ledger.reserve({
      captureAttemptId,
      requestId: request.requestId,
      requestFingerprint: fingerprintLotteryEvidenceCaptureRequest(request),
      reservedAt: reservedAt.toISOString(),
      leaseOwner: this.options.leaseOwner,
      leaseToken: this.options.createLeaseToken(),
      leaseExpiresAt: this.leaseExpiry(reservedAt),
    });

    if (reservation.disposition === "conflict") {
      throw new Error(
        "Evidence capture attempt ID is already bound to a different request",
      );
    }
    if (reservation.disposition === "in_progress") {
      throw new Error(
        "Evidence capture attempt is already in progress under another live lease",
      );
    }
    if (reservation.disposition === "completed") {
      const completed = reservation.record;
      if (!completed.manifest || !completed.storageKey) {
        throw new Error(
          "Completed evidence capture attempt is missing its persisted manifest or storage key",
        );
      }
      return { manifest: completed.manifest, storageKey: completed.storageKey };
    }

    let record = reservation.record;
    if (record.status === "reserved") {
      const response = await this.options.transport.capture(request, {
        maxResponseBytes: this.options.maxResponseBytes,
        maxRedirects: MYSTIC_LOTTERY_EVIDENCE_CAPTURE_MAX_REDIRECTS,
        timeoutMs: this.options.timeoutMs,
        ...(request.targetType === "draw_result"
          ? { allowedHosts: ["az24.vn", "www.az24.vn"] }
          : {}),
      });

      if (
        !Number.isInteger(response.status) ||
        response.status < 200 ||
        response.status >= 300
      ) {
        throw new Error(
          "Evidence source did not return a successful HTTP response",
        );
      }
      if (
        !ArrayBuffer.isView(response.body) ||
        response.body.BYTES_PER_ELEMENT !== 1 ||
        response.body.byteLength < 1
      ) {
        throw new Error(
          "Evidence source returned an empty or invalid byte payload",
        );
      }
      if (response.body.byteLength > this.options.maxResponseBytes) {
        throw new Error("Evidence response exceeded the configured byte limit");
      }
      if (
        !Array.isArray(response.redirectChain) ||
        response.redirectChain.length >
          MYSTIC_LOTTERY_EVIDENCE_CAPTURE_MAX_REDIRECTS
      ) {
        throw new Error("Evidence source exceeded the redirect limit");
      }

      const finalUrlPolicy = validateLotteryEvidenceCaptureHttpsUrl(
        response.finalUrl,
      );
      if (finalUrlPolicy.valid === false) {
        throw new Error(
          "Evidence response final URL rejected: " + finalUrlPolicy.reason,
        );
      }
      const redirectChain = [...response.redirectChain];
      for (const destination of redirectChain) {
        const redirectPolicy =
          validateLotteryEvidenceCaptureHttpsUrl(destination);
        if (redirectPolicy.valid === false) {
          throw new Error(
            "Evidence redirect destination rejected: " + redirectPolicy.reason,
          );
        }
      }
      const expectedFinalUrl = redirectChain.length
        ? redirectChain[redirectChain.length - 1]
        : request.sourceUrl;
      if (response.finalUrl !== expectedFinalUrl) {
        throw new Error(
          "Evidence response final URL does not match its redirect chain",
        );
      }

      const headers = new Map<string, string | undefined>();
      for (const [key, value] of Object.entries(response.headers))
        headers.set(key.toLowerCase(), value);
      const mediaType = (headers.get("content-type") ?? "")
        .split(";")[0]
        .trim()
        .toLowerCase();
      if (
        !mediaType ||
        !request.expectedMediaTypes.some(
          (value) => value.toLowerCase() === mediaType,
        )
      ) {
        throw new Error(
          "Evidence response media type was not authorized by the request",
        );
      }

      const bytes = Uint8Array.from(response.body);
      const digest = createHash("sha256").update(bytes).digest("hex");
      const contentHash = "sha256:" + digest;
      const capturedAt = this.now().toISOString();
      const sourceRecordId = "sha256-" + digest;
      const etag = headers.get("etag");
      const lastModified = headers.get("last-modified");
      const manifest: LotteryEvidenceCaptureManifest = {
        schemaVersion: 1,
        captureId: captureAttemptId,
        requestId: request.requestId,
        sourceId: request.sourceId,
        sourceRecordId,
        publisherId: request.publisherId,
        declaredAuthority: request.authority,
        requestedUrl: request.sourceUrl,
        finalUrl: response.finalUrl,
        redirectChain,
        capturedAt,
        httpStatus: response.status,
        mediaType,
        contentLengthBytes: bytes.byteLength,
        contentHash,
        ...(request.targetType === "draw_result"
          ? {
              drawResultContext: {
                captureKind: "draw_result" as const,
                lotteryTypeId: request.lotteryTypeId!,
                drawDate: request.drawDate!,
                parserId: request.parserId!,
                parserVersion: request.parserVersion!,
              },
            }
          : {}),
        ...(etag ? { etag } : {}),
        ...(lastModified ? { lastModified } : {}),
        captureWorkerVersion: this.options.workerVersion,
        capturePolicyVersion: this.options.policyVersion,
        reviewStatus: "pending_review",
      };

      const pairResult = validateLotteryEvidenceCapturePair(request, manifest);
      if (pairResult.valid === false) {
        throw new Error(
          "Generated capture manifest failed validation: " +
            pairResult.issues.map((issue) => issue.code).join(", "),
        );
      }

      record = await this.renewLease(record);
      const expectedStorageKey = "sha256/" + digest.slice(0, 2) + "/" + digest;
      const stored = await this.options.store.putIfAbsent({
        key: expectedStorageKey,
        bytes,
        contentHash,
      });
      if (!stored || stored.storageKey !== expectedStorageKey) {
        throw new Error(
          "Immutable evidence store returned a storage key that does not match the content hash",
        );
      }

      const storedTransition = await this.options.ledger.markStored({
        captureAttemptId,
        expectedRevision: record.revision,
        leaseToken: record.leaseToken,
        contentHash,
        storageKey: stored.storageKey,
        manifest,
        storedAt: this.now().toISOString(),
      });
      if (
        storedTransition.disposition === "conflict" ||
        storedTransition.record.status !== "stored"
      ) {
        throw new Error(
          "Evidence capture attempt could not persist its stored manifest",
        );
      }
      record = storedTransition.record;
    }

    if (
      record.status !== "stored" ||
      !record.manifest ||
      !record.contentHash ||
      !record.storageKey
    ) {
      throw new Error(
        "Stored evidence capture attempt is missing recovery data",
      );
    }

    // Reclaimed 'stored' attempts take this path directly: no source refetch occurs.
    record = await this.renewLease(record);
    await this.options.audit.append({
      idempotencyKey: captureAttemptId,
      eventType: "lottery.evidence_capture.stored",
      occurredAt: record.manifest.capturedAt,
      requestId: record.requestId,
      captureId: captureAttemptId,
      sourceRecordId: record.manifest.sourceRecordId,
      contentHash: record.contentHash,
      storageKey: record.storageKey,
      manifest: record.manifest,
    });

    await this.recoverPendingCheckpointArchives();
    await this.ensureIndependentRecoveryAnchor();

    const auditedAt = this.now().toISOString();
    const audited = await this.options.ledger.markAudited({
      captureAttemptId,
      expectedRevision: record.revision,
      leaseToken: record.leaseToken,
      auditedAt,
    });
    if (
      audited.disposition === "conflict" ||
      audited.record.status !== "audited"
    ) {
      throw new Error(
        "Evidence capture audit was appended but the attempt could not be marked audited",
      );
    }
    return {
      manifest: audited.record.manifest!,
      storageKey: audited.record.storageKey!,
    };
  }
}
