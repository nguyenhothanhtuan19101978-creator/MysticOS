import {
  createSharedNote,
  setSharedNoteDeleted,
  updateSharedNote,
  type SharedNote,
  type SharedNoteId,
  type SharedNoteImage,
} from "../domain/note";

const DATABASE_NAME = "mysticos-shared-notes";
const DATABASE_VERSION = 9;
const NOTES_STORE = "notes";
const SYNC_METADATA_STORE = "syncMetadata";
const RESYNC_SESSIONS_STORE = "resyncSessions";
const RESYNC_STAGING_STORE = "resyncStaging";
const RESYNC_RECEIPTS_STORE = "resyncPageReceipts";
const NOTE_SYNC_METADATA_STORE = "noteSyncMetadata";
const OUTBOX_STORE = "syncOutbox";
const OUTBOX_SUPERSESSIONS_STORE = "syncOutboxSupersessions";
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_IMAGES_PER_NOTE = 8;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const UUID_V4_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Không thể đọc Ghi Chú Chung."));
  });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error("Giao dịch lưu ghi chú đã bị hủy."));
    transaction.onerror = () => reject(transaction.error ?? new Error("Giao dịch lưu ghi chú thất bại."));
  });
}

function createId(): string {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  if (!globalThis.crypto?.getRandomValues) {
    throw new Error("Trình duyệt không hỗ trợ tạo mã ghi chú an toàn.");
  }
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export type LocalOutboxOperation = "CREATE" | "UPDATE" | "DELETE" | "RESTORE";

export interface LocalNoteSyncMetadata {
  readonly noteId: string;
  readonly workspaceId: string;
  readonly remoteNoteId: string;
  readonly serverVersion: number | null;
  readonly acknowledgedBaseline: {
    readonly title: string;
    readonly content: string;
    readonly deletedAt: string | null;
  } | null;
  readonly unresolvedConflictId: string | null;
  readonly nextBaseVersion: number;
  readonly nextLocalSequence: number;
}

export interface LocalOutboxRecord {
  readonly operationId: string;
  readonly schemaVersion: 1;
  readonly workspaceId: string;
  readonly entityType: "note";
  readonly entityId: string;
  readonly operation: LocalOutboxOperation;
  readonly baseVersion: number | null;
  readonly createdAt: string;
  readonly localSequence: number;
  readonly payload:
    | { readonly kind: "CREATE"; readonly note: { readonly id: string; readonly title: string; readonly content: string } }
    | { readonly kind: "UPDATE"; readonly changes: { readonly title?: string; readonly content?: string } }
    | { readonly kind: "DELETE"; readonly deletedAt: string }
    | { readonly kind: "RESTORE" };
  readonly state: "pending";
}

function normalizeNote(value: unknown): SharedNote {
  if (!value || typeof value !== "object") throw new Error("Dữ liệu ghi chú không hợp lệ.");
  const note = value as Record<string, unknown>;
  const id = note.id;
  const title = note.title;
  const content = note.content;
  const createdAt = note.createdAt;
  const updatedAt = note.updatedAt;
  const deletedAt = note.deletedAt;
  if (
    typeof id !== "string" ||
    typeof title !== "string" ||
    typeof content !== "string" ||
    typeof createdAt !== "string" ||
    typeof updatedAt !== "string" ||
    !(deletedAt === null || typeof deletedAt === "string")
  ) throw new Error("Dữ liệu Ghi Chú Chung trong máy không hợp lệ.");
  const images: SharedNoteImage[] = Array.isArray(note.images)
    ? note.images as SharedNoteImage[]
    : [];
  return {
    id: id as string,
    title: title as string,
    content: content as string,
    images,
    createdAt: createdAt as string,
    updatedAt: updatedAt as string,
    deletedAt: deletedAt as string | null,
  };
}

export class SharedNotesRepository {
  private readonly factory: IDBFactory | undefined;
  private readonly databaseName: string;
  private databasePromise: Promise<IDBDatabase> | undefined;

  constructor(options: { indexedDBFactory?: IDBFactory; databaseName?: string } = {}) {
    this.factory = options.indexedDBFactory ?? globalThis.indexedDB;
    this.databaseName = options.databaseName ?? DATABASE_NAME;
  }

  async list(): Promise<SharedNote[]> {
    const database = await this.open();
    const transaction = database.transaction(NOTES_STORE, "readonly");
    const done = transactionDone(transaction);
    const values = await requestResult(transaction.objectStore(NOTES_STORE).getAll());
    await done;
    if (!Array.isArray(values)) throw new Error("Dữ liệu Ghi Chú Chung trong máy không hợp lệ.");
    return values.map(normalizeNote).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async create(): Promise<SharedNote> {
    const note = createSharedNote(createId());
    await this.write(note);
    return note;
  }

  async update(id: SharedNoteId, changes: Pick<SharedNote, "title" | "content">): Promise<SharedNote> {
    return this.mutate(id, current =>
      updateSharedNote(current, { ...changes, images: current.images }),
    );
  }

  /** Explicitly links a local note to a workspace and queues its first CREATE atomically. */
  async associateWithWorkspace(noteId: SharedNoteId, workspaceId: string): Promise<LocalNoteSyncMetadata> {
    if (!UUID_V4_PATTERN.test(workspaceId)) throw new Error("Workspace ID phải là UUIDv4 hợp lệ.");
    const database = await this.open();
    const transaction = database.transaction([NOTES_STORE, NOTE_SYNC_METADATA_STORE, OUTBOX_STORE], "readwrite");
    const done = transactionDone(transaction);
    try {
      const notes = transaction.objectStore(NOTES_STORE);
      const noteValue = await requestResult(notes.get(noteId));
      if (noteValue === undefined) throw new Error("Không tìm thấy ghi chú cần liên kết.");
      const note = normalizeNote(noteValue);
      if (!UUID_V4_PATTERN.test(note.id)) throw new Error("Ghi chú cần có ID UUIDv4 hợp lệ trước khi liên kết.");
      if (note.deletedAt !== null) throw new Error("Hãy khôi phục ghi chú trước khi liên kết với workspace.");
      const metadataStore = transaction.objectStore(NOTE_SYNC_METADATA_STORE);
      const existing = await requestResult(metadataStore.get(noteId) as IDBRequest<LocalNoteSyncMetadata | undefined>);
      if (existing) throw new Error("Ghi chú này đã được liên kết với một workspace.");
      const now = new Date().toISOString();
      const metadata: LocalNoteSyncMetadata = {
        noteId,
        workspaceId,
        remoteNoteId: note.id,
        serverVersion: null,
        acknowledgedBaseline: null,
        unresolvedConflictId: null,
        nextBaseVersion: 1,
        nextLocalSequence: 2,
      };
      const operation: LocalOutboxRecord = {
        operationId: createId(),
        schemaVersion: 1,
        workspaceId,
        entityType: "note",
        entityId: note.id,
        operation: "CREATE",
        baseVersion: null,
        createdAt: now,
        localSequence: 1,
        payload: { kind: "CREATE", note: { id: note.id, title: note.title, content: note.content } },
        state: "pending",
      };
      metadataStore.add(metadata);
      transaction.objectStore(OUTBOX_STORE).add(operation);
      await done;
      return metadata;
    } catch (cause) {
      try { transaction.abort(); } catch { /* transaction may already be inactive */ }
      await done.catch(() => undefined);
      throw cause;
    }
  }

  async getNoteSyncMetadata(noteId: SharedNoteId): Promise<LocalNoteSyncMetadata | null> {
    const database = await this.open();
    const transaction = database.transaction(NOTE_SYNC_METADATA_STORE, "readonly");
    const done = transactionDone(transaction);
    const value = await requestResult(transaction.objectStore(NOTE_SYNC_METADATA_STORE).get(noteId) as IDBRequest<LocalNoteSyncMetadata | undefined>);
    await done;
    return value ?? null;
  }

  async listOutbox(noteId?: SharedNoteId): Promise<LocalOutboxRecord[]> {
    const database = await this.open();
    const transaction = database.transaction(OUTBOX_STORE, "readonly");
    const done = transactionDone(transaction);
    const values = await requestResult(transaction.objectStore(OUTBOX_STORE).getAll() as IDBRequest<LocalOutboxRecord[]>);
    await done;
    return values.filter(item => !noteId || item.entityId === noteId)
      .sort((a, b) => a.entityId.localeCompare(b.entityId) || a.localSequence - b.localSequence);
  }


  /** Returns only operations eligible for a future sender; immutable superseded drafts remain auditable. */
  async listSendableOutbox(noteId?: SharedNoteId): Promise<LocalOutboxRecord[]> {
    const database = await this.open();
    const transaction = database.transaction(
      [OUTBOX_STORE, OUTBOX_SUPERSESSIONS_STORE, NOTE_SYNC_METADATA_STORE],
      "readonly",
    );
    const done = transactionDone(transaction);
    const [operations, supersessions, metadata] = await Promise.all([
      requestResult(transaction.objectStore(OUTBOX_STORE).getAll() as IDBRequest<LocalOutboxRecord[]>),
      requestResult(transaction.objectStore(OUTBOX_SUPERSESSIONS_STORE).getAll() as IDBRequest<Array<{ operationId: string }>>),
      requestResult(transaction.objectStore(NOTE_SYNC_METADATA_STORE).getAll() as IDBRequest<LocalNoteSyncMetadata[]>),
    ]);
    await done;
    const supersededIds = new Set(supersessions.map(item => item.operationId));
    const blockedNotes = new Set(metadata.filter(item => item.unresolvedConflictId).map(item => item.remoteNoteId));
    return operations.filter(item =>
      (!noteId || item.entityId === noteId) &&
      !supersededIds.has(item.operationId) &&
      !blockedNotes.has(item.entityId),
    ).sort((a, b) => a.entityId.localeCompare(b.entityId) || a.localSequence - b.localSequence);
  }

  async addImages(id: SharedNoteId, files: File[]): Promise<SharedNote> {
    const added: SharedNoteImage[] = files.map(file => {
      if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
        throw new Error("Chỉ hỗ trợ ảnh JPG, PNG, WEBP hoặc GIF.");
      }
      if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
        throw new Error("Mỗi ảnh phải có dung lượng từ 1 byte đến 8 MB.");
      }
      return {
        id: createId(),
        name: file.name.slice(0, 180) || "image",
        type: file.type as SharedNoteImage["type"],
        size: file.size,
        blob: file,
        createdAt: new Date().toISOString(),
      };
    });

    return this.mutate(id, current => {
      if (current.images.length + added.length > MAX_IMAGES_PER_NOTE) {
        throw new Error(`Mỗi ghi chú chỉ được đính kèm tối đa ${MAX_IMAGES_PER_NOTE} ảnh.`);
      }
      return updateSharedNote(current, {
        title: current.title,
        content: current.content,
        images: [...current.images, ...added],
      });
    });
  }

  async removeImage(id: SharedNoteId, imageId: string): Promise<SharedNote> {
    return this.mutate(id, current =>
      updateSharedNote(current, {
        title: current.title,
        content: current.content,
        images: current.images.filter(image => image.id !== imageId),
      }),
    );
  }

  async setDeleted(id: SharedNoteId, deleted: boolean): Promise<SharedNote> {
    return this.mutate(id, current => setSharedNoteDeleted(current, deleted));
  }

  close(): void {
    void this.databasePromise?.then(database => database.close());
    this.databasePromise = undefined;
  }

  private async mutate(
    id: SharedNoteId,
    change: (current: SharedNote) => SharedNote,
  ): Promise<SharedNote> {
    const database = await this.open();
    const transaction = database.transaction([NOTES_STORE, NOTE_SYNC_METADATA_STORE, OUTBOX_STORE], "readwrite");
    const done = transactionDone(transaction);

    try {
      const store = transaction.objectStore(NOTES_STORE);
      const value = await requestResult(store.get(id));
      if (value === undefined) throw new Error("Không tìm thấy ghi chú cần cập nhật.");

      const current = normalizeNote(value);
      const updated = change(current);
      const metadataStore = transaction.objectStore(NOTE_SYNC_METADATA_STORE);
      const metadata = await requestResult(metadataStore.get(id) as IDBRequest<LocalNoteSyncMetadata | undefined>);
      let operation: LocalOutboxOperation | null = null;
      if (current.deletedAt === null && updated.deletedAt !== null) operation = "DELETE";
      else if (current.deletedAt !== null && updated.deletedAt === null) operation = "RESTORE";
      else if (current.title !== updated.title || current.content !== updated.content) operation = "UPDATE";
      if (metadata?.unresolvedConflictId && operation) {
        throw new Error("Ghi chú đang có xung đột chưa giải quyết. Hãy xử lý xung đột trước khi sửa nội dung hoặc trạng thái xóa.");
      }
      store.put(updated);
      if (metadata) {

        if (operation) {
          const now = updated.updatedAt;
          const operationRecord: LocalOutboxRecord = operation === "UPDATE"
            ? {
                operationId: createId(), schemaVersion: 1, workspaceId: metadata.workspaceId,
                entityType: "note", entityId: metadata.remoteNoteId, operation,
                baseVersion: metadata.nextBaseVersion, createdAt: now,
                localSequence: metadata.nextLocalSequence,
                payload: { kind: "UPDATE", changes: {
                  ...(current.title !== updated.title ? { title: updated.title } : {}),
                  ...(current.content !== updated.content ? { content: updated.content } : {}),
                } }, state: "pending",
              }
            : {
                operationId: createId(), schemaVersion: 1, workspaceId: metadata.workspaceId,
                entityType: "note", entityId: metadata.remoteNoteId, operation,
                baseVersion: metadata.nextBaseVersion, createdAt: now,
                localSequence: metadata.nextLocalSequence,
                payload: operation === "DELETE"
                  ? { kind: "DELETE", deletedAt: updated.deletedAt ?? now }
                  : { kind: "RESTORE" },
                state: "pending",
              };
          transaction.objectStore(OUTBOX_STORE).add(operationRecord);
          metadataStore.put({
            ...metadata,
            nextBaseVersion: metadata.nextBaseVersion + 1,
            nextLocalSequence: metadata.nextLocalSequence + 1,
          } satisfies LocalNoteSyncMetadata);
        }
      }
      await done;
      return updated;
    } catch (cause) {
      try {
        transaction.abort();
      } catch {
        // The transaction may already have completed or aborted.
      }
      await done.catch(() => undefined);
      throw cause;
    }
  }

  private async write(note: SharedNote): Promise<void> {
    const database = await this.open();
    const transaction = database.transaction(NOTES_STORE, "readwrite");
    const done = transactionDone(transaction);
    transaction.objectStore(NOTES_STORE).put(note);
    await done;
  }

  private open(): Promise<IDBDatabase> {
    if (!this.factory) {
      return Promise.reject(new Error("IndexedDB không khả dụng. Ghi Chú Chung không thể lưu trên máy này."));
    }
    if (this.databasePromise) return this.databasePromise;
    this.databasePromise = new Promise((resolve, reject) => {
      const request = this.factory!.open(this.databaseName, DATABASE_VERSION);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(NOTES_STORE)) {
          request.result.createObjectStore(NOTES_STORE, { keyPath: "id" });
        }
        if (!request.result.objectStoreNames.contains(SYNC_METADATA_STORE)) {
          request.result.createObjectStore(SYNC_METADATA_STORE, { keyPath: "key" });
        }
        if (!request.result.objectStoreNames.contains(RESYNC_SESSIONS_STORE)) {
          request.result.createObjectStore(RESYNC_SESSIONS_STORE, { keyPath: "snapshotId" });
        }
        if (!request.result.objectStoreNames.contains(RESYNC_STAGING_STORE)) {
          request.result.createObjectStore(RESYNC_STAGING_STORE, { keyPath: ["snapshotId", "noteId"] });
        }
        if (!request.result.objectStoreNames.contains(RESYNC_RECEIPTS_STORE)) {
          request.result.createObjectStore(RESYNC_RECEIPTS_STORE, { keyPath: ["snapshotId", "requestCursor"] });
        }
        if (!request.result.objectStoreNames.contains("remoteProjectionOverrides")) {
          request.result.createObjectStore("remoteProjectionOverrides", { keyPath: ["snapshotId", "noteId"] });
        }
        if (!request.result.objectStoreNames.contains("inboxPageReceipts")) {
          request.result.createObjectStore("inboxPageReceipts", { keyPath: ["snapshotId", "requestCursor"] });
        }
        if (!request.result.objectStoreNames.contains(NOTE_SYNC_METADATA_STORE)) {
          request.result.createObjectStore(NOTE_SYNC_METADATA_STORE, { keyPath: "noteId" });
        }
        if (!request.result.objectStoreNames.contains(OUTBOX_STORE)) {
          request.result.createObjectStore(OUTBOX_STORE, { keyPath: "operationId" });
        }
        const outboxStore = request.transaction!.objectStore(OUTBOX_STORE);
        if (!outboxStore.indexNames.contains("byNoteSequence")) {
          outboxStore.createIndex("byNoteSequence", ["entityId", "localSequence"], { unique: true });
        }
        if (!request.result.objectStoreNames.contains("syncConflicts")) {
          const conflicts = request.result.createObjectStore("syncConflicts", { keyPath: "conflictId" });
          conflicts.createIndex("byWorkspaceNote", ["workspaceId", "noteId"], { unique: false });
          conflicts.createIndex("byWorkspace", "workspaceId", { unique: false });
        }
        if (!request.result.objectStoreNames.contains(OUTBOX_SUPERSESSIONS_STORE)) {
          request.result.createObjectStore(OUTBOX_SUPERSESSIONS_STORE, { keyPath: "operationId" });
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
        reject(request.error ?? new Error("Không thể mở kho ghi chú cục bộ."));
      };
      request.onblocked = () => {
        this.databasePromise = undefined;
        reject(new Error("Kho ghi chú đang bị chặn bởi một kết nối khác."));
      };
    });
    return this.databasePromise;
  }
}

export const sharedNotesRepository = new SharedNotesRepository();
