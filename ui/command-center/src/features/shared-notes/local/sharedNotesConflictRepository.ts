import type { SharedNote } from "../domain/note";
import type { LocalNoteSyncMetadata } from "./sharedNotesRepository";
import type { RemoteNoteSnapshot } from "./sharedNotesResyncRepository";

const DATABASE_NAME = "mysticos-shared-notes";
const DATABASE_VERSION = 7;
const CONFLICTS_STORE = "syncConflicts";
const NOTE_SYNC_METADATA_STORE = "noteSyncMetadata";
const UUID_V4_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAX_TEXT_BYTES = 100_000;
const MAX_BLOCKING_OPERATIONS = 50;

export type NoteConflictReason =
  | "LOCAL_DIVERGED"
  | "REMOTE_TOMBSTONE_WITH_LOCAL_CHANGES"
  | "REMOTE_VERSION_REGRESSION"
  | "EQUAL_VERSION_MISMATCH"
  | "UNRESOLVED_CONFLICT"
  | "ASSOCIATION_MISMATCH"
  | "MISSING_BASELINE";

export interface NoteConflictRecord {
  readonly conflictId: string;
  readonly schemaVersion: 1;
  readonly workspaceId: string;
  readonly noteId: string;
  readonly reason: NoteConflictReason;
  readonly state: "unresolved" | "resolved";
  readonly detectedAt: string;
  readonly localSequence: number;
  readonly acknowledgedServerVersion: number | null;
  readonly remoteServerVersion: number;
  readonly blockingOperationIds: readonly string[];
  readonly localCandidate: {
    readonly title: string;
    readonly content: string;
    readonly deletedAt: string | null;
  };
  readonly remoteCandidate: RemoteNoteSnapshot;
  readonly fingerprint: string;
}

export class ConflictStateError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConflictStateError";
  }
}

export interface CreateNoteConflictInput {
  readonly workspaceId: string;
  readonly localNote: SharedNote;
  readonly association: LocalNoteSyncMetadata;
  readonly remoteCandidate: RemoteNoteSnapshot;
  readonly reason: NoteConflictReason;
  readonly blockingOperationIds: readonly string[];
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Không thể đọc Conflict Repository."));
  });
}
function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error("Giao dịch Conflict đã bị hủy."));
    transaction.onerror = () => reject(transaction.error ?? new Error("Giao dịch Conflict thất bại."));
  });
}
function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
function validateRemote(value: unknown, workspaceId: string, noteId: string): RemoteNoteSnapshot {
  if (!isRecord(value) ||
      value.id !== noteId || value.workspaceId !== workspaceId ||
      typeof value.title !== "string" || typeof value.content !== "string" ||
      !Number.isSafeInteger(value.version) || Number(value.version) < 1 ||
      typeof value.createdAt !== "string" || typeof value.updatedAt !== "string" ||
      !(value.deletedAt === null || typeof value.deletedAt === "string") ||
      typeof value.lastModifiedByDeviceId !== "string" || !value.lastModifiedByDeviceId) {
    throw new ConflictStateError("Remote candidate không hợp lệ hoặc sai workspace/note.");
  }
  return {
    id: noteId, workspaceId, title: value.title, content: value.content,
    version: Number(value.version), createdAt: value.createdAt,
    updatedAt: value.updatedAt, deletedAt: value.deletedAt as string | null,
    lastModifiedByDeviceId: value.lastModifiedByDeviceId,
  };
}
function stableFingerprint(value: Omit<NoteConflictRecord, "fingerprint">): string {
  return JSON.stringify({
    schemaVersion: value.schemaVersion, workspaceId: value.workspaceId,
    noteId: value.noteId, reason: value.reason, localSequence: value.localSequence,
    acknowledgedServerVersion: value.acknowledgedServerVersion,
    remoteServerVersion: value.remoteServerVersion,
    blockingOperationIds: [...value.blockingOperationIds],
    localCandidate: value.localCandidate, remoteCandidate: value.remoteCandidate,
  });
}

