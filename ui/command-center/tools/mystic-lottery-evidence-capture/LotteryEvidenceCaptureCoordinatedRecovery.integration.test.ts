import { createHash, generateKeyPairSync } from "node:crypto";
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, sep } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LotteryEvidenceCaptureRequest } from "../../src/features/mystic-number-lab/contracts/LotteryEvidenceCaptureContracts.js";
import { SqliteLotteryEvidenceCaptureAttemptLedger } from "./SqliteLotteryEvidenceCaptureAttemptLedger.js";
import { SqliteLotteryEvidenceCaptureAuditSink } from "./SqliteLotteryEvidenceCaptureAuditSink.js";
import { SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider } from "./SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.js";
import { FileSystemLotteryEvidenceCaptureImmutableStore } from "./FileSystemLotteryEvidenceCaptureImmutableStore.js";
import { LotteryEvidenceCaptureWorker } from "./LotteryEvidenceCaptureWorker.js";
import { LotteryEvidenceCaptureOrphanReconciler } from "./LotteryEvidenceCaptureOrphanReconciler.js";
import { openLotteryEvidenceCaptureQuiescenceHost } from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";
import { createLotteryEvidenceCaptureAuditCheckpointArchiveRecord } from "./LotteryEvidenceCaptureAuditCheckpointArchive.js";
import { createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry } from "./LotteryEvidenceCaptureAuditCheckpointArchiveChain.js";
import { serializeLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry } from "./LotteryEvidenceCaptureAuditCheckpointArchiveStore.js";
import {
  createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
  serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement,
} from "./LotteryEvidenceCaptureIndependentRecoveryAnchor.js";
import {
  exportLotteryEvidenceCaptureSqliteRecoverySnapshot,
  restoreLotteryEvidenceCaptureSqliteRecoverySnapshot,
  type LotteryEvidenceCaptureSqliteRecoveryTrust,
} from "./LotteryEvidenceCaptureSqliteRecovery.js";
import {
  parseLotteryEvidenceCaptureRecoverySnapshot,
  serializeLotteryEvidenceCaptureRecoverySnapshot,
} from "./LotteryEvidenceCaptureRecoverySnapshot.js";

const roots: string[] = [];
const hosts: ReturnType<typeof openLotteryEvidenceCaptureQuiescenceHost>[] = [];
const createdAt = "2026-12-14T00:00:00.000Z";

function directory(prefix: string): string {
  const value = mkdtempSync(join(tmpdir(), prefix));
  roots.push(value);
  return value;
}

function digest(value: Uint8Array | string): string {
  return createHash("sha256").update(value).digest("hex");
}

function inventory(
  root: string,
): Array<{ path: string; bytes: number; sha256: string }> {
  const files: Array<{ path: string; bytes: number; sha256: string }> = [];
  const visit = (current: string) => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const absolute = join(current, entry.name);
      if (entry.isDirectory()) visit(absolute);
      else {
        const content = readFileSync(absolute);
        files.push({
          path: relative(root, absolute).split(sep).join("/"),
          bytes: statSync(absolute).size,
          sha256: digest(content),
        });
      }
    }
  };
  visit(root);
  return files.sort((a, b) => a.path.localeCompare(b.path));
}

afterEach(() => {
  for (const host of hosts.splice(0).reverse()) host.close();
  for (const root of roots.splice(0)) {
    rmSync(root, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 100,
    });
  }
});

