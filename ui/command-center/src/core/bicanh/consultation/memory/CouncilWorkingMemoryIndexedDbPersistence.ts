import type {
  CouncilBicanhEvidenceDecisionContext,
} from "../evidence/CouncilBicanhEvidenceDecisionContextContract";

import type {
  CouncilBicanhEvidenceFinding,
} from "../evidence/CouncilBicanhEvidenceFindingContract";

export type CouncilWorkingMemoryMetadataEventType =
  | "DECISION_CONTEXT"
  | "EVIDENCE_FINDING";

export interface CouncilWorkingMemoryMetadataRecord {
  readonly schemaVersion: 1;
  readonly recordId: string;
  readonly eventType: CouncilWorkingMemoryMetadataEventType;
  readonly workIdHash: string;
  readonly checkpointHash: string;
  readonly assessment: "OBSERVED" | "PARTIAL" | "UNAVAILABLE";
  readonly severity: "INFO" | "WARNING" | "CRITICAL";
  readonly decisionReady: boolean;
  readonly recordedAt: string;
}

export interface CouncilWorkingMemoryPersistence {
  recordDecisionContext(
    context: CouncilBicanhEvidenceDecisionContext,
  ): Promise<void>;
  recordEvidenceFinding(
    finding: CouncilBicanhEvidenceFinding,
  ): Promise<void>;
}

export interface CouncilWorkingMemoryIndexedDbPersistenceOptions {
  readonly databaseName?: string;
  readonly storeName?: string;
  readonly indexedDBFactory?: IDBFactory;
  readonly cryptoProvider?: Crypto;
}

const DEFAULT_DATABASE = "mysticos-council-working-memory";
const DEFAULT_STORE = "decision-metadata";

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Council working-memory IndexedDB request failed"));
  });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () =>
      reject(transaction.error ?? new Error("Council working-memory transaction aborted"));
    transaction.onerror = () =>
      reject(transaction.error ?? new Error("Council working-memory transaction failed"));
  });
}

