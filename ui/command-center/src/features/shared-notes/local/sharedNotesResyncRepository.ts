const DATABASE_NAME = "mysticos-shared-notes";
const DATABASE_VERSION = 9;
const NOTES_STORE = "notes";
const SYNC_METADATA_STORE = "syncMetadata";
const RESYNC_SESSIONS_STORE = "resyncSessions";
const RESYNC_STAGING_STORE = "resyncStaging";
const RESYNC_RECEIPTS_STORE = "resyncPageReceipts";

export interface RemoteNoteSnapshot {
  readonly id: string;
  readonly workspaceId: string;
  readonly title: string;
  readonly content: string;
  readonly version: number;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly deletedAt: string | null;
  readonly lastModifiedByDeviceId: string;
}
export interface ResyncStart {
  readonly schemaVersion: 1;
  readonly snapshotId: string;
  readonly snapshotSequence: number;
  readonly itemCount: number;
  readonly pageCursor: string;
  readonly resumePullCursor: string;
}
export interface ResyncPage {
  readonly schemaVersion: 1;
  readonly snapshotId: string;
  readonly snapshotSequence: number;
  readonly items: readonly RemoteNoteSnapshot[];
  readonly nextCursor: string;
  readonly hasMore: boolean;
  readonly itemCount: number;
  readonly resumePullCursor: string;
  readonly limit: number;
}
interface SyncMetadataRecord {
  key: string;
  value: unknown;
}
interface ResyncSessionRecord {
  snapshotId: string;
  requestId: string;
  snapshotSequence: number;
  itemCount: number;
  pageCursor: string;
  resumePullCursor: string;
  receivedCount: number;
  downloadComplete: boolean;
  status: "downloading" | "complete" | "active" | "abandoned";
}
interface StagedNoteRecord {
  snapshotId: string;
  noteId: string;
  note: RemoteNoteSnapshot;
}
interface PageReceiptRecord {
  snapshotId: string;
  requestCursor: string;
  nextCursor: string;
  fingerprint: string;
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Không thể đọc dữ liệu đồng bộ cục bộ."));
  });
}
function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error("Giao dịch đồng bộ đã bị hủy."));
    transaction.onerror = () => reject(transaction.error ?? new Error("Giao dịch đồng bộ thất bại."));
  });
}
export function validateRemoteNoteSnapshot(value: unknown, workspaceId: string): RemoteNoteSnapshot {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Snapshot chứa ghi chú không hợp lệ.");
  }
  const note = value as Record<string, unknown>;
  if (
    typeof note.id !== "string" || !note.id
    || note.workspaceId !== workspaceId
    || typeof note.title !== "string" || typeof note.content !== "string"
    || !Number.isSafeInteger(note.version) || Number(note.version) < 1
    || typeof note.createdAt !== "string" || typeof note.updatedAt !== "string"
    || !(note.deletedAt === null || typeof note.deletedAt === "string")
    || typeof note.lastModifiedByDeviceId !== "string" || !note.lastModifiedByDeviceId
  ) throw new Error("Snapshot chứa ghi chú sai cấu trúc hoặc sai workspace.");
  return {
    id: note.id,
    workspaceId,
    title: note.title,
    content: note.content,
    version: Number(note.version),
    createdAt: note.createdAt,
    updatedAt: note.updatedAt,
    deletedAt: note.deletedAt as string | null,
    lastModifiedByDeviceId: note.lastModifiedByDeviceId,
  };
}
export function validateResyncStart(start: ResyncStart): void {
  if (
    start.schemaVersion !== 1 || !start.snapshotId
    || !Number.isSafeInteger(start.snapshotSequence) || start.snapshotSequence < 0
    || !Number.isSafeInteger(start.itemCount) || start.itemCount < 0
    || !start.pageCursor || !start.resumePullCursor
  ) throw new Error("Phản hồi bắt đầu resync không hợp lệ.");
}

export class SharedNotesResyncRepository {
  private readonly factory: IDBFactory | undefined;
  private readonly databaseName: string;
  private databasePromise: Promise<IDBDatabase> | undefined;

  constructor(options: { indexedDBFactory?: IDBFactory; databaseName?: string } = {}) {
    this.factory = options.indexedDBFactory ?? globalThis.indexedDB;
    this.databaseName = options.databaseName ?? DATABASE_NAME;
  }

