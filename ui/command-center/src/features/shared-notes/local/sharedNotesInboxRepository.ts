import type { RemoteNoteSnapshot } from "./sharedNotesResyncRepository";

const DATABASE_NAME = "mysticos-shared-notes";
const DATABASE_VERSION = 9;
const SYNC_METADATA_STORE = "syncMetadata";
const RESYNC_STAGING_STORE = "resyncStaging";
const REMOTE_OVERRIDES_STORE = "remoteProjectionOverrides";
const INBOX_RECEIPTS_STORE = "inboxPageReceipts";

export interface RemotePullChange {
  readonly cursor: string;
  readonly changeId: string;
  readonly operationId: string;
  readonly workspaceId: string;
  readonly entityType: "note";
  readonly entityId: string;
  readonly operation: "CREATE" | "UPDATE" | "DELETE" | "RESTORE";
  readonly serverVersion: number;
  readonly changedAt: string;
  readonly snapshot: RemoteNoteSnapshot;
}

export interface RemotePullPage {
  readonly schemaVersion: 1;
  readonly changes: readonly RemotePullChange[];
  readonly nextCursor: string;
  readonly hasMore: boolean;
  readonly limit: number;
}

interface SyncMetadataRecord {
  key: string;
  value: unknown;
}
interface ActiveSnapshot {
  snapshotId: string;
  snapshotSequence: number;
  pullCursor: string;
}
interface StagedNoteRecord {
  snapshotId: string;
  noteId: string;
  note: RemoteNoteSnapshot;
}
interface RemoteOverrideRecord {
  snapshotId: string;
  noteId: string;
  note: RemoteNoteSnapshot;
}
interface InboxReceiptRecord {
  snapshotId: string;
  requestCursor: string;
  nextCursor: string;
  fingerprint: string;
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Không thể đọc Inbox Ghi Chú Chung."));
  });
}
function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error("Giao dịch Inbox đã bị hủy."));
    transaction.onerror = () => reject(transaction.error ?? new Error("Giao dịch Inbox thất bại."));
  });
}

export function validateRemotePullPage(value: unknown, workspaceId: string): RemotePullPage {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Trang Pull không hợp lệ.");
  }
  const page = value as Record<string, unknown>;
  if (
    page.schemaVersion !== 1 || !Array.isArray(page.changes)
    || typeof page.nextCursor !== "string" || page.nextCursor.length < 20 || page.nextCursor.length > 128
    || typeof page.hasMore !== "boolean"
    || !Number.isSafeInteger(page.limit) || Number(page.limit) < 1 || Number(page.limit) > 200
    || page.changes.length > Number(page.limit)
  ) throw new Error("Metadata trang Pull không hợp lệ.");

  const changes: RemotePullChange[] = [];
  const seenChanges = new Set<string>();
  const seenCursors = new Set<string>();
  for (const raw of page.changes) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      throw new Error("Pull chứa change không hợp lệ.");
    }
    const change = raw as Record<string, unknown>;
    if (
      typeof change.cursor !== "string" || change.cursor.length < 20 || change.cursor.length > 128
      || typeof change.changeId !== "string" || !change.changeId
      || typeof change.operationId !== "string" || !change.operationId
      || change.workspaceId !== workspaceId
      || change.entityType !== "note"
      || typeof change.entityId !== "string" || !change.entityId
      || !["CREATE", "UPDATE", "DELETE", "RESTORE"].includes(String(change.operation))
      || !Number.isSafeInteger(change.serverVersion) || Number(change.serverVersion) < 1
      || typeof change.changedAt !== "string"
    ) throw new Error("Pull chứa change sai cấu trúc hoặc sai workspace.");
    const snapshot = validateSnapshot(change.snapshot, workspaceId);
    if (snapshot.id !== change.entityId || snapshot.version !== change.serverVersion) {
      throw new Error("Pull change và snapshot không nhất quán.");
    }
    if (seenChanges.has(String(change.changeId)) || seenCursors.has(String(change.cursor))) {
      throw new Error("Trang Pull chứa change ID hoặc cursor trùng lặp.");
    }
    if (
      (change.operation === "CREATE" || change.operation === "RESTORE") && snapshot.deletedAt !== null
      || change.operation === "DELETE" && snapshot.deletedAt === null
    ) throw new Error("Operation và trạng thái tombstone trong Pull không nhất quán.");
    seenChanges.add(String(change.changeId));
    seenCursors.add(String(change.cursor));
    changes.push({
      cursor: change.cursor,
      changeId: change.changeId,
      operationId: change.operationId,
      workspaceId,
      entityType: "note",
      entityId: change.entityId,
      operation: change.operation as RemotePullChange["operation"],
      serverVersion: Number(change.serverVersion),
      changedAt: change.changedAt,
      snapshot,
    });
  }
  return {
    schemaVersion: 1,
    changes,
    nextCursor: page.nextCursor,
    hasMore: page.hasMore,
    limit: Number(page.limit),
  };
}

