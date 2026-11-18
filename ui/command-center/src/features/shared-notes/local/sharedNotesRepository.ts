import {
  createSharedNote,
  setSharedNoteDeleted,
  updateSharedNote,
  type SharedNote,
  type SharedNoteId,
} from "../domain/note";

const DATABASE_NAME = "mysticos-shared-notes";
const DATABASE_VERSION = 1;
const NOTES_STORE = "notes";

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

function isSharedNote(value: unknown): value is SharedNote {
  if (!value || typeof value !== "object") return false;
  const note = value as Record<string, unknown>;
  return typeof note.id === "string" &&
    typeof note.title === "string" &&
    typeof note.content === "string" &&
    typeof note.createdAt === "string" &&
    typeof note.updatedAt === "string" &&
    (note.deletedAt === null || typeof note.deletedAt === "string");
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
    if (!Array.isArray(values) || !values.some(value => !isSharedNote(value)) === false) {
      return (values as SharedNote[]).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    }
    throw new Error("Dữ liệu Ghi Chú Chung trong máy không hợp lệ.");
  }

  async create(): Promise<SharedNote> {
    const note = createSharedNote(createId());
    await this.write(note);
    return note;
  }

  async update(id: SharedNoteId, changes: Pick<SharedNote, "title" | "content">): Promise<SharedNote> {
    const current = await this.get(id);
    if (!current) throw new Error("Không tìm thấy ghi chú cần cập nhật.");
    const updated = updateSharedNote(current, changes);
    await this.write(updated);
    return updated;
  }

  async setDeleted(id: SharedNoteId, deleted: boolean): Promise<SharedNote> {
    const current = await this.get(id);
    if (!current) throw new Error("Không tìm thấy ghi chú cần thay đổi.");
    const updated = setSharedNoteDeleted(current, deleted);
    await this.write(updated);
    return updated;
  }

  close(): void {
    void this.databasePromise?.then(database => database.close());
    this.databasePromise = undefined;
  }

  private async get(id: SharedNoteId): Promise<SharedNote | null> {
    const database = await this.open();
    const transaction = database.transaction(NOTES_STORE, "readonly");
    const done = transactionDone(transaction);
    const value = await requestResult(transaction.objectStore(NOTES_STORE).get(id));
    await done;
    if (value === undefined) return null;
    if (!isSharedNote(value)) throw new Error("Dữ liệu ghi chú không hợp lệ.");
    return value;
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