  /** Persist the idempotency key before the network request is sent. */
  async prepareRequest(requestId: string, createdAt = new Date().toISOString()): Promise<string> {
    if (!requestId) throw new Error("Thiếu mã yêu cầu resync.");
    const database = await this.open();
    const transaction = database.transaction(SYNC_METADATA_STORE, "readwrite");
    const done = transactionDone(transaction);
    const store = transaction.objectStore(SYNC_METADATA_STORE);
    const existing = await requestResult(store.get("pendingResyncRequest") as IDBRequest<SyncMetadataRecord | undefined>);
    const chosen = typeof existing?.value === "string" ? existing.value : requestId;
    if (!existing) store.put({ key: "pendingResyncRequest", value: requestId, createdAt });
    await done;
    return chosen;
  }

  async getPendingRequestId(): Promise<string | null> {
    const database = await this.open();
    const transaction = database.transaction(SYNC_METADATA_STORE, "readonly");
    const done = transactionDone(transaction);
    const record = await requestResult(transaction.objectStore(SYNC_METADATA_STORE).get("pendingResyncRequest") as IDBRequest<SyncMetadataRecord | undefined>);
    await done;
    return typeof record?.value === "string" ? record.value : null;
  }

  /** Persist the server session before accepting any page. Safe to replay after a lost response. */
  async beginSnapshot(requestId: string, start: ResyncStart): Promise<void> {
    validateResyncStart(start);
    const database = await this.open();
    const transaction = database.transaction([RESYNC_SESSIONS_STORE, SYNC_METADATA_STORE], "readwrite");
    const done = transactionDone(transaction);
    try {
      const sessions = transaction.objectStore(RESYNC_SESSIONS_STORE);
      const existing = await requestResult(sessions.get(start.snapshotId) as IDBRequest<ResyncSessionRecord | undefined>);
      if (existing) {
        if (
          existing.requestId !== requestId
          || existing.snapshotSequence !== start.snapshotSequence
          || existing.itemCount !== start.itemCount
          || existing.resumePullCursor !== start.resumePullCursor
        ) throw new Error("Phiên snapshot hiện có không khớp phản hồi Hub.");
      } else {
        sessions.add({
          snapshotId: start.snapshotId,
          requestId,
          snapshotSequence: start.snapshotSequence,
          itemCount: start.itemCount,
          pageCursor: start.pageCursor,
          resumePullCursor: start.resumePullCursor,
          receivedCount: 0,
          downloadComplete: false,
          status: "downloading",
        } satisfies ResyncSessionRecord);
      }
      const metadata = transaction.objectStore(SYNC_METADATA_STORE);
      const pending = await requestResult(metadata.get("pendingResyncRequest") as IDBRequest<SyncMetadataRecord | undefined>);
      if (pending?.value === requestId) metadata.delete("pendingResyncRequest");
      await done;
    } catch (cause) {
      try { transaction.abort(); } catch { /* transaction may already be inactive */ }
      await done.catch(() => undefined);
      throw cause;
    }
  }

