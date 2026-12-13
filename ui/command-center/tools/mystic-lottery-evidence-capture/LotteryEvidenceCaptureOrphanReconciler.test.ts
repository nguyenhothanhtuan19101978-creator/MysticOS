import { createHash } from "node:crypto";
import {
  chmodSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { LotteryEvidenceCaptureManifest } from "../../src/features/mystic-number-lab/contracts/LotteryEvidenceCaptureManifestContracts.js";
import { FileSystemLotteryEvidenceCaptureImmutableStore } from "./FileSystemLotteryEvidenceCaptureImmutableStore.js";
import { LotteryEvidenceCaptureOrphanReconciler } from "./LotteryEvidenceCaptureOrphanReconciler.js";
import { SqliteLotteryEvidenceCaptureAttemptLedger } from "./SqliteLotteryEvidenceCaptureAttemptLedger.js";
import { openLotteryEvidenceCaptureAttemptLedgerTestHost } from "./LotteryEvidenceCaptureAttemptLedgerTestSupport.js";

const directories: string[] = [];
afterEach(() => {
  for (const directory of directories.splice(0))
    rmSync(directory, { recursive: true, force: true });
});

function contentAddress(bytes: Uint8Array) {
  const digest = createHash("sha256").update(bytes).digest("hex");
  return {
    digest,
    contentHash: "sha256:" + digest,
    storageKey: "sha256/" + digest.slice(0, 2) + "/" + digest,
  };
}

describe("LotteryEvidenceCaptureOrphanReconciler", () => {
  it("reports orphaned objects and missing references without mutating either store", async () => {
    const directory = mkdtempSync(join(tmpdir(), "mystic-evidence-reconcile-"));
    directories.push(directory);
    const host = openLotteryEvidenceCaptureAttemptLedgerTestHost(directory);
    const ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(
      join(directory, "attempts.sqlite"),
      host.dependency,
    );
    const store = new FileSystemLotteryEvidenceCaptureImmutableStore(
      join(directory, "objects"),
      host.dependency,
    );
    const orphanBytes = new TextEncoder().encode(
      "orphaned but immutable evidence",
    );
    const missingBytes = new TextEncoder().encode(
      "evidence whose object is missing",
    );
    const orphan = contentAddress(orphanBytes);
    const missing = contentAddress(missingBytes);

    try {
      await ledger.reserve({
        captureAttemptId: "attempt-orphan",
        requestId: "request-orphan",
        requestFingerprint: "sha256:" + "b".repeat(64),
        reservedAt: "2026-11-26T03:00:00.000Z",
        leaseOwner: "worker-a",
        leaseToken: "lease-orphan",
        leaseExpiresAt: "2026-11-26T03:05:00.000Z",
      });
      await store.putIfAbsent({
        key: orphan.storageKey,
        bytes: orphanBytes,
        contentHash: orphan.contentHash,
      });

      const manifest: LotteryEvidenceCaptureManifest = {
        schemaVersion: 1,
        captureId: "attempt-missing",
        requestId: "request-missing",
        sourceId: "source-missing",
        sourceRecordId: "sha256-" + missing.digest,
        publisherId: "publisher-missing",
        declaredAuthority: "official_issuer",
        requestedUrl: "https://lottery.example.vn/missing.pdf",
        finalUrl: "https://lottery.example.vn/missing.pdf",
        redirectChain: [],
        capturedAt: "2026-11-26T03:00:00.000Z",
        httpStatus: 200,
        mediaType: "application/pdf",
        contentLengthBytes: missingBytes.byteLength,
        contentHash: missing.contentHash,
        captureWorkerVersion: "worker-1",
        capturePolicyVersion: "policy-1",
        reviewStatus: "pending_review",
      };
      await ledger.reserve({
        captureAttemptId: "attempt-missing",
        requestId: "request-missing",
        requestFingerprint: "sha256:" + "c".repeat(64),
        reservedAt: "2026-11-26T03:00:00.000Z",
        leaseOwner: "worker-b",
        leaseToken: "lease-missing",
        leaseExpiresAt: "2026-11-26T03:05:00.000Z",
      });
      const stored = await ledger.markStored({
        captureAttemptId: "attempt-missing",
        expectedRevision: 1,
        leaseToken: "lease-missing",
        contentHash: missing.contentHash,
        storageKey: missing.storageKey,
        manifest,
        storedAt: "2026-11-26T03:00:10.000Z",
      });
      expect(stored.disposition).toBe("advanced");

      const reconciler = new LotteryEvidenceCaptureOrphanReconciler(
        ledger,
        store,
        () => new Date("2026-11-26T03:10:00.000Z"),
      );
      const report = await reconciler.reconcile();
      expect(report).toEqual({
        scannedAt: "2026-11-26T03:10:00.000Z",
        orphanedStorageKeys: [orphan.storageKey],
        missingReferencedObjects: [
          {
            captureAttemptId: "attempt-missing",
            storageKey: missing.storageKey,
            status: "stored",
          },
        ],
        referencedObjectCount: 1,
        publishedObjectCount: 1,
      });

      const repeated = await reconciler.reconcile();
      expect(repeated).toEqual(report);
      expect(await ledger.get("attempt-orphan")).toMatchObject({
        status: "reserved",
      });
      expect(await ledger.get("attempt-missing")).toMatchObject({
        status: "stored",
        storageKey: missing.storageKey,
      });
      expect(
        readFileSync(
          join(directory, "objects", ...orphan.storageKey.split("/")),
        ),
      ).toEqual(Buffer.from(orphanBytes));
    } finally {
      ledger.close();
      host.close();
    }
  });
  it("keeps key-presence reconciliation separate from read-only byte-integrity findings", async () => {
    const directory = mkdtempSync(
      join(tmpdir(), "mystic-evidence-corrupt-reference-"),
    );
    directories.push(directory);
    const host = openLotteryEvidenceCaptureAttemptLedgerTestHost(directory);
    const ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(
      join(directory, "attempts.sqlite"),
      host.dependency,
    );
    const store = new FileSystemLotteryEvidenceCaptureImmutableStore(
      join(directory, "objects"),
      host.dependency,
    );
    const originalBytes = new TextEncoder().encode("original immutable object");
    const address = contentAddress(originalBytes);
    const objectPath = join(
      directory,
      "objects",
      ...address.storageKey.split("/"),
    );
    try {
      await store.putIfAbsent({
        key: address.storageKey,
        bytes: originalBytes,
        contentHash: address.contentHash,
      });
      await ledger.reserve({
        captureAttemptId: "attempt-corrupt",
        requestId: "request-corrupt",
        requestFingerprint: "sha256:" + "d".repeat(64),
        reservedAt: "2026-11-26T03:00:00.000Z",
        leaseOwner: "worker-corrupt",
        leaseToken: "lease-corrupt",
        leaseExpiresAt: "2026-11-26T03:05:00.000Z",
      });
      const manifest: LotteryEvidenceCaptureManifest = {
        schemaVersion: 1,
        captureId: "attempt-corrupt",
        requestId: "request-corrupt",
        sourceId: "source-corrupt",
        sourceRecordId: "sha256-" + address.digest,
        publisherId: "publisher-corrupt",
        declaredAuthority: "official_issuer",
        requestedUrl: "https://lottery.example.vn/corrupt.pdf",
        finalUrl: "https://lottery.example.vn/corrupt.pdf",
        redirectChain: [],
        capturedAt: "2026-11-26T03:00:00.000Z",
        httpStatus: 200,
        mediaType: "application/pdf",
        contentLengthBytes: originalBytes.byteLength,
        contentHash: address.contentHash,
        captureWorkerVersion: "worker-1",
        capturePolicyVersion: "policy-1",
        reviewStatus: "pending_review",
      };
      const stored = await ledger.markStored({
        captureAttemptId: "attempt-corrupt",
        expectedRevision: 1,
        leaseToken: "lease-corrupt",
        contentHash: address.contentHash,
        storageKey: address.storageKey,
        manifest,
        storedAt: "2026-11-26T03:00:10.000Z",
      });
      expect(stored.disposition).toBe("advanced");

      const alteredBytes = Buffer.from("altered object bytes");
      chmodSync(objectPath, 0o600);
      writeFileSync(objectPath, alteredBytes);
      const reconciler = new LotteryEvidenceCaptureOrphanReconciler(
        ledger,
        store,
      );
      const report = await reconciler.reconcile();
      expect(report.missingReferencedObjects).toEqual([]);
      expect(report.referencedObjectCount).toBe(1);
      expect(report.publishedObjectCount).toBe(1);

      const integrity = await store.verifyObjectIntegrity();
      expect(integrity.findings).toMatchObject([
        { storageKey: address.storageKey, status: "corrupt" },
      ]);
      expect(readFileSync(objectPath)).toEqual(alteredBytes);
      expect(await ledger.get("attempt-corrupt")).toMatchObject({
        status: "stored",
        storageKey: address.storageKey,
      });
    } finally {
      ledger.close();
      host.close();
    }
  });
});
