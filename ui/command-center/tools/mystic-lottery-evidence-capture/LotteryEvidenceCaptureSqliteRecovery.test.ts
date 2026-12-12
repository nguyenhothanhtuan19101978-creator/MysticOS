import { generateKeyPairSync } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement } from "./LotteryEvidenceCaptureIndependentRecoveryAnchor.js";
import { createLotteryEvidenceCaptureAuditCheckpointArchiveRecord } from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import { createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry } from "./LotteryEvidenceCaptureAuditCheckpointArchiveChain.js";
import { serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry } from "./LotteryEvidenceCaptureAuditCheckpointArchiveStore.js";
import { SqliteLotteryEvidenceCaptureAuditSink } from "./SqliteLotteryEvidenceCaptureAuditSink.js";
import { openLotteryEvidenceCaptureQuiescenceHost } from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";
import { SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider } from "./SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.js";
import {
  exportLotteryEvidenceCaptureSqliteRecoverySnapshot,
  restoreLotteryEvidenceCaptureSqliteRecoverySnapshot,
  type LotteryEvidenceCaptureSqliteRecoveryTrust,
} from "./LotteryEvidenceCaptureSqliteRecovery.js";

const roots: string[] = [];
const hosts: ReturnType<typeof openLotteryEvidenceCaptureQuiescenceHost>[] = [];
const dependencies = new Map<
  string,
  ReturnType<typeof openLotteryEvidenceCaptureQuiescenceHost>["dependency"]
>();
function dependencyFor(directory: string) {
  let dependency = dependencies.get(directory);
  if (!dependency) {
    const host = openLotteryEvidenceCaptureQuiescenceHost({
      databasePath: join(directory, "quiescence.sqlite"),
    });
    hosts.push(host);
    dependency = host.dependency;
    dependencies.set(directory, dependency);
  }
  return dependency;
}
const createdAt = "2026-12-05T10:00:00.000Z";

async function waitForSignal(
  signal: Promise<void>,
  label: string,
  timeoutMs = 3_000,
): Promise<void> {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      signal,
      new Promise<never>((_, reject) => {
        timeout = setTimeout(
          () => reject(new Error(`timed_out_waiting_for_${label}`)),
          timeoutMs,
        );
      }),
    ]);
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}

const event = {
  idempotencyKey: "capture-recovery-001",
  eventType: "lottery.evidence_capture.stored" as const,
  occurredAt: "2026-12-05T09:00:00.000Z",
  requestId: "request-recovery-001",
  captureId: "capture-recovery-001",
  sourceRecordId: "sha256-" + "a".repeat(64),
  contentHash: "sha256:" + "a".repeat(64),
  storageKey: "sha256/aa/" + "a".repeat(64),
  manifest: {
    schemaVersion: 1 as const,
    captureId: "capture-recovery-001",
    requestId: "request-recovery-001",
    sourceId: "source-recovery-001",
    sourceRecordId: "sha256-" + "a".repeat(64),
    publisherId: "publisher-recovery-001",
    declaredAuthority: "official_issuer" as const,
    requestedUrl: "https://lottery.example.vn/synthetic.pdf",
    finalUrl: "https://lottery.example.vn/synthetic.pdf",
    redirectChain: [] as string[],
    capturedAt: "2026-12-05T09:00:00.000Z",
    httpStatus: 200,
    mediaType: "application/pdf",
    contentLengthBytes: 12,
    contentHash: "sha256:" + "a".repeat(64),
    captureWorkerVersion: "synthetic-test",
    capturePolicyVersion: "synthetic-policy",
    reviewStatus: "pending_review" as const,
  },
};

afterEach(() => {
  for (const host of hosts.splice(0).reverse()) host.close();
  dependencies.clear();
  for (const root of roots.splice(0))
    rmSync(root, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 100,
    });
});

function directory(prefix: string): string {
  const value = mkdtempSync(join(tmpdir(), prefix));
  roots.push(value);
  return value;
}

