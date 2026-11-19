import type { LocalNoteSyncMetadata, LocalOutboxRecord } from "./sharedNotesRepository";

const DATABASE_NAME = "mysticos-shared-notes";
const DATABASE_VERSION = 9;
const OUTBOX_STORE = "syncOutbox";
const NOTE_SYNC_METADATA_STORE = "noteSyncMetadata";
const SUPERSESSIONS_STORE = "syncOutboxSupersessions";
const RECEIPTS_STORE = "syncPushReceipts";
const UUID_V4_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface PushAcknowledgement {
  readonly operationId: string;
  readonly status: "accepted" | "duplicate";
  readonly serverVersion: number;
  readonly changeCursor: string;
}

export interface PushAcknowledgementReceipt extends PushAcknowledgement {
  readonly workspaceId: string;
  readonly noteId: string;
  readonly acknowledgedAt: string;
  readonly fingerprint: string;
}

export interface AppliedPushAcknowledgement {
  readonly operationId: string;
  readonly noteId: string;
  readonly serverVersion: number;
  readonly replayed: boolean;
}

export class PushAcknowledgementError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PushAcknowledgementError";
  }
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Không thể đọc Push acknowledgement."));
  });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error("Giao dịch Push acknowledgement đã bị hủy."));
    transaction.onerror = () => reject(transaction.error ?? new Error("Giao dịch Push acknowledgement thất bại."));
  });
}

function fingerprint(value: PushAcknowledgement): string {
  return JSON.stringify({
    operationId: value.operationId,
    // accepted and duplicate are two delivery labels for the same durable Hub outcome.
    serverVersion: value.serverVersion,
    changeCursor: value.changeCursor
  });
}

function validateAcknowledgement(value: unknown): PushAcknowledgement {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new PushAcknowledgementError("Push acknowledgement phải là object.");
  }
  const record = value as Record<string, unknown>;
  const allowed = ["operationId", "status", "serverVersion", "changeCursor"];
  if (Object.keys(record).some(key => !allowed.includes(key)) ||
      allowed.some(key => !(key in record)) ||
      typeof record.operationId !== "string" || !UUID_V4_PATTERN.test(record.operationId) ||
      (record.status !== "accepted" && record.status !== "duplicate") ||
      !Number.isSafeInteger(record.serverVersion) || (record.serverVersion as number) < 1 ||
      typeof record.changeCursor !== "string" || record.changeCursor.length < 1 || record.changeCursor.length > 512) {
    throw new PushAcknowledgementError("Push acknowledgement sai schema hoặc chứa trường không hỗ trợ.");
  }
  return record as unknown as PushAcknowledgement;
}

function applyOperationToBaseline(
  operation: LocalOutboxRecord,
  baseline: LocalNoteSyncMetadata["acknowledgedBaseline"],
): NonNullable<LocalNoteSyncMetadata["acknowledgedBaseline"]> {
  if (operation.operation === "CREATE" && operation.payload.kind === "CREATE") {
    if (baseline !== null) throw new PushAcknowledgementError("CREATE không thể ghi đè acknowledged baseline đã tồn tại.");
    return {
      title: operation.payload.note.title,
      content: operation.payload.note.content,
      deletedAt: null
    };
  }
  if (baseline === null) throw new PushAcknowledgementError("Operation không có acknowledged baseline để áp dụng.");
  if (operation.operation === "UPDATE" && operation.payload.kind === "UPDATE") {
    if (baseline.deletedAt !== null) throw new PushAcknowledgementError("UPDATE không thể áp dụng trên baseline đã xóa; cần RESTORE trước.");
    return {
      ...baseline,
      ...(operation.payload.changes.title !== undefined ? { title: operation.payload.changes.title } : {}),
      ...(operation.payload.changes.content !== undefined ? { content: operation.payload.changes.content } : {})
    };
  }
  if (operation.operation === "DELETE" && operation.payload.kind === "DELETE") {
    if (baseline.deletedAt !== null) throw new PushAcknowledgementError("DELETE không thể áp dụng lần nữa trên baseline đã xóa.");
    return { ...baseline, deletedAt: operation.payload.deletedAt };
  }
  if (operation.operation === "RESTORE" && operation.payload.kind === "RESTORE") {
    if (baseline.deletedAt === null) throw new PushAcknowledgementError("RESTORE chỉ hợp lệ khi baseline Hub đang bị xóa.");
    return { ...baseline, deletedAt: null };
  }
  throw new PushAcknowledgementError("Operation và payload không khớp.");
}

/**
 * Persists only durable accepted/duplicate Hub outcomes. The Outbox item,
 * acknowledged baseline/version and replay receipt commit in one IDB transaction.
 * It never performs network I/O and never applies Hub text over the editable note.
 */