function validateSnapshot(value: unknown, workspaceId: string): RemoteNoteSnapshot {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Pull snapshot không hợp lệ.");
  }
  const note = value as Record<string, unknown>;
  if (
    typeof note.id !== "string" || !note.id || note.workspaceId !== workspaceId
    || typeof note.title !== "string" || typeof note.content !== "string"
    || !Number.isSafeInteger(note.version) || Number(note.version) < 1
    || typeof note.createdAt !== "string" || typeof note.updatedAt !== "string"
    || !(note.deletedAt === null || typeof note.deletedAt === "string")
    || typeof note.lastModifiedByDeviceId !== "string" || !note.lastModifiedByDeviceId
  ) throw new Error("Pull snapshot sai cấu trúc hoặc sai workspace.");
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

function fingerprint(page: RemotePullPage): string {
  return JSON.stringify({
    schemaVersion: page.schemaVersion,
    changes: page.changes,
    nextCursor: page.nextCursor,
    hasMore: page.hasMore,
    limit: page.limit,
  });
}

function readActiveSnapshot(value: unknown): ActiveSnapshot | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  if (
    typeof record.snapshotId !== "string"
    || !Number.isSafeInteger(record.snapshotSequence)
    || typeof record.pullCursor !== "string"
  ) return null;
  return {
    snapshotId: record.snapshotId,
    snapshotSequence: Number(record.snapshotSequence),
    pullCursor: record.pullCursor,
  };
}

/**
 * Applies authenticated Pull responses to a remote-only projection. This
 * repository never opens or writes the editable local notes store.
 */
export class SharedNotesInboxRepository {
  private readonly factory: IDBFactory | undefined;
  private readonly databaseName: string;
  private databasePromise: Promise<IDBDatabase> | undefined;

  constructor(options: { indexedDBFactory?: IDBFactory; databaseName?: string } = {}) {
    this.factory = options.indexedDBFactory ?? globalThis.indexedDB;
    this.databaseName = options.databaseName ?? DATABASE_NAME;
  }

  async applyPullPage(
    workspaceId: string,
    requestCursor: string,
    value: unknown,
  ): Promise<{ appliedChanges: number; replayed: boolean; nextCursor: string }> {
    if (!workspaceId || !requestCursor) throw new Error("Thiếu workspace hoặc Pull request cursor.");
    const page = validateRemotePullPage(value, workspaceId);
    const pageFingerprint = fingerprint(page);
    const database = await this.open();
    const transaction = database.transaction(
      [SYNC_METADATA_STORE, RESYNC_STAGING_STORE, REMOTE_OVERRIDES_STORE, INBOX_RECEIPTS_STORE],
      "readwrite",
    );
    const done = transactionDone(transaction);

    try {
      const metadata = transaction.objectStore(SYNC_METADATA_STORE);
      const activeRecord = await requestResult(
        metadata.get("activeRemoteSnapshot") as IDBRequest<SyncMetadataRecord | undefined>,
      );
      const active = readActiveSnapshot(activeRecord?.value);
      if (!active) throw new Error("Chưa có remote snapshot đang hoạt động.");
      const receipts = transaction.objectStore(INBOX_RECEIPTS_STORE);
      const receipt = await requestResult(
        receipts.get([active.snapshotId, requestCursor]) as IDBRequest<InboxReceiptRecord | undefined>,
      );
      if (receipt) {
        if (receipt.fingerprint !== pageFingerprint || receipt.nextCursor !== page.nextCursor) {
          throw new Error("Nội dung retry của trang Inbox không khớp lần nhận trước.");
        }
        await done;
        return { appliedChanges: 0, replayed: true, nextCursor: receipt.nextCursor };
      }
      if (active.pullCursor !== requestCursor) {
        throw new Error("Pull cursor không khớp vị trí Inbox đã commit.");
      }
      if (page.changes.length === 0 && (page.hasMore || page.nextCursor !== requestCursor)) {
        throw new Error("Trang Pull rỗng không được tự ý tiến cursor.");
      }
      if (page.changes.length > 0 && page.nextCursor === requestCursor) {
        throw new Error("Trang Pull có change nhưng không tiến page cursor.");
      }

      const staging = transaction.objectStore(RESYNC_STAGING_STORE);
      const overrides = transaction.objectStore(REMOTE_OVERRIDES_STORE);
      const latestByNote = new Map<string, RemoteNoteSnapshot>();
      for (const change of page.changes) {
        const previousInPage = latestByNote.get(change.entityId);
        const override = await requestResult(
          overrides.get([active.snapshotId, change.entityId]) as IDBRequest<RemoteOverrideRecord | undefined>,
        );
        const staged = override ? undefined : await requestResult(
          staging.get([active.snapshotId, change.entityId]) as IDBRequest<StagedNoteRecord | undefined>,
        );
        const current = previousInPage ?? override?.note ?? staged?.note;
        if (current) {
          if (change.snapshot.version < current.version) {
            throw new Error("Pull cố làm lùi phiên bản remote projection.");
          }
          if (change.snapshot.version === current.version &&
              JSON.stringify(change.snapshot) !== JSON.stringify(current)) {
            throw new Error("Cùng server version nhưng snapshot có nội dung khác nhau.");
          }
        }
        latestByNote.set(change.entityId, change.snapshot);
      }

      for (const [noteId, note] of latestByNote) {
        const override = await requestResult(
          overrides.get([active.snapshotId, noteId]) as IDBRequest<RemoteOverrideRecord | undefined>,
        );
        const staged = override ? undefined : await requestResult(
          staging.get([active.snapshotId, noteId]) as IDBRequest<StagedNoteRecord | undefined>,
        );
        const current = override?.note ?? staged?.note;
        if (!current || note.version > current.version) {
          await requestResult(overrides.put({
            snapshotId: active.snapshotId,
            noteId,
            note,
          } satisfies RemoteOverrideRecord));
        }
      }

      await requestResult(receipts.add({
        snapshotId: active.snapshotId,
        requestCursor,
        nextCursor: page.nextCursor,
        fingerprint: pageFingerprint,
      } satisfies InboxReceiptRecord));
      metadata.put({
        key: "activeRemoteSnapshot",
        value: {
          ...active,
          pullCursor: page.nextCursor,
          lastPullAt: new Date().toISOString(),
        },
      });
      await done;
      return { appliedChanges: latestByNote.size, replayed: false, nextCursor: page.nextCursor };
    } catch (cause) {
      try { transaction.abort(); } catch { /* transaction may already be inactive */ }
      await done.catch(() => undefined);
      throw cause;
    }
  }