async function sourceFixture() {
  const sourceDir = directory("mystic-sqlite-recovery-source-");
  const archiveKeys = generateKeyPairSync("ed25519");
  const anchorKeys = generateKeyPairSync("ed25519");
  let nextArchiveVerificationGate: {
    readonly notifyStarted: () => void;
    readonly wait: Promise<void>;
  } | null = null;
  const pauseNextArchiveVerification = () => {
    let notifyStarted!: () => void;
    let release!: () => void;
    const started = new Promise<void>((resolve) => {
      notifyStarted = resolve;
    });
    const wait = new Promise<void>((resolve) => {
      release = resolve;
    });
    nextArchiveVerificationGate = { notifyStarted, wait };
    return { started, release };
  };
  const archiveTrustedKeys = {
    async resolve(keyId: string, keyVersion: number) {
      const gate = nextArchiveVerificationGate;
      if (gate) {
        nextArchiveVerificationGate = null;
        gate.notifyStarted();
        await gate.wait;
      }
      return keyId === "synthetic-archive" && keyVersion === 1
        ? { publicKey: archiveKeys.publicKey, status: "trusted" as const }
        : null;
    },
  };
  const anchorTrustedKeys = {
    async resolve(keyId: string, keyVersion: number) {
      return keyId === "synthetic-anchor" && keyVersion === 1
        ? { publicKey: anchorKeys.publicKey, status: "trusted" as const }
        : null;
    },
  };
  const audit = new SqliteLotteryEvidenceCaptureAuditSink(
    join(sourceDir, "audit.sqlite"),
    dependencyFor(sourceDir),
    {
      batchSize: 1,
      privateKey: archiveKeys.privateKey,
      now: () => new Date("2026-12-05T09:01:00.000Z"),
    },
  );
  const archive =
    new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
      join(sourceDir, "archive.sqlite"),
      archiveTrustedKeys,
      dependencyFor(sourceDir),
    );
  await audit.append(event);
  const [batch] = await audit.listPendingCheckpointBatches();
  const record = createLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
    archiveRecordId: "synthetic-recovery-checkpoint-001",
    keyId: "synthetic-archive",
    keyVersion: 1,
    archivedAt: "2026-12-05T09:02:00.000Z",
    checkpoint: batch.checkpoint,
  });
  const entry = createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry({
    archiveSequence: 1,
    previousCheckpointDigest: null,
    record,
    privateKey: archiveKeys.privateKey,
  });
  const entryJson =
    serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(entry);
  await audit.prepareCheckpointBatch({
    checkpointSequence: 1,
    archiveEntryJson: entryJson,
    archiveRecordId: record.archiveRecordId,
  });
  await archive.append(entryJson);
  await audit.markCheckpointBatchArchivedVerified({
    checkpointSequence: 1,
    archiveRecordId: record.archiveRecordId,
    reader: archive,
    trustedKeys: archiveTrustedKeys,
  });
  const parts = audit.exportRecoverySnapshotParts(createdAt);
  const anchor = createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
    {
      statement: {
        schemaVersion: 1,
        domain: "mystic-lottery-independent-recovery-anchor-v1",
        anchorSequence: 1,
        previousAnchorDigest: null,
        auditEventSequence: 1,
        auditHeadHash: parts.auditChain[0].chainHash,
        archiveSequence: 1,
        archiveHeadCheckpointDigest: record.checkpointDigest,
        checkpointSequence: 1,
        checkpointDigest: record.checkpointDigest,
        issuedAt: createdAt,
        keyId: "synthetic-anchor",
        keyVersion: 1,
      },
      privateKey: anchorKeys.privateKey,
    },
  );
  const trust: LotteryEvidenceCaptureSqliteRecoveryTrust = {
    anchor,
    anchorTrustedKeys,
    archiveTrustedKeys,
  };
  return {
    audit,
    archive,
    trust,
    pauseNextArchiveVerification,
    archivePrivateKey: archiveKeys.privateKey,
  };
}