describe("Lottery evidence coordinated recovery integration", () => {
  it("backs up and restores worker objects, attempt ledger, audit outbox, archive and signed anchor", async () => {
    const sourceRoot = directory("mystic-coordinated-source-");
    const sourceDirectory = join(sourceRoot, "persistence");
    mkdirSync(sourceDirectory);
    const sourceHost = openLotteryEvidenceCaptureQuiescenceHost({
      databasePath: join(sourceRoot, "quiescence.sqlite"),
    });
    hosts.push(sourceHost);

    const archiveKeys = generateKeyPairSync("ed25519");
    const anchorKeys = generateKeyPairSync("ed25519");
    const archiveTrustedKeys = {
      async resolve(keyId: string, keyVersion: number) {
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
    const trustBase = {
      anchorTrustedKeys,
      archiveTrustedKeys,
    };

    const request: LotteryEvidenceCaptureRequest = {
      schemaVersion: 1,
      requestId: "request-coordinated-recovery",
      sourceId: "source-coordinated-recovery",
      publisherId: "publisher-coordinated-recovery",
      authority: "official_issuer",
      sourceUrl: "https://lottery.example.vn/recovery.pdf",
      requestedBy: "offline-recovery-test",
      requestedAt: "2026-12-14T00:00:00.000Z",
      purpose: "Verify coordinated offline recovery",
      targetType: "issuer",
      targetId: "issuer-coordinated-recovery",
      expectedMediaTypes: ["application/pdf"],
    };
    const bytes = new TextEncoder().encode(
      "%PDF-1.7 coordinated recovery fixture",
    );
    const contentDigest = digest(bytes);
    const contentHash = "sha256:" + contentDigest;
    const storageKey =
      "sha256/" + contentDigest.slice(0, 2) + "/" + contentDigest;

    const ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(
      join(sourceDirectory, "attempts.sqlite"),
      sourceHost.dependency,
    );
    const audit = new SqliteLotteryEvidenceCaptureAuditSink(
      join(sourceDirectory, "audit.sqlite"),
      sourceHost.dependency,
      {
        batchSize: 1,
        privateKey: archiveKeys.privateKey,
        now: () => new Date("2026-12-14T00:01:00.000Z"),
      },
    );
    const archive =
      new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
        join(sourceDirectory, "archive.sqlite"),
        archiveTrustedKeys,
        sourceHost.dependency,
      );
    const store = new FileSystemLotteryEvidenceCaptureImmutableStore(
      join(sourceDirectory, "objects"),
      sourceHost.dependency,
    );

    let clock = Date.parse("2026-12-14T00:00:00.000Z");
    let tokenSequence = 0;
    const worker = new LotteryEvidenceCaptureWorker({
      dependency: sourceHost.dependency,
      transport: {
        async capture() {
          return {
            status: 200,
            finalUrl: request.sourceUrl,
            redirectChain: [],
            headers: { "content-type": "application/pdf" },
            body: bytes,
          };
        },
      },
      store,
      audit,
      ledger,
      maxResponseBytes: 1024,
      timeoutMs: 1000,
      leaseOwner: "coordinated-recovery-test",
      createLeaseToken: () => "coordinated-recovery-token-" + ++tokenSequence,
      leaseDurationMs: 5000,
      workerVersion: "coordinated-recovery-test",
      policyVersion: "coordinated-recovery-policy",
      now: () => new Date((clock += 1000)),
    });

    const backupDirectory = join(sourceRoot, "backup");
    const restoredDirectory = directory("mystic-coordinated-restored-");
    let targetLedger: SqliteLotteryEvidenceCaptureAttemptLedger | undefined;
    let targetAudit: SqliteLotteryEvidenceCaptureAuditSink | undefined;
    let targetArchive:
      SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider | undefined;

    try {
      const captured = await worker.capture(
        request,
        "capture-coordinated-recovery",
      );
      expect(captured.manifest.contentHash).toBe(contentHash);
      expect(captured.storageKey).toBe(storageKey);
      expect(await ledger.get("capture-coordinated-recovery")).toMatchObject({
        status: "audited",
        contentHash,
        storageKey,
      });

      const [batch] = await audit.listPendingCheckpointBatches();
      expect(batch).toBeDefined();
      const record = createLotteryEvidenceCaptureAuditCheckpointArchiveRecord({
        archiveRecordId: "coordinated-recovery-checkpoint-001",
        keyId: "synthetic-archive",
        keyVersion: 1,
        archivedAt: "2026-12-14T00:02:00.000Z",
        checkpoint: batch.checkpoint,
      });
      const entry =
        createLotteryEvidenceCaptureAuditCheckpointArchiveChainEntry({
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
      const anchor =
        createLotteryEvidenceCaptureIndependentRecoveryAnchorStatement({
          statement: {
            schemaVersion: 1,
            domain: "mystic-lottery-independent-recovery-anchor-v1",
            anchorSequence: 1,
            previousAnchorDigest: null,
            auditEventSequence: parts.auditChain.length,
            auditHeadHash: parts.auditChain.at(-1)!.chainHash,
            archiveSequence: 1,
            archiveHeadCheckpointDigest: record.checkpointDigest,
            checkpointSequence: 1,
            checkpointDigest: record.checkpointDigest,
            issuedAt: createdAt,
            keyId: "synthetic-anchor",
            keyVersion: 1,
          },
          privateKey: anchorKeys.privateKey,
        });
      const trust: LotteryEvidenceCaptureSqliteRecoveryTrust = {
        ...trustBase,
        anchor,
      };
      const snapshot = await exportLotteryEvidenceCaptureSqliteRecoverySnapshot(
        {
          auditStore: audit,
          archiveStore: archive,
          createdAt,
          trust,
        },
      );

      writeFileSync(
        join(sourceDirectory, "recovery.snapshot.json"),
        serializeLotteryEvidenceCaptureRecoverySnapshot(snapshot),
      );
      writeFileSync(
        join(sourceDirectory, "independent-anchor.json"),
        serializeLotteryEvidenceCaptureIndependentRecoveryAnchorStatement(
          anchor,
        ),
      );

      // Stop every persistence writer before copying the offline recovery set.
      audit.close();
      archive.close();
      ledger.close();

      cpSync(sourceDirectory, backupDirectory, { recursive: true });
      const manifest = inventory(backupDirectory);
      writeFileSync(
        join(backupDirectory, "manifest.json"),
        JSON.stringify({ schemaVersion: 1, files: manifest }),
      );
      cpSync(backupDirectory, restoredDirectory, { recursive: true });

      const storedManifest = JSON.parse(
        readFileSync(join(restoredDirectory, "manifest.json"), "utf8"),
      ) as { schemaVersion: number; files: typeof manifest };
      expect(storedManifest.schemaVersion).toBe(1);
      expect(
        inventory(restoredDirectory).filter(
          (file) => file.path !== "manifest.json",
        ),
      ).toEqual(manifest);

      const restoredSnapshot = parseLotteryEvidenceCaptureRecoverySnapshot(
        readFileSync(join(restoredDirectory, "recovery.snapshot.json"), "utf8"),
      );
      const restoredAnchor = JSON.parse(
        readFileSync(
          join(restoredDirectory, "independent-anchor.json"),
          "utf8",
        ),
      ) as typeof anchor;
      const restoredTrust: LotteryEvidenceCaptureSqliteRecoveryTrust = {
        ...trustBase,
        anchor: restoredAnchor,
      };

      const targetHostRoot = directory("mystic-coordinated-target-host-");
      const targetHost = openLotteryEvidenceCaptureQuiescenceHost({
        databasePath: join(targetHostRoot, "quiescence.sqlite"),
      });
      hosts.push(targetHost);
      let targetDirectory = join(
        restoredDirectory,
        "failed-sqlite-targets",
      );
      mkdirSync(targetDirectory);

      targetLedger = new SqliteLotteryEvidenceCaptureAttemptLedger(
        join(restoredDirectory, "attempts.sqlite"),
        targetHost.dependency,
      );
      targetAudit = new SqliteLotteryEvidenceCaptureAuditSink(
        join(targetDirectory, "audit.sqlite"),
        targetHost.dependency,
      );
      targetArchive =
        new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
          join(targetDirectory, "archive.sqlite"),
          archiveTrustedKeys,
          targetHost.dependency,
        );

      vi.spyOn(targetArchive, "restoreCanonicalEntries").mockRejectedValue(
        new Error("synthetic_coordinated_archive_restore_interruption"),
      );
      await expect(
        restoreLotteryEvidenceCaptureSqliteRecoverySnapshot({
          dependency: targetHost.dependency,
          snapshot: restoredSnapshot,
          auditTarget: targetAudit,
          archiveTarget: targetArchive,
          trust: restoredTrust,
        }),
      ).rejects.toThrow(
        "SQLite recovery restore failed; discard BOTH target databases",
      );
      expect(
        targetAudit.exportRecoverySnapshotParts(createdAt).auditEvents,
      ).toHaveLength(1);
      expect(await targetArchive.list()).toEqual([]);

      // A failed cross-database restore invalidates both targets. Close and
      // abandon them; the successful retry must use a completely fresh pair.
      targetArchive.close();
      targetAudit.close();
      targetDirectory = join(
        restoredDirectory,
        "verified-sqlite-targets-retry",
      );
      mkdirSync(targetDirectory);
      targetAudit = new SqliteLotteryEvidenceCaptureAuditSink(
        join(targetDirectory, "audit.sqlite"),
        targetHost.dependency,
      );
      targetArchive =
        new SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider(
          join(targetDirectory, "archive.sqlite"),
          archiveTrustedKeys,
          targetHost.dependency,
        );

      const restoreResult =
        await restoreLotteryEvidenceCaptureSqliteRecoverySnapshot({
          dependency: targetHost.dependency,
          snapshot: restoredSnapshot,
          auditTarget: targetAudit,
          archiveTarget: targetArchive,
          trust: restoredTrust,
        });

      expect(restoreResult).toMatchObject({
        restoredAuditEvents: 1,
        restoredArchiveEntries: 1,
        payloadDigest: restoredSnapshot.payloadDigest,
      });
      expect(
        await targetLedger.get("capture-coordinated-recovery"),
      ).toMatchObject({
        status: "audited",
        contentHash,
        storageKey,
      });
      expect(
        await targetAudit.get("capture-coordinated-recovery"),
      ).toMatchObject({
        idempotencyKey: "capture-coordinated-recovery",
        contentHash,
        storageKey,
      });
      expect(await targetAudit.verifyChain()).toMatchObject({
        valid: true,
        verifiedEventCount: 1,
        headSequence: 1,
      });
      expect(await targetArchive.exportCanonicalEntries()).toEqual(
        restoredSnapshot.payload.archiveEntries,
      );

      const restoredStore = new FileSystemLotteryEvidenceCaptureImmutableStore(
        join(restoredDirectory, "objects"),
        targetHost.dependency,
      );
      const integrity = await restoredStore.verifyObjectIntegrity();
      expect(
        readFileSync(
          join(restoredDirectory, "objects", ...storageKey.split("/")),
        ),
      ).toEqual(Buffer.from(bytes));
      expect(integrity).toMatchObject({
        verifiedObjectKeys: [storageKey],
        findings: [],
      });

      const reconciliation = await new LotteryEvidenceCaptureOrphanReconciler(
        targetLedger,
        restoredStore,
        () => new Date("2026-12-14T00:10:00.000Z"),
      ).reconcile();
      expect(reconciliation).toMatchObject({
        orphanedStorageKeys: [],
        missingReferencedObjects: [],
        referencedObjectCount: 1,
        publishedObjectCount: 1,
      });

      const verifiedSnapshot =
        await exportLotteryEvidenceCaptureSqliteRecoverySnapshot({
          auditStore: targetAudit,
          archiveStore: targetArchive,
          createdAt,
          trust: restoredTrust,
        });
      expect(
        serializeLotteryEvidenceCaptureRecoverySnapshot(verifiedSnapshot),
      ).toBe(serializeLotteryEvidenceCaptureRecoverySnapshot(restoredSnapshot));
    } finally {
      targetArchive?.close();
      targetAudit?.close();
      targetLedger?.close();
    }
  }, 30_000);
});
