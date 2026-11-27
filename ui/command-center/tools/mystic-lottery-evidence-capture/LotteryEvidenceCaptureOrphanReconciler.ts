import type { LotteryEvidenceCaptureAttemptRecord } from "./LotteryEvidenceCaptureAttemptLedger.js";

export interface LotteryEvidenceCaptureReconciliationLedger {
  listAll(): Promise<readonly LotteryEvidenceCaptureAttemptRecord[]>;
}

export interface LotteryEvidenceCaptureReconciliationObjectStore {
  listObjectKeys(): Promise<readonly string[]>;
}

export interface LotteryEvidenceCaptureReconciliationReport {
  readonly scannedAt: string;
  readonly orphanedStorageKeys: readonly string[];
  readonly missingReferencedObjects: readonly {
    readonly captureAttemptId: string;
    readonly storageKey: string;
    readonly status: "stored" | "audited";
  }[];
  readonly referencedObjectCount: number;
  readonly publishedObjectCount: number;
}

/**
 * Read-only inventory comparison. It never mutates the ledger or object store.
 * Presence is checked by canonical storage key; object bytes are not re-hashed.
 */
export class LotteryEvidenceCaptureOrphanReconciler {
  private readonly ledger: LotteryEvidenceCaptureReconciliationLedger;
  private readonly store: LotteryEvidenceCaptureReconciliationObjectStore;
  private readonly now: () => Date;

  constructor(
    ledger: LotteryEvidenceCaptureReconciliationLedger,
    store: LotteryEvidenceCaptureReconciliationObjectStore,
    now: () => Date = () => new Date(),
  ) {
    this.ledger = ledger;
    this.store = store;
    this.now = now;
  }

  async reconcile(): Promise<LotteryEvidenceCaptureReconciliationReport> {
    const scannedAt = this.now();
    if (!(scannedAt instanceof Date) || !Number.isFinite(scannedAt.getTime())) {
      throw new Error("Reconciliation clock returned an invalid date");
    }

    const [records, objectKeys] = await Promise.all([
      this.ledger.listAll(),
      this.store.listObjectKeys(),
    ]);
    const published = new Set(objectKeys);
    const referenced = new Set<string>();
    const missingReferencedObjects: Array<{
      captureAttemptId: string;
      storageKey: string;
      status: "stored" | "audited";
    }> = [];

    for (const record of records) {
      if (record.status !== "stored" && record.status !== "audited") continue;
      if (!record.storageKey) {
        throw new Error("Stored evidence attempt is missing its storage key: " + record.captureAttemptId);
      }
      referenced.add(record.storageKey);
      if (!published.has(record.storageKey)) {
        missingReferencedObjects.push({
          captureAttemptId: record.captureAttemptId,
          storageKey: record.storageKey,
          status: record.status,
        });
      }
    }

    return {
      scannedAt: scannedAt.toISOString(),
      orphanedStorageKeys: [...published].filter(key => !referenced.has(key)).sort(),
      missingReferencedObjects: missingReferencedObjects.sort((a, b) =>
        a.captureAttemptId.localeCompare(b.captureAttemptId)),
      referencedObjectCount: referenced.size,
      publishedObjectCount: published.size,
    };
  }
}