  /**
   * Atomically stages every item in a page, records its receipt and advances
   * the expected page cursor. Retrying a committed page is a no-op.
   */
  async stagePage(workspaceId: string, requestCursor: string, page: ResyncPage): Promise<void> {
    if (
      page.schemaVersion !== 1 || !page.snapshotId || !requestCursor
      || !page.nextCursor || !page.resumePullCursor
      || !Number.isSafeInteger(page.snapshotSequence) || page.snapshotSequence < 0
      || !Number.isSafeInteger(page.itemCount) || page.itemCount < 0
      || !Number.isSafeInteger(page.limit) || page.limit < 1 || page.limit > 200
      || page.items.length > page.limit
    ) throw new Error("Trang snapshot không hợp lệ.");

    const notes = page.items.map(item => validateRemoteNoteSnapshot(item, workspaceId));
    const ids = new Set(notes.map(note => note.id));
    if (ids.size !== notes.length) throw new Error("Trang snapshot chứa ID ghi chú trùng lặp.");
    const fingerprint = JSON.stringify({
      items: notes, nextCursor: page.nextCursor, hasMore: page.hasMore,
      snapshotSequence: page.snapshotSequence, itemCount: page.itemCount,
      resumePullCursor: page.resumePullCursor,
    });

    const database = await this.open();
    const transaction = database.transaction(
      [RESYNC_SESSIONS_STORE, RESYNC_STAGING_STORE, RESYNC_RECEIPTS_STORE],
      "readwrite",
    );
    const done = transactionDone(transaction);
    try {
      const sessions = transaction.objectStore(RESYNC_SESSIONS_STORE);
      const session = await requestResult(sessions.get(page.snapshotId) as IDBRequest<ResyncSessionRecord | undefined>);
      if (!session || session.status === "abandoned" || session.status === "active") {
        throw new Error("Phiên snapshot không còn nhận trang dữ liệu.");
      }
      if (
        session.snapshotSequence !== page.snapshotSequence
        || session.itemCount !== page.itemCount
        || session.resumePullCursor !== page.resumePullCursor
      ) throw new Error("Metadata trang snapshot không khớp phiên.");

      const receipts = transaction.objectStore(RESYNC_RECEIPTS_STORE);
      const receipt = await requestResult(
        receipts.get([page.snapshotId, requestCursor]) as IDBRequest<PageReceiptRecord | undefined>,
      );
      if (receipt) {
        if (receipt.fingerprint !== fingerprint || receipt.nextCursor !== page.nextCursor) {
          throw new Error("Nội dung retry của trang snapshot không khớp lần nhận trước.");
        }
        await done;
        return;
      }
      if (session.pageCursor !== requestCursor || session.downloadComplete) {
        throw new Error("Cursor trang snapshot không đúng thứ tự.");
      }

      const staging = transaction.objectStore(RESYNC_STAGING_STORE);
      for (const note of notes) {
        const key = await requestResult(
          staging.get([page.snapshotId, note.id]) as IDBRequest<StagedNoteRecord | undefined>,
        );
        if (key) throw new Error("Snapshot chứa ghi chú trùng giữa các trang.");
        staging.add({ snapshotId: page.snapshotId, noteId: note.id, note } satisfies StagedNoteRecord);
      }
      const receivedCount = session.receivedCount + notes.length;
      if (receivedCount > session.itemCount || (!page.hasMore && receivedCount !== session.itemCount)) {
        throw new Error("Số lượng ghi chú nhận được không khớp snapshot.");
      }
      receipts.add({
        snapshotId: page.snapshotId,
        requestCursor,
        nextCursor: page.nextCursor,
        fingerprint,
      } satisfies PageReceiptRecord);
      sessions.put({
        ...session,
        pageCursor: page.nextCursor,
        receivedCount,
        downloadComplete: !page.hasMore,
        status: page.hasMore ? "downloading" : "complete",
      } satisfies ResyncSessionRecord);
      await done;
    } catch (cause) {
      try { transaction.abort(); } catch { /* transaction may already be inactive */ }
      await done.catch(() => undefined);
      throw cause;
    }
  }

  /** Atomically activates the completed remote baseline and its Pull watermark. */
  async activateSnapshot(snapshotId: string, workspaceId: string): Promise<void> {
    const database = await this.open();
    const transaction = database.transaction(
      [RESYNC_SESSIONS_STORE, RESYNC_STAGING_STORE, SYNC_METADATA_STORE],
      "readwrite",
    );
    const done = transactionDone(transaction);
    try {
      const sessions = transaction.objectStore(RESYNC_SESSIONS_STORE);
      const session = await requestResult(sessions.get(snapshotId) as IDBRequest<ResyncSessionRecord | undefined>);
      if (!session || session.status !== "complete" || !session.downloadComplete) {
        throw new Error("Chưa thể kích hoạt snapshot chưa tải đầy đủ.");
      }
      const staging = transaction.objectStore(RESYNC_STAGING_STORE);
      const allStaged = await requestResult(staging.getAll() as IDBRequest<StagedNoteRecord[]>);
      const staged = allStaged.filter(record => record.snapshotId === snapshotId);
      if (staged.length !== session.itemCount || session.receivedCount !== session.itemCount) {
        throw new Error("Số lượng ghi chú staging chưa đầy đủ.");
      }
      const seen = new Set<string>();
      for (const record of staged) {
        const note = validateRemoteNoteSnapshot(record.note, workspaceId);
        if (note.id !== record.noteId || seen.has(note.id)) {
          throw new Error("Snapshot staging có ID không nhất quán hoặc bị trùng.");
        }
        seen.add(note.id);
      }
      transaction.objectStore(SYNC_METADATA_STORE).put({
        key: "activeRemoteSnapshot",
        value: {
          snapshotId,
          snapshotSequence: session.snapshotSequence,
          pullCursor: session.resumePullCursor,
          activatedAt: new Date().toISOString(),
        },
      });
      sessions.put({ ...session, status: "active" } satisfies ResyncSessionRecord);
      await done;
    } catch (cause) {
      try { transaction.abort(); } catch { /* transaction may already be inactive */ }
      await done.catch(() => undefined);
      throw cause;
    }
  }

  async getResumeState(snapshotId: string): Promise<{
    snapshotId: string;
    pageCursor: string;
    receivedCount: number;
    itemCount: number;
    status: "downloading" | "complete" | "active" | "abandoned";
  } | null> {
    const database = await this.open();
    const transaction = database.transaction(RESYNC_SESSIONS_STORE, "readonly");
    const done = transactionDone(transaction);
    const session = await requestResult(
      transaction.objectStore(RESYNC_SESSIONS_STORE).get(snapshotId) as IDBRequest<ResyncSessionRecord | undefined>,
    );
    await done;
    if (!session) return null;
    return {
      snapshotId: session.snapshotId,
      pageCursor: session.pageCursor,
      receivedCount: session.receivedCount,
      itemCount: session.itemCount,
      status: session.status,
    };
  }

