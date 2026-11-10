import type { CouncilWorkIntent, CouncilWorkIntentClaim, CouncilWorkIntentSource } from "./CouncilWorkIntentSource";

interface PersistedIntentRecord {
  readonly intentId: string;
  readonly requester: string;
  readonly objective: string;
  readonly question: string;
  readonly checkpoint: string;
  readonly resource?: string;
  readonly resumeRootWorkId?: string;
  readonly status: "PENDING" | "CLAIMED";
  readonly createdAt: number;
  readonly updatedAt: number;
  readonly leaseOwner?: string;
  readonly leaseToken?: string;
  readonly leaseExpiresAt?: number;
  readonly attempt: number;
}

export interface IndexedDbCouncilWorkIntentQueueOptions {
  readonly databaseName?: string;
  readonly storeName?: string;
  readonly version?: number;
  readonly indexedDBFactory?: IDBFactory;
  readonly now?: () => number;
  readonly createToken?: () => string;
  readonly channelName?: string;
}

const DEFAULT_DATABASE = "mysticos-council-work";
const DEFAULT_STORE = "intent-queue";
const DEFAULT_VERSION = 2;
const CHECKPOINT_STORE = "work-checkpoints";
const ACTIVE_CHECKPOINT_KEY = "active";

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB request failed"));
  });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error("IndexedDB transaction aborted"));
    transaction.onerror = () => reject(transaction.error ?? new Error("IndexedDB transaction failed"));
  });
}

