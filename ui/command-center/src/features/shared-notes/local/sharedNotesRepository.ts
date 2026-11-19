import {
  createSharedNote,
  setSharedNoteDeleted,
  updateSharedNote,
  type SharedNote,
  type SharedNoteId,
  type SharedNoteImage,
} from "../domain/note";

const DATABASE_NAME = "mysticos-shared-notes";
const DATABASE_VERSION = 4;
const NOTES_STORE = "notes";
const SYNC_METADATA_STORE = "syncMetadata";
const RESYNC_SESSIONS_STORE = "resyncSessions";
const RESYNC_STAGING_STORE = "resyncStaging";
const RESYNC_RECEIPTS_STORE = "resyncPageReceipts";
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_IMAGES_PER_NOTE = 8;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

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
  return Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)), byte =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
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
    const transaction = database.transaction(NOTES_STORE, "readwrite");
    const done = transactionDone(transaction);

    try {
      const store = transaction.objectStore(NOTES_STORE);
      const value = await requestResult(store.get(id));
      if (value === undefined) throw new Error("Không tìm thấy ghi chú cần cập nhật.");

      const updated = change(normalizeNote(value));
      store.put(updated);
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