export class SharedNotesConflictRepository {
  private readonly factory: IDBFactory | undefined;
  private readonly databaseName: string;
  private databasePromise: Promise<IDBDatabase> | undefined;

  constructor(options: { indexedDBFactory?: IDBFactory; databaseName?: string } = {}) {
    this.factory = options.indexedDBFactory ?? globalThis.indexedDB;
    this.databaseName = options.databaseName ?? DATABASE_NAME;
  }

  async createConflict(input: CreateNoteConflictInput): Promise<{ conflict: NoteConflictRecord; replayed: boolean }> {
    const { workspaceId, localNote, association } = input;
    if (!UUID_V4_PATTERN.test(workspaceId) || !UUID_V4_PATTERN.test(localNote.id) ||
        association.workspaceId !== workspaceId || association.noteId !== localNote.id ||
        association.remoteNoteId !== localNote.id) {
      throw new ConflictStateError("Liên kết note/workspace không hợp lệ.");
    }
    if (!["LOCAL_DIVERGED", "REMOTE_TOMBSTONE_WITH_LOCAL_CHANGES", "REMOTE_VERSION_REGRESSION",
      "EQUAL_VERSION_MISMATCH", "UNRESOLVED_CONFLICT", "ASSOCIATION_MISMATCH", "MISSING_BASELINE"]
      .includes(input.reason)) throw new ConflictStateError("Conflict reason không được hỗ trợ.");
    if (new TextEncoder().encode(localNote.title).length > MAX_TEXT_BYTES ||
        new TextEncoder().encode(localNote.content).length > MAX_TEXT_BYTES) {
      throw new ConflictStateError("Local candidate vượt giới hạn dung lượng.");
    }
    if (input.blockingOperationIds.length > MAX_BLOCKING_OPERATIONS ||
        input.blockingOperationIds.some(id => typeof id !== "string" || !UUID_V4_PATTERN.test(id)) ||
        new Set(input.blockingOperationIds).size !== input.blockingOperationIds.length) {
      throw new ConflictStateError("Danh sách operation đang chặn không hợp lệ.");
    }
    const remoteCandidate = validateRemote(input.remoteCandidate, workspaceId, localNote.id);
    const base: Omit<NoteConflictRecord, "fingerprint"> = {
      conflictId: globalThis.crypto.randomUUID(),
      schemaVersion: 1,
      workspaceId,
      noteId: localNote.id,
      reason: input.reason,
      state: "unresolved",
      detectedAt: new Date().toISOString(),
      localSequence: association.nextLocalSequence - 1,
      acknowledgedServerVersion: association.serverVersion,
      remoteServerVersion: remoteCandidate.version,
      blockingOperationIds: [...input.blockingOperationIds],
      localCandidate: {
        title: localNote.title,
        content: localNote.content,
        deletedAt: localNote.deletedAt,
      },
      remoteCandidate,
    };
    const fingerprint = stableFingerprint(base);
    const database = await this.open();
    const transaction = database.transaction([CONFLICTS_STORE, NOTE_SYNC_METADATA_STORE], "readwrite");
    const done = transactionDone(transaction);
    try {
      const metadataStore = transaction.objectStore(NOTE_SYNC_METADATA_STORE);
      const metadata = await requestResult(
        metadataStore.get(localNote.id) as IDBRequest<LocalNoteSyncMetadata | undefined>,
      );
      if (!metadata || metadata.workspaceId !== workspaceId) {
        throw new ConflictStateError("Không tìm thấy association tương ứng trong IndexedDB.");
      }
      const conflicts = transaction.objectStore(CONFLICTS_STORE);
      const existing = await requestResult(
        conflicts.index("byWorkspaceNote").getAll([workspaceId, localNote.id]) as IDBRequest<NoteConflictRecord[]>,
      );
      const unresolved = existing.find(item => item.state === "unresolved");
      if (unresolved) {
        if (unresolved.fingerprint !== fingerprint) {
          throw new ConflictStateError("Đã có conflict chưa giải quyết với candidate khác; không ghi đè.");
        }
        if (metadata.unresolvedConflictId !== unresolved.conflictId) {
          metadataStore.put({ ...metadata, unresolvedConflictId: unresolved.conflictId });
        }
        await done;
        return { conflict: unresolved, replayed: true };
      }
      if (metadata.unresolvedConflictId) {
        throw new ConflictStateError("Metadata đang chặn Push nhưng không tìm thấy conflict record.");
      }
      const conflict: NoteConflictRecord = { ...base, fingerprint };
      conflicts.add(conflict);
      metadataStore.put({ ...metadata, unresolvedConflictId: conflict.conflictId });
      await done;
      return { conflict, replayed: false };
    } catch (cause) {
      try { transaction.abort(); } catch { /* transaction may already be inactive */ }
      await done.catch(() => undefined);
      throw cause;
    }
  }