export class SharedNotesPushAckRepository {
  private readonly factory: IDBFactory | undefined;
  private readonly databaseName: string;
  private databasePromise: Promise<IDBDatabase> | undefined;

  constructor(options: { indexedDBFactory?: IDBFactory; databaseName?: string } = {}) {
    this.factory = options.indexedDBFactory ?? globalThis.indexedDB;
    this.databaseName = options.databaseName ?? DATABASE_NAME;
  }

  async applyAcknowledgements(values: readonly unknown[]): Promise<AppliedPushAcknowledgement[]> {
    if (!Array.isArray(values) || values.length < 1 || values.length > 50) {
      throw new PushAcknowledgementError("Số acknowledgement phải từ 1 đến 50.");
    }
    const acknowledgements = values.map(validateAcknowledgement);
    const ids = new Set<string>();
    const noteIds = new Set<string>();
    for (const item of acknowledgements) {
      if (ids.has(item.operationId)) throw new PushAcknowledgementError("Batch chứa operationId trùng lặp.");
      ids.add(item.operationId);
    }

    const database = await this.open();
    const transaction = database.transaction(
      [OUTBOX_STORE, NOTE_SYNC_METADATA_STORE, SUPERSESSIONS_STORE, RECEIPTS_STORE],
      "readwrite"
    );
    const done = transactionDone(transaction);
    try {
      const outbox = transaction.objectStore(OUTBOX_STORE);
      const metadataStore = transaction.objectStore(NOTE_SYNC_METADATA_STORE);
      const supersessions = transaction.objectStore(SUPERSESSIONS_STORE);
      const receipts = transaction.objectStore(RECEIPTS_STORE);
      const allOutbox = await requestResult(outbox.getAll() as IDBRequest<LocalOutboxRecord[]>);
      const allSupersessions = await requestResult(supersessions.getAll() as IDBRequest<Array<{ operationId: string }>>);
      const supersededIds = new Set(allSupersessions.map(item => item.operationId));
      const eligible = allOutbox.filter(item => !supersededIds.has(item.operationId));
      const applied: AppliedPushAcknowledgement[] = [];

      for (const acknowledgement of acknowledgements) {
        const ackFingerprint = fingerprint(acknowledgement);
        const priorReceipt = await requestResult(
          receipts.get(acknowledgement.operationId) as IDBRequest<PushAcknowledgementReceipt | undefined>
        );
        if (priorReceipt) {
          if (noteIds.has(priorReceipt.noteId)) {
            throw new PushAcknowledgementError("Mỗi batch chỉ được acknowledge tối đa một operation trên mỗi ghi chú.");
          }
          noteIds.add(priorReceipt.noteId);
          if (priorReceipt.fingerprint !== ackFingerprint) {
            throw new PushAcknowledgementError("Acknowledgement replay có nội dung khác receipt đã lưu.");
          }
          applied.push({
            operationId: acknowledgement.operationId,
            noteId: priorReceipt.noteId,
            serverVersion: priorReceipt.serverVersion,
            replayed: true
          });
          continue;
        }

        const operation = await requestResult(
          outbox.get(acknowledgement.operationId) as IDBRequest<LocalOutboxRecord | undefined>
        );
        if (!operation) throw new PushAcknowledgementError("Không tìm thấy Outbox operation đang chờ acknowledgement.");
        if (supersededIds.has(operation.operationId)) {
          throw new PushAcknowledgementError("Operation đã bị supersede và không thể được acknowledge.");
        }
        if (noteIds.has(operation.entityId)) {
          throw new PushAcknowledgementError("Mỗi batch chỉ được acknowledge tối đa một operation trên mỗi ghi chú.");
        }
        noteIds.add(operation.entityId);

        const metadata = await requestResult(
          metadataStore.get(operation.entityId) as IDBRequest<LocalNoteSyncMetadata | undefined>
        );
        if (!metadata || metadata.workspaceId !== operation.workspaceId ||
            metadata.remoteNoteId !== operation.entityId || metadata.unresolvedConflictId !== null) {
          throw new PushAcknowledgementError("Association hoặc conflict state không cho phép acknowledge operation.");
        }
        const noteOperations = eligible.filter(item => item.entityId === operation.entityId)
          .sort((a, b) => a.localSequence - b.localSequence);
        if (noteOperations[0]?.operationId !== operation.operationId) {
          throw new PushAcknowledgementError("Chỉ operation đầu tiên còn gửi được của ghi chú mới được acknowledge.");
        }
        if (operation.baseVersion !== metadata.serverVersion) {
          throw new PushAcknowledgementError("Base version của Outbox không khớp acknowledged server version.");
        }
        const expectedVersion = operation.baseVersion === null ? 1 : operation.baseVersion + 1;
        if (acknowledgement.serverVersion !== expectedVersion) {
          throw new PushAcknowledgementError("Hub serverVersion không khớp version kế tiếp mong đợi.");
        }
        const nextBaseline = applyOperationToBaseline(operation, metadata.acknowledgedBaseline);
        const receipt: PushAcknowledgementReceipt = {
          ...acknowledgement,
          workspaceId: operation.workspaceId,
          noteId: operation.entityId,
          acknowledgedAt: new Date().toISOString(),
          fingerprint: ackFingerprint
        };

        metadataStore.put({
          ...metadata,
          serverVersion: acknowledgement.serverVersion,
          acknowledgedBaseline: nextBaseline
        } satisfies LocalNoteSyncMetadata);
        outbox.delete(operation.operationId);
        receipts.add(receipt);
        applied.push({
          operationId: operation.operationId,
          noteId: operation.entityId,
          serverVersion: acknowledgement.serverVersion,
          replayed: false
        });
      }

      await done;
      return applied;
    } catch (cause) {
      try { transaction.abort(); } catch { /* transaction may already be inactive */ }
      await done.catch(() => undefined);
      throw cause;
    }
  }