  async getActiveSnapshot(): Promise<{ snapshotId: string; snapshotSequence: number; pullCursor: string } | null> {
    const database = await this.open();
    const transaction = database.transaction(SYNC_METADATA_STORE, "readonly");
    const done = transactionDone(transaction);
    const record = await requestResult(
      transaction.objectStore(SYNC_METADATA_STORE).get("activeRemoteSnapshot") as IDBRequest<SyncMetadataRecord | undefined>,
    );
    await done;
    if (!record?.value || typeof record.value !== "object") return null;
    const value = record.value as Record<string, unknown>;
    if (
      typeof value.snapshotId !== "string"
      || !Number.isSafeInteger(value.snapshotSequence)
      || typeof value.pullCursor !== "string"
    ) return null;
    return {
      snapshotId: value.snapshotId,
      snapshotSequence: Number(value.snapshotSequence),
      pullCursor: value.pullCursor,
    };
  }

  async abandonSnapshot(snapshotId: string): Promise<void> {
    const database = await this.open();
    const transaction = database.transaction(RESYNC_SESSIONS_STORE, "readwrite");
    const done = transactionDone(transaction);
    const store = transaction.objectStore(RESYNC_SESSIONS_STORE);
    const session = await requestResult(store.get(snapshotId) as IDBRequest<ResyncSessionRecord | undefined>);
    if (session && session.status !== "active") store.put({ ...session, status: "abandoned" } satisfies ResyncSessionRecord);
    await done;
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
        const database = request.result;
        if (!database.objectStoreNames.contains(NOTES_STORE)) database.createObjectStore(NOTES_STORE, { keyPath: "id" });
        if (!database.objectStoreNames.contains(SYNC_METADATA_STORE)) database.createObjectStore(SYNC_METADATA_STORE, { keyPath: "key" });
        if (!database.objectStoreNames.contains(RESYNC_SESSIONS_STORE)) database.createObjectStore(RESYNC_SESSIONS_STORE, { keyPath: "snapshotId" });
        if (!database.objectStoreNames.contains(RESYNC_STAGING_STORE)) database.createObjectStore(RESYNC_STAGING_STORE, { keyPath: ["snapshotId", "noteId"] });
        if (!database.objectStoreNames.contains(RESYNC_RECEIPTS_STORE)) database.createObjectStore(RESYNC_RECEIPTS_STORE, { keyPath: ["snapshotId", "requestCursor"] });
        if (!database.objectStoreNames.contains("remoteProjectionOverrides")) database.createObjectStore("remoteProjectionOverrides", { keyPath: ["snapshotId", "noteId"] });
        if (!database.objectStoreNames.contains("inboxPageReceipts")) database.createObjectStore("inboxPageReceipts", { keyPath: ["snapshotId", "requestCursor"] });
        if (!database.objectStoreNames.contains("noteSyncMetadata")) database.createObjectStore("noteSyncMetadata", { keyPath: "noteId" });
        if (!database.objectStoreNames.contains("syncOutbox")) database.createObjectStore("syncOutbox", { keyPath: "operationId" });
        const outboxStore = request.transaction!.objectStore("syncOutbox");
        if (!outboxStore.indexNames.contains("byNoteSequence")) outboxStore.createIndex("byNoteSequence", ["entityId", "localSequence"], { unique: true });
        if (!database.objectStoreNames.contains("syncOutboxSupersessions")) database.createObjectStore("syncOutboxSupersessions", { keyPath: "operationId" });
        if (!database.objectStoreNames.contains("syncConflicts")) {
          const conflicts = database.createObjectStore("syncConflicts", { keyPath: "conflictId" });
          conflicts.createIndex("byWorkspaceNote", ["workspaceId", "noteId"], { unique: false });
          conflicts.createIndex("byWorkspace", "workspaceId", { unique: false });
        }
        if (!request.result.objectStoreNames.contains("syncPushReceipts")) {
          request.result.createObjectStore("syncPushReceipts", { keyPath: "operationId" });
        }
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
        reject(request.error ?? new Error("Không thể mở kho resync cục bộ."));
      };
      request.onblocked = () => {
        this.databasePromise = undefined;
        reject(new Error("Kho ghi chú đang được kết nối ở phiên bản cũ."));
      };
    });
    return this.databasePromise;
  }
}

export const sharedNotesResyncRepository = new SharedNotesResyncRepository();