  async getUnresolved(workspaceId: string, noteId: string): Promise<NoteConflictRecord | null> {
    const database = await this.open();
    const transaction = database.transaction(CONFLICTS_STORE, "readonly");
    const done = transactionDone(transaction);
    const records = await requestResult(
      transaction.objectStore(CONFLICTS_STORE).index("byWorkspaceNote")
        .getAll([workspaceId, noteId]) as IDBRequest<NoteConflictRecord[]>,
    );
    await done;
    return records.find(item => item.state === "unresolved") ?? null;
  }

  async listUnresolved(workspaceId: string): Promise<NoteConflictRecord[]> {
    const database = await this.open();
    const transaction = database.transaction(CONFLICTS_STORE, "readonly");
    const done = transactionDone(transaction);
    const records = await requestResult(
      transaction.objectStore(CONFLICTS_STORE).index("byWorkspace")
        .getAll(workspaceId) as IDBRequest<NoteConflictRecord[]>,
    );
    await done;
    return records.filter(item => item.state === "unresolved")
      .sort((a, b) => a.detectedAt.localeCompare(b.detectedAt));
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
        if (!db.objectStoreNames.contains("noteSyncMetadata")) db.createObjectStore("noteSyncMetadata", { keyPath: "noteId" });
        if (!db.objectStoreNames.contains("syncOutbox")) {
          const outbox = db.createObjectStore("syncOutbox", { keyPath: "operationId" });
          outbox.createIndex("byNoteSequence", ["entityId", "localSequence"], { unique: true });
        } else {
          const outbox = request.transaction!.objectStore("syncOutbox");
          if (!outbox.indexNames.contains("byNoteSequence")) outbox.createIndex("byNoteSequence", ["entityId", "localSequence"], { unique: true });
        }
        if (!db.objectStoreNames.contains("syncOutboxSupersessions")) db.createObjectStore("syncOutboxSupersessions", { keyPath: "operationId" });
        if (!db.objectStoreNames.contains(CONFLICTS_STORE)) {
          const store = db.createObjectStore(CONFLICTS_STORE, { keyPath: "conflictId" });
          store.createIndex("byWorkspaceNote", ["workspaceId", "noteId"], { unique: false });
          store.createIndex("byWorkspace", "workspaceId", { unique: false });
        }
      };
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => { db.close(); this.databasePromise = undefined; };
        resolve(db);
      };
      request.onerror = () => { this.databasePromise = undefined; reject(request.error ?? new Error("Không thể mở Conflict Repository.")); };
      request.onblocked = () => { this.databasePromise = undefined; reject(new Error("Kho ghi chú đang được kết nối ở phiên bản cũ.")); };
    });
    return this.databasePromise;
  }
}

export const sharedNotesConflictRepository = new SharedNotesConflictRepository();