  async getReceipt(operationId: string): Promise<PushAcknowledgementReceipt | null> {
    const database = await this.open();
    const transaction = database.transaction(RECEIPTS_STORE, "readonly");
    const done = transactionDone(transaction);
    const receipt = await requestResult(
      transaction.objectStore(RECEIPTS_STORE).get(operationId) as IDBRequest<PushAcknowledgementReceipt | undefined>
    );
    await done;
    return receipt ?? null;
  }

  close(): void {
    void this.databasePromise?.then(database => database.close());
    this.databasePromise = undefined;
  }

  private open(): Promise<IDBDatabase> {
    if (!this.factory) return Promise.reject(new Error("IndexedDB không khả dụng trên thiết bị này."));
    if (this.databasePromise) return this.databasePromise;
    this.databasePromise = new Promise((resolve, reject) => {
      const request = this.factory!.open(this.databaseName, DATABASE_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains("notes")) db.createObjectStore("notes", { keyPath: "id" });
        if (!db.objectStoreNames.contains("syncMetadata")) db.createObjectStore("syncMetadata", { keyPath: "key" });
        if (!db.objectStoreNames.contains("resyncSessions")) db.createObjectStore("resyncSessions", { keyPath: "snapshotId" });
        if (!db.objectStoreNames.contains("resyncStaging")) db.createObjectStore("resyncStaging", { keyPath: ["snapshotId", "noteId"] });
        if (!db.objectStoreNames.contains("resyncPageReceipts")) db.createObjectStore("resyncPageReceipts", { keyPath: ["snapshotId", "requestCursor"] });
        if (!db.objectStoreNames.contains("remoteProjectionOverrides")) db.createObjectStore("remoteProjectionOverrides", { keyPath: ["snapshotId", "noteId"] });
        if (!db.objectStoreNames.contains("inboxPageReceipts")) db.createObjectStore("inboxPageReceipts", { keyPath: ["snapshotId", "requestCursor"] });
        if (!db.objectStoreNames.contains(NOTE_SYNC_METADATA_STORE)) db.createObjectStore(NOTE_SYNC_METADATA_STORE, { keyPath: "noteId" });
        if (!db.objectStoreNames.contains(OUTBOX_STORE)) {
          const outbox = db.createObjectStore(OUTBOX_STORE, { keyPath: "operationId" });
          outbox.createIndex("byNoteSequence", ["entityId", "localSequence"], { unique: true });
        } else {
          const outbox = request.transaction!.objectStore(OUTBOX_STORE);
          if (!outbox.indexNames.contains("byNoteSequence")) outbox.createIndex("byNoteSequence", ["entityId", "localSequence"], { unique: true });
        }
        if (!db.objectStoreNames.contains(SUPERSESSIONS_STORE)) db.createObjectStore(SUPERSESSIONS_STORE, { keyPath: "operationId" });
        if (!db.objectStoreNames.contains("syncConflicts")) {
          const conflicts = db.createObjectStore("syncConflicts", { keyPath: "conflictId" });
          conflicts.createIndex("byWorkspaceNote", ["workspaceId", "noteId"], { unique: false });
          conflicts.createIndex("byWorkspace", "workspaceId", { unique: false });
        }
        if (!db.objectStoreNames.contains(RECEIPTS_STORE)) db.createObjectStore(RECEIPTS_STORE, { keyPath: "operationId" });
        if (!request.result.objectStoreNames.contains("deviceKeys")) {
          request.result.createObjectStore("deviceKeys", { keyPath: "id" });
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
        reject(request.error ?? new Error("Không thể mở Push acknowledgement database."));
      };
      request.onblocked = () => {
        this.databasePromise = undefined;
        reject(new Error("Đang có tab khác giữ phiên bản IndexedDB cũ; hãy đóng tab đó rồi thử lại."));
      };
    });
    return this.databasePromise;
  }
}