describe("LotteryEvidenceCaptureSqliteRecovery", () => {
  it("exports, restores and verifies audit, outbox and archive exact bytes against the signed anchor", async () => {
    const source = await sourceFixture();
    const targetDir = directory("mystic-sqlite-recovery-target-");
    const targetAudit = new SqliteLotteryEvidenceCaptureAuditSink(
      join(targetDir, "audit.sqlite"),
      dependencyFor(targetDir),
    );
    const targetArchive =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        join(targetDir, "archive.sqlite"),
        source.trust.archiveTrustedKeys,
        dependencyFor(targetDir),
      );
    try {
      const snapshot = await exportLotteryEvidenceCaptureSqliteRecoverySnapshot(
        {
          auditStore: source.audit,
          archiveStore: source.archive,
          createdAt,
          trust: source.trust,
        },
      );
      const restored =
        await restoreLotteryEvidenceCaptureSqliteRecoverySnapshot({
          dependency: dependencyFor(targetDir),
          snapshot,
          auditTarget: targetAudit,
          archiveTarget: targetArchive,
          trust: source.trust,
        });
      expect(restored).toMatchObject({
        restoredAuditEvents: 1,
        restoredArchiveEntries: 1,
        payloadDigest: snapshot.payloadDigest,
      });
      expect(targetAudit.exportRecoverySnapshotParts(createdAt)).toEqual(
        source.audit.exportRecoverySnapshotParts(createdAt),
      );
      expect(await targetArchive.exportCanonicalEntries()).toEqual(
        await source.archive.exportCanonicalEntries(),
      );
      expect(await targetAudit.listPendingCheckpointBatches()).toMatchObject([
        {
          checkpointSequence: 1,
          state: "archived_verified",
          archiveRecordId: "synthetic-recovery-checkpoint-001",
        },
      ]);
    } finally {
      targetArchive.close();
      targetAudit.close();
      source.archive.close();
      source.audit.close();
    }
  });

  it("returns the independently anchored audit point-in-time snapshot when a writer appends during archive export", async () => {
    const source = await sourceFixture();
    let releaseArchiveExport!: () => void;
    let notifyArchiveExportStarted!: () => void;
    const archiveExportStarted = new Promise<void>((resolve) => {
      notifyArchiveExportStarted = resolve;
    });
    const archiveExportGate = new Promise<void>((resolve) => {
      releaseArchiveExport = resolve;
    });
    const gatedArchive = {
      async exportCanonicalEntries() {
        notifyArchiveExportStarted();
        await archiveExportGate;
        return source.archive.exportCanonicalEntries();
      },
      async list() {
        return source.archive.list();
      },
      async restoreCanonicalEntries(entries: readonly string[]) {
        return source.archive.restoreCanonicalEntries(entries);
      },
    };
    const concurrentEvent = {
      ...event,
      idempotencyKey: "capture-recovery-concurrent-002",
      occurredAt: "2026-12-05T09:03:00.000Z",
      requestId: "request-recovery-concurrent-002",
      captureId: "capture-recovery-concurrent-002",
      sourceRecordId: "sha256-" + "b".repeat(64),
      contentHash: "sha256:" + "b".repeat(64),
      storageKey: "sha256/bb/" + "b".repeat(64),
      manifest: {
        ...event.manifest,
        captureId: "capture-recovery-concurrent-002",
        requestId: "request-recovery-concurrent-002",
        sourceId: "source-recovery-concurrent-002",
        sourceRecordId: "sha256-" + "b".repeat(64),
        capturedAt: "2026-12-05T09:03:00.000Z",
        contentHash: "sha256:" + "b".repeat(64),
      },
    };
    let exporting:
      | ReturnType<typeof exportLotteryEvidenceCaptureSqliteRecoverySnapshot>
      | undefined;
    try {
      exporting = exportLotteryEvidenceCaptureSqliteRecoverySnapshot({
        auditStore: source.audit,
        archiveStore: gatedArchive,
        createdAt,
        trust: source.trust,
      });
      await waitForSignal(archiveExportStarted, "archive_export_started");
      await source.audit.append(concurrentEvent);
      releaseArchiveExport();

      const snapshot = await exporting;
      expect(snapshot.payload.auditEvents).toHaveLength(1);
      expect(snapshot.payload.auditChain).toHaveLength(1);
      expect(snapshot.payload.checkpointOutbox).toMatchObject([
        { checkpointSequence: 1, state: "archived_verified" },
      ]);
      expect(snapshot.payload.archiveEntries).toHaveLength(1);
      const liveAudit = source.audit.exportRecoverySnapshotParts(createdAt);
      expect(liveAudit.auditEvents).toHaveLength(2);
      expect(liveAudit.auditChain).toHaveLength(2);
      expect(liveAudit.checkpointOutbox).toMatchObject([
        { checkpointSequence: 1, state: "archived_verified" },
        { checkpointSequence: 2, state: "pending" },
      ]);
    } finally {
      releaseArchiveExport();
      if (exporting) await exporting.catch(() => undefined);
      source.archive.close();
      source.audit.close();
    }
  });

  it("returns the independently anchored archive point-in-time snapshot when a writer appends during signature verification", async () => {
    const source = await sourceFixture();
    const verificationGate = source.pauseNextArchiveVerification();
    let exporting:
      | ReturnType<typeof exportLotteryEvidenceCaptureSqliteRecoverySnapshot>
      | undefined;
    const concurrentEvent = {
      ...event,
      idempotencyKey: "capture-recovery-archive-concurrent-002",
      occurredAt: "2026-12-05T09:03:00.000Z",
      requestId: "request-recovery-archive-concurrent-002",
      captureId: "capture-recovery-archive-concurrent-002",
      sourceRecordId: "sha256-" + "c".repeat(64),
      contentHash: "sha256:" + "c".repeat(64),
      storageKey: "sha256/cc/" + "c".repeat(64),
      manifest: {
        ...event.manifest,
        captureId: "capture-recovery-archive-concurrent-002",
        requestId: "request-recovery-archive-concurrent-002",
        sourceId: "source-recovery-archive-concurrent-002",
        sourceRecordId: "sha256-" + "c".repeat(64),
        capturedAt: "2026-12-05T09:03:00.000Z",
        contentHash: "sha256:" + "c".repeat(64),
      },
    };
    try {
      exporting = exportLotteryEvidenceCaptureSqliteRecoverySnapshot({
        auditStore: source.audit,
        archiveStore: source.archive,
        createdAt,
        trust: source.trust,
      });
      await waitForSignal(
        verificationGate.started,
        "archive_verification_started",
      );

      await source.audit.append(concurrentEvent);
      const batch = (await source.audit.listPendingCheckpointBatches()).find(
        (candidate) => candidate.checkpointSequence === 2,
      );
      if (!batch) throw new Error("synthetic_second_checkpoint_batch_missing");
      const record = createLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
        archiveRecordId: "synthetic-recovery-checkpoint-002",
        keyId: "synthetic-archive",
        keyVersion: 1,
        archivedAt: "2026-12-05T09:04:00.000Z",
        checkpoint: batch.checkpoint,
      });
      const entry =
        createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry({
          archiveSequence: 2,
          previousCheckpointDigest:
            source.trust.anchor.archiveHeadCheckpointDigest,
          record,
          privateKey: source.archivePrivateKey,
        });
      const entryJson =
        serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry(entry);
      await source.audit.prepareCheckpointBatch({
        checkpointSequence: batch.checkpointSequence,
        archiveEntryJson: entryJson,
        archiveRecordId: record.archiveRecordId,
      });
      await source.archive.append(entryJson);
      // Release the export's paused key lookup before the independent outbox
      // acknowledgement performs its own full-chain verification.
      verificationGate.release();
      await source.audit.markCheckpointBatchArchivedVerified({
        checkpointSequence: batch.checkpointSequence,
        archiveRecordId: record.archiveRecordId,
        reader: source.archive,
        trustedKeys: source.trust.archiveTrustedKeys,
      });

      const snapshot = await exporting;
      expect(snapshot.payload.auditEvents).toHaveLength(1);
      expect(snapshot.payload.archiveEntries).toHaveLength(1);
      expect(await source.archive.exportCanonicalEntries()).toHaveLength(2);
      expect(await source.audit.listPendingCheckpointBatches()).toMatchObject([
        { checkpointSequence: 1, state: "archived_verified" },
        {
          checkpointSequence: 2,
          state: "archived_verified",
          archiveRecordId: "synthetic-recovery-checkpoint-002",
        },
      ]);
      expect(
        source.audit.exportRecoverySnapshotParts(createdAt).auditEvents,
      ).toHaveLength(2);
    } finally {
      verificationGate.release();
      if (exporting) await exporting.catch(() => undefined);
      source.archive.close();
      source.audit.close();
    }
  });

  it("holds audit and archive restore under one recovery lease", async () => {
    const source = await sourceFixture();
    const targetDir = directory("mystic-sqlite-recovery-scope-");
    const dependency = dependencyFor(targetDir);
    const targetAudit = new SqliteLotteryEvidenceCaptureAuditSink(
      join(targetDir, "audit.sqlite"),
      dependency,
    );
    const targetArchive =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        join(targetDir, "archive.sqlite"),
        source.trust.archiveTrustedKeys,
        dependency,
      );
    const observed: Array<{ leaseId: string; operationKind: string }> = [];
    const observeScope = () => {
      const scope = dependency.coordinator.getCurrentOperationSnapshot();
      if (!scope) throw new Error("restore participant has no operation scope");
      observed.push({
        leaseId: scope.leaseId,
        operationKind: scope.operationKind,
      });
    };
    const restoreAudit =
      targetAudit.restoreRecoverySnapshotParts.bind(targetAudit);
    const restoreArchive =
      targetArchive.restoreCanonicalEntries.bind(targetArchive);
    vi.spyOn(targetAudit, "restoreRecoverySnapshotParts").mockImplementation(
      (parts) => {
        observeScope();
        restoreAudit(parts);
      },
    );
    vi.spyOn(targetArchive, "restoreCanonicalEntries").mockImplementation(
      async (entries) => {
        observeScope();
        await restoreArchive(entries);
      },
    );
    try {
      const snapshot = await exportLotteryEvidenceCaptureSqliteRecoverySnapshot(
        {
          auditStore: source.audit,
          archiveStore: source.archive,
          createdAt,
          trust: source.trust,
        },
      );
      await restoreLotteryEvidenceCaptureSqliteRecoverySnapshot({
        dependency,
        snapshot,
        auditTarget: targetAudit,
        archiveTarget: targetArchive,
        trust: source.trust,
      });
      expect(observed).toHaveLength(2);
      expect(observed.map((scope) => scope.operationKind)).toEqual([
        "recovery.restore",
        "recovery.restore",
      ]);
      expect(new Set(observed.map((scope) => scope.leaseId)).size).toBe(1);
      expect(dependency.coordinator.getStatus().activeLeaseCount).toBe(0);
    } finally {
      targetArchive.close();
      targetAudit.close();
      source.archive.close();
      source.audit.close();
    }
  });

  it("rejects direct restore during FREEZING before either target is mutated", async () => {
    const source = await sourceFixture();
    const targetDir = directory("mystic-sqlite-recovery-freezing-");
    const dependency = dependencyFor(targetDir);
    const targetAudit = new SqliteLotteryEvidenceCaptureAuditSink(
      join(targetDir, "audit.sqlite"),
      dependency,
    );
    const targetArchive =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        join(targetDir, "archive.sqlite"),
        source.trust.archiveTrustedKeys,
        dependency,
      );
    const snapshot = await exportLotteryEvidenceCaptureSqliteRecoverySnapshot({
      auditStore: source.audit,
      archiveStore: source.archive,
      createdAt,
      trust: source.trust,
    });
    const freeze = dependency.coordinator.beginFreeze();
    try {
      await expect(
        restoreLotteryEvidenceCaptureSqliteRecoverySnapshot({
          dependency,
          snapshot,
          auditTarget: targetAudit,
          archiveTarget: targetArchive,
          trust: source.trust,
        }),
      ).rejects.toThrow(/FREEZING/);
      expect(
        targetAudit.exportRecoverySnapshotParts(createdAt).auditEvents,
      ).toHaveLength(0);
      expect(await targetArchive.list()).toHaveLength(0);
      expect(dependency.coordinator.getStatus().activeLeaseCount).toBe(0);
    } finally {
      dependency.coordinator.abortFreezeBeforeDiagnostic(
        freeze,
        "test_sqlite_recovery_restore_freezing",
      );
      targetArchive.close();
      targetAudit.close();
      source.archive.close();
      source.audit.close();
    }
  });

  it("rejects an invalid signed anchor before writing either restore target", async () => {
    const source = await sourceFixture();
    const targetDir = directory("mystic-sqlite-recovery-reject-");
    const targetAudit = new SqliteLotteryEvidenceCaptureAuditSink(
      join(targetDir, "audit.sqlite"),
      dependencyFor(targetDir),
    );
    const targetArchive =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        join(targetDir, "archive.sqlite"),
        source.trust.archiveTrustedKeys,
        dependencyFor(targetDir),
      );
    try {
      const snapshot = await exportLotteryEvidenceCaptureSqliteRecoverySnapshot(
        {
          auditStore: source.audit,
          archiveStore: source.archive,
          createdAt,
          trust: source.trust,
        },
      );
      const invalidTrust = {
        ...source.trust,
        anchor: { ...source.trust.anchor, auditEventSequence: 0 },
      };
      await expect(
        restoreLotteryEvidenceCaptureSqliteRecoverySnapshot({
          dependency: dependencyFor(targetDir),
          snapshot,
          auditTarget: targetAudit,
          archiveTarget: targetArchive,
          trust: invalidTrust,
        }),
      ).rejects.toThrow(/anchor_signature_invalid/i);
      expect(
        targetAudit.exportRecoverySnapshotParts(createdAt).auditEvents,
      ).toHaveLength(0);
      expect(await targetArchive.list()).toHaveLength(0);
    } finally {
      targetArchive.close();
      targetAudit.close();
      source.archive.close();
      source.audit.close();
    }
  });

  it("marks both targets disposable when archive restore fails after audit restore", async () => {
    const source = await sourceFixture();
    const snapshot = await exportLotteryEvidenceCaptureSqliteRecoverySnapshot({
      auditStore: source.audit,
      archiveStore: source.archive,
      createdAt,
      trust: source.trust,
    });
    const targetDir = directory("mystic-sqlite-recovery-partial-");
    const auditTarget = new SqliteLotteryEvidenceCaptureAuditSink(
      join(targetDir, "audit.sqlite"),
      dependencyFor(targetDir),
    );
    const archiveTarget =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        join(targetDir, "archive.sqlite"),
        source.trust.archiveTrustedKeys,
        dependencyFor(targetDir),
      );
    try {
      const existing = snapshot.payload.archiveEntries[0];
      await archiveTarget.append(existing);
      await expect(
        restoreLotteryEvidenceCaptureSqliteRecoverySnapshot({
          dependency: dependencyFor(targetDir),
          snapshot,
          auditTarget,
          archiveTarget,
          trust: source.trust,
        }),
      ).rejects.toThrow(/Both SQLite recovery targets must be empty/i);
      // Both-target preflight must reject before the first database is mutated.
      expect(
        auditTarget.exportRecoverySnapshotParts(createdAt).auditEvents,
      ).toHaveLength(0);
      expect(
        auditTarget.exportRecoverySnapshotParts(createdAt).checkpointOutbox,
      ).toHaveLength(0);
    } finally {
      archiveTarget.close();
      auditTarget.close();
      source.archive.close();
      source.audit.close();
    }
  });

  it("discards a cross-database partial restore and succeeds on a fresh target pair", async () => {
    const source = await sourceFixture();
    const snapshot = await exportLotteryEvidenceCaptureSqliteRecoverySnapshot({
      auditStore: source.audit,
      archiveStore: source.archive,
      createdAt,
      trust: source.trust,
    });
    const failedDir = directory("mystic-sqlite-recovery-fault-");
    const failedAudit = new SqliteLotteryEvidenceCaptureAuditSink(
      join(failedDir, "audit.sqlite"),
      dependencyFor(failedDir),
    );
    try {
      const interruptedArchive = {
        async exportCanonicalEntries() {
          return [] as readonly string[];
        },
        async list() {
          return [] as readonly string[];
        },
        async restoreCanonicalEntries() {
          throw new Error("synthetic_archive_restore_interruption");
        },
      };
      await expect(
        restoreLotteryEvidenceCaptureSqliteRecoverySnapshot({
          dependency: dependencyFor(failedDir),
          snapshot,
          auditTarget: failedAudit,
          archiveTarget: interruptedArchive,
          trust: source.trust,
        }),
      ).rejects.toThrow(
        /discard BOTH target databases.*synthetic_archive_restore_interruption/i,
      );
      expect(
        failedAudit.exportRecoverySnapshotParts(createdAt).auditEvents,
      ).toHaveLength(1);
      // The partially restored pair is intentionally abandoned. Retry only
      // with two newly created empty database files.
      const retryDir = directory("mystic-sqlite-recovery-retry-");
      const retryAudit = new SqliteLotteryEvidenceCaptureAuditSink(
        join(retryDir, "audit.sqlite"),
        dependencyFor(retryDir),
      );
      const retryArchive =
        new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
          join(retryDir, "archive.sqlite"),
          source.trust.archiveTrustedKeys,
          dependencyFor(retryDir),
        );
      try {
        const result =
          await restoreLotteryEvidenceCaptureSqliteRecoverySnapshot({
            dependency: dependencyFor(retryDir),
            snapshot,
            auditTarget: retryAudit,
            archiveTarget: retryArchive,
            trust: source.trust,
          });
        expect(result).toMatchObject({
          restoredAuditEvents: 1,
          restoredArchiveEntries: 1,
        });
        expect(
          retryAudit.exportRecoverySnapshotParts(createdAt).auditEvents,
        ).toHaveLength(1);
        expect(await retryArchive.exportCanonicalEntries()).toEqual(
          snapshot.payload.archiveEntries,
        );
      } finally {
        retryArchive.close();
        retryAudit.close();
      }
    } finally {
      failedAudit.close();
      source.archive.close();
      source.audit.close();
    }
  });
});