function isMetadataRecord(value: unknown): value is CouncilWorkingMemoryMetadataRecord {
  if (value === null || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  const allowed = new Set([
    "schemaVersion",
    "recordId",
    "eventType",
    "workIdHash",
    "checkpointHash",
    "assessment",
    "severity",
    "decisionReady",
    "recordedAt",
  ]);
  return Object.keys(record).every((key) => allowed.has(key)) &&
    record.schemaVersion === 1 &&
    typeof record.recordId === "string" &&
    /^[a-f0-9]{64}$/.test(record.recordId) &&
    (record.eventType === "DECISION_CONTEXT" || record.eventType === "EVIDENCE_FINDING") &&
    typeof record.workIdHash === "string" &&
    /^[a-f0-9]{64}$/.test(record.workIdHash) &&
    typeof record.checkpointHash === "string" &&
    /^[a-f0-9]{64}$/.test(record.checkpointHash) &&
    (record.assessment === "OBSERVED" || record.assessment === "PARTIAL" || record.assessment === "UNAVAILABLE") &&
    (record.severity === "INFO" || record.severity === "WARNING" || record.severity === "CRITICAL") &&
    typeof record.decisionReady === "boolean" &&
    typeof record.recordedAt === "string" &&
    Number.isFinite(Date.parse(record.recordedAt));
}

/**
 * Durable, privacy-minimized recovery metadata for Council working memory.
 *
 * Raw questions, objectives, evidence content, URLs, screenshots, credentials,
 * SecurityContext and complete decision-context objects are never persisted.
 * The hashes are correlation keys only; this journal cannot reconstruct source
 * evidence or grant decision authority after restart.
 */
export class CouncilWorkingMemoryIndexedDbPersistence
  implements CouncilWorkingMemoryPersistence
{
  private readonly factory: IDBFactory;
  private readonly cryptoProvider: Crypto;
  private readonly databaseName: string;
  private readonly storeName: string;
  private databasePromise: Promise<IDBDatabase> | undefined;
  private recoveredMetadata: readonly CouncilWorkingMemoryMetadataRecord[] | undefined;

  constructor(options: CouncilWorkingMemoryIndexedDbPersistenceOptions = {}) {
    const factory = options.indexedDBFactory ?? globalThis.indexedDB;
    const cryptoProvider = options.cryptoProvider ?? globalThis.crypto;
    if (!factory) {
      throw new Error("IndexedDB is unavailable; durable Council working memory cannot start");
    }
    if (!cryptoProvider?.subtle) {
      throw new Error("Web Crypto SHA-256 is unavailable; durable Council working memory cannot start");
    }
    this.factory = factory;
    this.cryptoProvider = cryptoProvider;
    this.databaseName = options.databaseName ?? DEFAULT_DATABASE;
    this.storeName = options.storeName ?? DEFAULT_STORE;
  }

  /**
   * Opens the journal and validates every persisted record before the runtime
   * is allowed to consume its recovery metadata. No domain working-memory
   * entries are reconstructed from hashes.
   */
  async initialize(): Promise<void> {
    this.recoveredMetadata = undefined;
    const metadata = await this.listMetadata();
    this.recoveredMetadata = Object.freeze([...metadata]);
  }

  /**
   * Returns the validated, privacy-minimized journal snapshot loaded by
   * initialize(). The snapshot is informational only: hashes cannot recreate
   * evidence, decision context, requester identity, or decision authority.
   */
  getRecoveredMetadata(): readonly CouncilWorkingMemoryMetadataRecord[] {
    if (!this.recoveredMetadata) {
      throw new Error(
        "Council working-memory metadata must be initialized and validated before recovery access",
      );
    }
    return this.recoveredMetadata;
  }

  async recordDecisionContext(
    context: CouncilBicanhEvidenceDecisionContext,
  ): Promise<void> {
    await this.writeMetadata({
      eventType: "DECISION_CONTEXT",
      workId: context.workId,
      checkpoint: context.checkpoint,
      assessment: context.assessment,
      severity: context.severity,
      decisionReady: context.decisionReady,
      recordedAt: context.createdAt,
    });
  }

  async recordEvidenceFinding(
    finding: CouncilBicanhEvidenceFinding,
  ): Promise<void> {
    await this.writeMetadata({
      eventType: "EVIDENCE_FINDING",
      workId: finding.workId ?? finding.checkpoint,
      checkpoint: finding.checkpoint,
      assessment: finding.assessment,
      severity: finding.severity,
      decisionReady: finding.assessment === "OBSERVED",
      recordedAt: finding.capturedAt,
    });
  }

  async listMetadata(): Promise<readonly CouncilWorkingMemoryMetadataRecord[]> {
    const database = await this.open();
    const transaction = database.transaction(this.storeName, "readonly");
    const done = transactionDone(transaction);
    const values: unknown[] = await requestResult(
      transaction.objectStore(this.storeName).getAll(),
    );
    await done;
    if (!values.every(isMetadataRecord)) {
      throw new Error("Malformed or non-allowlisted Council working-memory metadata found");
    }
    return values;
  }

  close(): void {
    void this.databasePromise?.then((database) => database.close());
    this.databasePromise = undefined;
    this.recoveredMetadata = undefined;
  }

  private async writeMetadata(input: {
    eventType: CouncilWorkingMemoryMetadataEventType;
    workId: string;
    checkpoint: string;
    assessment: CouncilWorkingMemoryMetadataRecord["assessment"];
    severity: CouncilWorkingMemoryMetadataRecord["severity"];
    decisionReady: boolean;
    recordedAt: string;
  }): Promise<void> {
    if (!input.workId.trim() || !input.checkpoint.trim() ||
        !Number.isFinite(Date.parse(input.recordedAt))) {
      throw new Error("Council working-memory metadata identity and timestamp are invalid");
    }
    const workIdHash = await this.digest(input.workId);
    const checkpointHash = await this.digest(input.checkpoint);
    const record: CouncilWorkingMemoryMetadataRecord = {
      schemaVersion: 1,
      recordId: await this.digest(`${input.eventType}\u0000${input.workId}\u0000${input.checkpoint}`),
      eventType: input.eventType,
      workIdHash,
      checkpointHash,
      assessment: input.assessment,
      severity: input.severity,
      decisionReady: input.decisionReady,
      recordedAt: input.recordedAt,
    };
    if (!isMetadataRecord(record)) {
      throw new Error("Council working-memory metadata failed its persistence allowlist");
    }
    const database = await this.open();
    const transaction = database.transaction(this.storeName, "readwrite");
    const done = transactionDone(transaction);
    try {
      transaction.objectStore(this.storeName).put(record);
    } catch (error) {
      try {
        transaction.abort();
      } catch {
        // The transaction may already be inactive.
      }
      await done.catch(() => undefined);
      throw error;
    }
    await done;
  }

  private async digest(value: string): Promise<string> {
    const bytes = new TextEncoder().encode(value);
    const digest = await this.cryptoProvider.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest), (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join("");
  }

  private open(): Promise<IDBDatabase> {
    if (this.databasePromise) return this.databasePromise;
    this.databasePromise = new Promise((resolve, reject) => {
      const request = this.factory.open(this.databaseName, 1);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(this.storeName)) {
          database.createObjectStore(this.storeName, { keyPath: "recordId" });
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
        reject(request.error ?? new Error("Unable to open durable Council working memory"));
      };
      request.onblocked = () => {
        this.databasePromise = undefined;
        reject(new Error("Opening durable Council working memory is blocked"));
      };
    });
    return this.databasePromise;
  }
}
