export type CouncilContinuationAction =
  | "ACQUIRE-EVIDENCE"
  | "VERIFY-EVIDENCE-AUTHORITY"
  | "INSPECT-REALITY"
  | "COMPLETE-DECISION-CONTEXT";

export interface CouncilContinuationOperationInput {
  readonly rootWorkId: string;
  readonly sourceWorkId: string;
  readonly checkpoint: string;
  readonly sourceNextWorkId: string;
  readonly action: CouncilContinuationAction;
  /** Canonicalized in memory and hashed before persistence. Never stored raw. */
  readonly requestFingerprint: string;
}

export interface CouncilContinuationOperationAttempt {
  readonly operationId: string;
  readonly attemptCount: number;
  readonly replayDetected: boolean;
}

export interface CouncilContinuationOperationLedger {
  recordAttempt(
    input: CouncilContinuationOperationInput,
  ): Promise<CouncilContinuationOperationAttempt>;
  initialize?(): Promise<void>;
  close?(): void;
}

interface PersistedOperationRecord {
  readonly schemaVersion: 1;
  readonly operationId: string;
  readonly rootWorkIdHash: string;
  readonly sourceWorkIdHash: string;
  readonly checkpointHash: string;
  readonly sourceNextWorkIdHash: string;
  readonly action: CouncilContinuationAction;
  readonly requestFingerprintHash: string;
  readonly attemptCount: number;
  readonly firstSeenAt: string;
  readonly lastSeenAt: string;
}

const DATABASE_NAME = "mysticos-council-continuation-operations";
const STORE_NAME = "operation-attempts";
const ACTIONS = new Set<CouncilContinuationAction>([
  "ACQUIRE-EVIDENCE",
  "VERIFY-EVIDENCE-AUTHORITY",
  "INSPECT-REALITY",
  "COMPLETE-DECISION-CONTEXT",
]);

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(
      request.error ?? new Error("Council continuation ledger request failed"),
    );
  });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(
      transaction.error ?? new Error("Council continuation ledger transaction aborted"),
    );
    transaction.onerror = () => reject(
      transaction.error ?? new Error("Council continuation ledger transaction failed"),
    );
  });
}

function isHash(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
}