function isIntentRecord(value: unknown): value is PersistedIntentRecord {
  if (value === null || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  const allowed = new Set([
    "intentId", "requester", "objective", "question", "checkpoint",
    "resource", "resumeRootWorkId", "status", "createdAt", "updatedAt",
    "leaseOwner", "leaseToken", "leaseExpiresAt", "attempt",
  ]);
  if (Object.keys(record).some((key) => !allowed.has(key))) return false;
  return typeof record.intentId === "string" && record.intentId.trim().length > 0 &&
    typeof record.requester === "string" && record.requester.trim().length > 0 &&
    typeof record.objective === "string" && record.objective.trim().length > 0 &&
    typeof record.question === "string" && record.question.trim().length > 0 &&
    typeof record.checkpoint === "string" && record.checkpoint.trim().length > 0 &&
    (record.resource === undefined || typeof record.resource === "string") &&
    (record.resumeRootWorkId === undefined || typeof record.resumeRootWorkId === "string") &&
    (record.status === "PENDING" || record.status === "CLAIMED") &&
    typeof record.createdAt === "number" && Number.isFinite(record.createdAt) &&
    typeof record.updatedAt === "number" && Number.isFinite(record.updatedAt) &&
    typeof record.attempt === "number" && Number.isInteger(record.attempt) &&
    record.attempt >= 0 &&
    (record.status === "CLAIMED"
      ? (typeof record.leaseOwner === "string" && record.leaseOwner.length > 0 &&
         typeof record.leaseToken === "string" && record.leaseToken.length > 0 &&
         typeof record.leaseExpiresAt === "number" && Number.isFinite(record.leaseExpiresAt))
      : (record.leaseOwner === undefined &&
         record.leaseToken === undefined &&
         record.leaseExpiresAt === undefined));
}

function toIntent(record: PersistedIntentRecord): CouncilWorkIntent {
  return {
    intentId: record.intentId,
    requester: record.requester,
    objective: record.objective,
    question: record.question,
    checkpoint: record.checkpoint,
    ...(record.resource === undefined ? {} : { resource: record.resource }),
    ...(record.resumeRootWorkId === undefined ? {} : { resumeRootWorkId: record.resumeRootWorkId }),
  };
}

/**
 * Durable browser-origin queue. All ownership transitions are serialized by
 * IndexedDB read/write transactions. It intentionally does not implement the
 * legacy destructive getNextIntent() contract; callers must claim and ack.
 */
export class IndexedDbCouncilWorkIntentQueue implements CouncilWorkIntentSource {
  private readonly listeners = new Set<() => void>();
  private readonly databaseName: string;
  private readonly storeName: string;
  private readonly version: number;
  private readonly factory: IDBFactory;
  private readonly now: () => number;
  private readonly createToken: () => string;
  private readonly channel: BroadcastChannel | undefined;
  private leaseWakeupTimer: ReturnType<typeof setTimeout> | undefined;
  private databasePromise: Promise<IDBDatabase> | undefined;

  constructor(options: IndexedDbCouncilWorkIntentQueueOptions = {}) {
    const factory = options.indexedDBFactory ?? globalThis.indexedDB;
    if (!factory) throw new Error("IndexedDB is unavailable; durable Council queue cannot start");
    this.factory = factory;
    this.databaseName = options.databaseName ?? DEFAULT_DATABASE;
    this.storeName = options.storeName ?? DEFAULT_STORE;
    this.version = Math.max(options.version ?? DEFAULT_VERSION, DEFAULT_VERSION);
    this.now = options.now ?? Date.now;
    this.createToken = options.createToken ?? (() => {
      if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
      throw new Error("A cryptographically secure UUID provider is required for queue claims");
    });
    const Channel = globalThis.BroadcastChannel;
    this.channel = Channel
      ? new Channel(options.channelName ?? `${this.databaseName}:changes`)
      : undefined;
    if (this.channel) {
      this.channel.onmessage = () => this.notifySubscribers();
    }
  }

  private open(): Promise<IDBDatabase> {
    if (this.databasePromise) return this.databasePromise;
    this.databasePromise = new Promise((resolve, reject) => {
      const request = this.factory.open(this.databaseName, this.version);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(this.storeName)) {
          const store = database.createObjectStore(this.storeName, { keyPath: "intentId" });
          store.createIndex("createdAt", "createdAt", { unique: false });
        }
        if (!database.objectStoreNames.contains(CHECKPOINT_STORE)) {
          database.createObjectStore(CHECKPOINT_STORE, { keyPath: "key" });
        }
      };
      request.onsuccess = () => {
        const database = request.result;
        database.onversionchange = () => {
          database.close();
          this.databasePromise = undefined;
        };
        resolve(database);
      };
      request.onerror = () => {
        this.databasePromise = undefined;
        reject(request.error ?? new Error("Unable to open durable Council queue"));
      };
      request.onblocked = () => {
        this.databasePromise = undefined;
        reject(new Error("Opening durable Council queue is blocked by another database connection"));
      };
    });
    return this.databasePromise;
  }

  async publish(intent: CouncilWorkIntent): Promise<boolean> {
    this.validateIntent(intent);
    const database = await this.open();
    const transaction = database.transaction(this.storeName, "readwrite");
    const done = transactionDone(transaction);
    const store = transaction.objectStore(this.storeName);
    const existing = await requestResult(store.get(intent.intentId));
    if (existing !== undefined) {
      if (!isIntentRecord(existing)) {
        transaction.abort();
        await done.catch(() => undefined);
        throw new Error("Malformed persisted Council intent record");
      }
      await done;
      return false;
    }
    const latestCursor = await requestResult(
      store.index("createdAt").openCursor(null, "prev"),
    );
    const now = this.now();
    let timestamp = now;
    if (latestCursor) {
      const latestValue: unknown = latestCursor.value;
      if (!isIntentRecord(latestValue)) {
        transaction.abort();
        await done.catch(() => undefined);
        throw new Error("Malformed persisted Council intent record");
      }
      timestamp = Math.max(now, latestValue.createdAt + 1);
    }
    const record: PersistedIntentRecord = {
      intentId: intent.intentId,
      requester: intent.requester,
      objective: intent.objective,
      question: intent.question,
      checkpoint: intent.checkpoint,
      ...(intent.resource === undefined ? {} : { resource: intent.resource }),
      ...(intent.resumeRootWorkId === undefined ? {} : { resumeRootWorkId: intent.resumeRootWorkId }),
      status: "PENDING",
      createdAt: timestamp,
      updatedAt: timestamp,
      attempt: 0,
    };
    store.add(record);
    await done;
    this.notifySubscribers(true);
    return true;
  }

  async getNextIntent(): Promise<CouncilWorkIntent | null> {
    throw new Error("Destructive getNextIntent is disabled for the durable queue; use claimNext/acknowledge");
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  async claimNext(ownerId: string, leaseMs: number): Promise<CouncilWorkIntentClaim | null> {
    if (!ownerId.trim() || !Number.isFinite(leaseMs) || leaseMs <= 0) {
      throw new Error("A non-empty ownerId and positive lease duration are required");
    }
    const database = await this.open();
    const transaction = database.transaction(this.storeName, "readwrite");
    const done = transactionDone(transaction);
    const store = transaction.objectStore(this.storeName);
    const index = store.index("createdAt");
    const now = this.now();
    const cursorRequest = index.openCursor();
    let claim: CouncilWorkIntentClaim | null = null;
    await new Promise<void>((resolve, reject) => {
      cursorRequest.onerror = () => reject(cursorRequest.error ?? new Error("Unable to scan Council intents"));
      cursorRequest.onsuccess = () => {
        const cursor = cursorRequest.result;
        if (!cursor || claim !== null) {
          resolve();
          return;
        }
        const value: unknown = cursor.value;
        if (!isIntentRecord(value)) {
          reject(new Error("Malformed persisted Council intent record"));
          return;
        }
        const eligible = value.status === "PENDING" ||
          (value.status === "CLAIMED" && (value.leaseExpiresAt ?? Infinity) <= now);
        if (!eligible) {
          cursor.continue();
          return;
        }
        let claimToken: string;
        try {
          claimToken = this.createToken();
        } catch (error) {
          reject(error);
          return;
        }
        const updated: PersistedIntentRecord = {
          ...value,
          status: "CLAIMED",
          updatedAt: now,
          leaseOwner: ownerId,
          leaseToken: claimToken,
          leaseExpiresAt: now + leaseMs,
          attempt: value.attempt + 1,
        };
        cursor.update(updated);
        claim = { intent: toIntent(updated), ownerId, claimToken, fencingGeneration: updated.attempt };
        resolve();
      };
    }).catch(async (error) => {
      try { transaction.abort(); } catch { /* transaction may already be inactive */ }
      await done.catch(() => undefined);
      throw error;
    });
    await done;
    return claim;
  }

  async acknowledge(claim: CouncilWorkIntentClaim): Promise<boolean> {
    return this.mutateClaim(claim, (store) => store.delete(claim.intent.intentId));
  }

  async release(claim: CouncilWorkIntentClaim): Promise<boolean> {
    return this.mutateClaim(claim, (store, record) => {
      const pending: PersistedIntentRecord = {
        intentId: record.intentId,
        requester: record.requester,
        objective: record.objective,
        question: record.question,
        checkpoint: record.checkpoint,
        ...(record.resource === undefined ? {} : { resource: record.resource }),
        ...(record.resumeRootWorkId === undefined ? {} : { resumeRootWorkId: record.resumeRootWorkId }),
        status: "PENDING",
        createdAt: record.createdAt,
        updatedAt: this.now(),
        attempt: record.attempt,
      };
      store.put(pending);
    }, false, true);
  }

  async renew(claim: CouncilWorkIntentClaim, leaseMs: number): Promise<boolean> {
    if (!Number.isFinite(leaseMs) || leaseMs <= 0) throw new Error("Lease duration must be positive");
    return this.mutateClaim(claim, (store, record) => {
      store.put({ ...record, updatedAt: this.now(), leaseExpiresAt: this.now() + leaseMs });
    }, false, false);
  }

  /** Persist checkpoint metadata in the same IndexedDB database as queue claims. */
  async saveCheckpoint(serialized: string): Promise<void> {
    const database = await this.open();
    const transaction = database.transaction(CHECKPOINT_STORE, "readwrite");
    const done = transactionDone(transaction);
    transaction.objectStore(CHECKPOINT_STORE).put({
      key: ACTIVE_CHECKPOINT_KEY,
      serialized,
    });
    await done;
  }

  /**
   * Validate the current claim and write the checkpoint in one read/write
   * transaction spanning the intent and checkpoint stores. A reclaim cannot
   * interleave between validation and the checkpoint put.
   */
  async saveCheckpointIfClaimCurrent(
    claim: CouncilWorkIntentClaim,
    serialized: string,
  ): Promise<boolean> {
    const database = await this.open();
    const transaction = database.transaction(
      [this.storeName, CHECKPOINT_STORE],
      "readwrite",
    );
    const done = transactionDone(transaction);
    const intentStore = transaction.objectStore(this.storeName);
    const value: unknown = await requestResult(intentStore.get(claim.intent.intentId));
    if (value === undefined) {
      await done;
      return false;
    }
    if (!isIntentRecord(value)) {
      transaction.abort();
      await done.catch(() => undefined);
      throw new Error("Malformed persisted Council intent record");
    }
    const ownsLease =
      value.status === "CLAIMED" &&
      value.leaseOwner === claim.ownerId &&
      value.leaseToken === claim.claimToken &&
      value.attempt === claim.fencingGeneration &&
      (value.leaseExpiresAt ?? 0) > this.now();
    if (!ownsLease) {
      await done;
      return false;
    }
    transaction.objectStore(CHECKPOINT_STORE).put({
      key: ACTIVE_CHECKPOINT_KEY,
      serialized,
    });
    await done;
    return true;
  }

  async loadCheckpoint(): Promise<string | null> {
    const database = await this.open();
    const transaction = database.transaction(CHECKPOINT_STORE, "readonly");
    const done = transactionDone(transaction);
    const value = await requestResult(
      transaction.objectStore(CHECKPOINT_STORE).get(ACTIVE_CHECKPOINT_KEY),
    );
    await done;
    if (value === undefined) return null;
    if (
      value === null ||
      typeof value !== "object" ||
      (value as { key?: unknown }).key !== ACTIVE_CHECKPOINT_KEY ||
      typeof (value as { serialized?: unknown }).serialized !== "string"
    ) {
      throw new Error("Malformed persisted Council checkpoint record");
    }
    return (value as { serialized: string }).serialized;
  }

  async size(): Promise<number> {
    const database = await this.open();
    const transaction = database.transaction(this.storeName, "readonly");
    const done = transactionDone(transaction);
    const records = await requestResult(transaction.objectStore(this.storeName).getAll());
    await done;
    const now = this.now();
    let nextLeaseExpiry = Infinity;
    let eligibleCount = 0;
    for (const value of records as unknown[]) {
      if (!isIntentRecord(value)) throw new Error("Malformed persisted Council intent record");
      if (value.status === "PENDING") {
        eligibleCount += 1;
      } else if ((value.leaseExpiresAt ?? Infinity) <= now) {
        eligibleCount += 1;
      } else {
        nextLeaseExpiry = Math.min(nextLeaseExpiry, value.leaseExpiresAt ?? Infinity);
      }
    }
    if (this.leaseWakeupTimer !== undefined) clearTimeout(this.leaseWakeupTimer);
    this.leaseWakeupTimer = undefined;
    if (Number.isFinite(nextLeaseExpiry)) {
      this.leaseWakeupTimer = setTimeout(() => {
        this.leaseWakeupTimer = undefined;
        this.notifySubscribers(true);
      }, Math.max(1, nextLeaseExpiry - now + 1));
    }
    return eligibleCount;
  }

  close(): void {
    void this.databasePromise?.then((database) => database.close());
    this.databasePromise = undefined;
    if (this.leaseWakeupTimer !== undefined) clearTimeout(this.leaseWakeupTimer);
    this.leaseWakeupTimer = undefined;
    this.channel?.close();
  }

  private notifySubscribers(broadcast = false, local = true): void {
    if (local) {
      for (const listener of this.listeners) listener();
    }
    if (broadcast) this.channel?.postMessage({ type: "COUNCIL_WORK_INTENT_QUEUE_CHANGED" });
  }

  private async mutateClaim(
    claim: CouncilWorkIntentClaim,
    mutation: (store: IDBObjectStore, record: PersistedIntentRecord) => IDBRequest | void,
    notifyLocal = true,
    broadcast = true,
  ): Promise<boolean> {
    const database = await this.open();
    const transaction = database.transaction(this.storeName, "readwrite");
    const done = transactionDone(transaction);
    const store = transaction.objectStore(this.storeName);
    const value: unknown = await requestResult(store.get(claim.intent.intentId));
    if (value === undefined) {
      await done;
      return false;
    }
    if (!isIntentRecord(value)) {
      transaction.abort();
      await done.catch(() => undefined);
      throw new Error("Malformed persisted Council intent record");
    }
    if (value.status !== "CLAIMED" ||
        value.leaseOwner !== claim.ownerId ||
        value.leaseToken !== claim.claimToken ||
        value.attempt !== claim.fencingGeneration ||
        (value.leaseExpiresAt ?? 0) <= this.now()) {
      await done;
      return false;
    }
    mutation(store, value);
    await done;
    this.notifySubscribers(broadcast, notifyLocal);
    return true;
  }

  private validateIntent(intent: CouncilWorkIntent): void {
    const requiredFields: unknown[] = [
      intent?.intentId,
      intent?.requester,
      intent?.objective,
      intent?.question,
      intent?.checkpoint,
    ];
    if (requiredFields.some((value) => typeof value !== "string" || value.trim().length === 0)) {
      throw new Error("Council intent identity and required text fields must be non-empty strings");
    }
    if ((intent.resource !== undefined && typeof intent.resource !== "string") ||
        (intent.resumeRootWorkId !== undefined && typeof intent.resumeRootWorkId !== "string")) {
      throw new Error("Council intent optional fields must be strings");
    }
    // Explicit whitelist: SecurityContext and arbitrary producer fields never enter storage.
    const keys = Object.keys(intent);
    const allowed = new Set([
      "intentId", "requester", "objective", "question", "checkpoint",
      "resource", "resumeRootWorkId",
    ]);
    if (keys.some((key) => !allowed.has(key))) {
      throw new Error("Council intent contains fields outside the persistence contract");
    }
  }
}
