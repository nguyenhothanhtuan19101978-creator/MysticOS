import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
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
});