  async getRemoteNote(snapshotId: string, noteId: string): Promise<RemoteNoteSnapshot | null> {
    const database = await this.open();
    const transaction = database.transaction([RESYNC_STAGING_STORE, REMOTE_OVERRIDES_STORE], "readonly");
    const done = transactionDone(transaction);
    const override = await requestResult(
      transaction.objectStore(REMOTE_OVERRIDES_STORE).get([snapshotId, noteId]) as IDBRequest<RemoteOverrideRecord | undefined>,
    );
    const staged = override ? undefined : await requestResult(
      transaction.objectStore(RESYNC_STAGING_STORE).get([snapshotId, noteId]) as IDBRequest<StagedNoteRecord | undefined>,
    );
    await done;
    return override?.note ?? staged?.note ?? null;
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
        if (!database.objectStoreNames.contains("notes")) database.createObjectStore("notes", { keyPath: "id" });
        if (!database.objectStoreNames.contains(SYNC_METADATA_STORE)) database.createObjectStore(SYNC_METADATA_STORE, { keyPath: "key" });
        if (!database.objectStoreNames.contains("resyncSessions")) database.createObjectStore("resyncSessions", { keyPath: "snapshotId" });
        if (!database.objectStoreNames.contains(RESYNC_STAGING_STORE)) database.createObjectStore(RESYNC_STAGING_STORE, { keyPath: ["snapshotId", "noteId"] });
        if (!database.objectStoreNames.contains("resyncPageReceipts")) database.createObjectStore("resyncPageReceipts", { keyPath: ["snapshotId", "requestCursor"] });
        if (!database.objectStoreNames.contains(REMOTE_OVERRIDES_STORE)) database.createObjectStore(REMOTE_OVERRIDES_STORE, { keyPath: ["snapshotId", "noteId"] });
        if (!database.objectStoreNames.contains(INBOX_RECEIPTS_STORE)) database.createObjectStore(INBOX_RECEIPTS_STORE, { keyPath: ["snapshotId", "requestCursor"] });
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
        reject(request.error ?? new Error("Không thể mở kho Inbox Ghi Chú Chung."));
      };
      request.onblocked = () => {
        this.databasePromise = undefined;
        reject(new Error("Kho ghi chú đang được kết nối ở phiên bản cũ."));
      };
    });
    return this.databasePromise;
  }
}

export const sharedNotesInboxRepository = new SharedNotesInboxRepository();