function isPersistedOperationRecord(value: unknown): value is PersistedOperationRecord {
  if (value === null || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  const allowed = new Set([
    "schemaVersion", "operationId", "rootWorkIdHash", "sourceWorkIdHash",
    "checkpointHash", "sourceNextWorkIdHash", "action",
    "requestFingerprintHash", "attemptCount", "firstSeenAt", "lastSeenAt",
  ]);
  return Object.keys(record).every((key) => allowed.has(key)) &&
    record.schemaVersion === 1 &&
    isHash(record.operationId) &&
    isHash(record.rootWorkIdHash) &&
    isHash(record.sourceWorkIdHash) &&
    isHash(record.checkpointHash) &&
    isHash(record.sourceNextWorkIdHash) &&
    ACTIONS.has(record.action as CouncilContinuationAction) &&
    isHash(record.requestFingerprintHash) &&
    Number.isSafeInteger(record.attemptCount) &&
    (record.attemptCount as number) >= 1 &&
    typeof record.firstSeenAt === "string" &&
    Number.isFinite(Date.parse(record.firstSeenAt)) &&
    typeof record.lastSeenAt === "string" &&
    Number.isFinite(Date.parse(record.lastSeenAt));
}

function validateInput(input: CouncilContinuationOperationInput): void {
  for (const [name, value] of Object.entries({
    rootWorkId: input.rootWorkId,
    sourceWorkId: input.sourceWorkId,
    checkpoint: input.checkpoint,
    sourceNextWorkId: input.sourceNextWorkId,
    requestFingerprint: input.requestFingerprint,
  })) {
    if (typeof value !== "string" || value.trim().length === 0) {
      throw new Error(`Council continuation operation ${name} is required`);
    }
  }
  if (!ACTIONS.has(input.action)) {
    throw new Error("Council continuation operation action is invalid");
  }
}

export class InMemoryCouncilContinuationOperationLedger
  implements CouncilContinuationOperationLedger
{
  private readonly attempts = new Map<string, number>();

  async recordAttempt(
    input: CouncilContinuationOperationInput,
  ): Promise<CouncilContinuationOperationAttempt> {
    validateInput(input);
    const operationId = await digest(
      globalThis.crypto,
      canonicalOperationIdentity(input),
    );
    const attemptCount = (this.attempts.get(operationId) ?? 0) + 1;
    this.attempts.set(operationId, attemptCount);
    return { operationId, attemptCount, replayDetected: attemptCount > 1 };
  }
}

export interface IndexedDbCouncilContinuationOperationLedgerOptions {
  readonly indexedDBFactory?: IDBFactory;
  readonly cryptoProvider?: Crypto;
  readonly databaseName?: string;
}

export class IndexedDbCouncilContinuationOperationLedger
  implements CouncilContinuationOperationLedger
{
  private readonly factory: IDBFactory;
  private readonly cryptoProvider: Crypto;
  private readonly databaseName: string;
  private databasePromise: Promise<IDBDatabase> | undefined;

  constructor(options: IndexedDbCouncilContinuationOperationLedgerOptions = {}) {
    const factory = options.indexedDBFactory ?? globalThis.indexedDB;
    const cryptoProvider = options.cryptoProvider ?? globalThis.crypto;
    if (!factory) {
      throw new Error("IndexedDB is unavailable; continuation operation ledger cannot start");
    }
    if (!cryptoProvider?.subtle) {
      throw new Error("Web Crypto SHA-256 is unavailable; continuation operation ledger cannot start");
    }
    this.factory = factory;
    this.cryptoProvider = cryptoProvider;
    this.databaseName = options.databaseName ?? DATABASE_NAME;
  }

  async initialize(): Promise<void> {
    const database = await this.open();
    const transaction = database.transaction(STORE_NAME, "readonly");
    const done = transactionDone(transaction);
    const values: unknown[] = await requestResult(
      transaction.objectStore(STORE_NAME).getAll(),
    );
    await done;
    if (!values.every(isPersistedOperationRecord)) {
      throw new Error("Malformed or non-allowlisted Council continuation operation record found");
    }
  }

  async recordAttempt(
    input: CouncilContinuationOperationInput,
  ): Promise<CouncilContinuationOperationAttempt> {
    validateInput(input);
    const identity = canonicalOperationIdentity(input);
    const [
      operationId,
      rootWorkIdHash,
      sourceWorkIdHash,
      checkpointHash,
      sourceNextWorkIdHash,
      requestFingerprintHash,
    ] = await Promise.all([
      digest(this.cryptoProvider, identity),
      digest(this.cryptoProvider, input.rootWorkId),
      digest(this.cryptoProvider, input.sourceWorkId),
      digest(this.cryptoProvider, input.checkpoint),
      digest(this.cryptoProvider, input.sourceNextWorkId),
      digest(this.cryptoProvider, input.requestFingerprint),
    ]);

    const database = await this.open();
    const transaction = database.transaction(STORE_NAME, "readwrite");
    const done = transactionDone(transaction);
    const store = transaction.objectStore(STORE_NAME);
    try {
      const previous = await requestResult(store.get(operationId)) as
        PersistedOperationRecord | undefined;
      if (previous !== undefined && !isPersistedOperationRecord(previous)) {
        throw new Error("Malformed or non-allowlisted Council continuation operation record found");
      }
      if (previous !== undefined && (
        previous.rootWorkIdHash !== rootWorkIdHash ||
        previous.sourceWorkIdHash !== sourceWorkIdHash ||
        previous.checkpointHash !== checkpointHash ||
        previous.sourceNextWorkIdHash !== sourceNextWorkIdHash ||
        previous.action !== input.action ||
        previous.requestFingerprintHash !== requestFingerprintHash
      )) {
        throw new Error("Council continuation operation identity collision or record corruption detected");
      }
      const now = new Date().toISOString();
      const attemptCount = (previous?.attemptCount ?? 0) + 1;
      const record: PersistedOperationRecord = {
        schemaVersion: 1,
        operationId,
        rootWorkIdHash,
        sourceWorkIdHash,
        checkpointHash,
        sourceNextWorkIdHash,
        action: input.action,
        requestFingerprintHash,
        attemptCount,
        firstSeenAt: previous?.firstSeenAt ?? now,
        lastSeenAt: now,
      };
      if (!isPersistedOperationRecord(record)) {
        throw new Error("Council continuation operation failed its persistence allowlist");
      }
      store.put(record);
      await done;
      return { operationId, attemptCount, replayDetected: attemptCount > 1 };
    } catch (error) {
      try { transaction.abort(); } catch { /* already inactive */ }
      await done.catch(() => undefined);
      throw error;
    }
  }

  close(): void {
    void this.databasePromise?.then((database) => database.close());
    this.databasePromise = undefined;
  }

  private open(): Promise<IDBDatabase> {
    if (this.databasePromise) return this.databasePromise;
    this.databasePromise = new Promise((resolve, reject) => {
      const request = this.factory.open(this.databaseName, 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE_NAME)) {
          request.result.createObjectStore(STORE_NAME, { keyPath: "operationId" });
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
        reject(request.error ?? new Error("Unable to open Council continuation operation ledger"));
      };
      request.onblocked = () => {
        this.databasePromise = undefined;
        reject(new Error("Opening Council continuation operation ledger is blocked"));
      };
    });
    return this.databasePromise;
  }
}

function canonicalOperationIdentity(input: CouncilContinuationOperationInput): string {
  return JSON.stringify([
    "COUNCIL_CONTINUATION_OPERATION_V1",
    input.rootWorkId,
    input.sourceWorkId,
    input.checkpoint,
    input.sourceNextWorkId,
    input.action,
    input.requestFingerprint,
  ]);
}

async function digest(cryptoProvider: Crypto, value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const result = await cryptoProvider.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(result), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}
