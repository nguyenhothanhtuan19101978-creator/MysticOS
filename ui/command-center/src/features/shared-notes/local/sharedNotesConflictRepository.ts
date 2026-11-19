import type { SharedNote } from "../domain/note";
import type { LocalNoteSyncMetadata, LocalOutboxRecord } from "./sharedNotesRepository";
import type { RemoteNoteSnapshot } from "./sharedNotesResyncRepository";

const DATABASE_NAME = "mysticos-shared-notes";
const DATABASE_VERSION = 9;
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
  readonly resolution?: {
    readonly choice: "KEEP_LOCAL" | "ACCEPT_REMOTE" | "MANUAL_MERGE";
    readonly resolvedAt: string;
    readonly selectedCandidate: { readonly title: string; readonly content: string; readonly deletedAt: string | null };
    readonly generatedOperationIds: readonly string[];
    readonly supersededOperationIds: readonly string[];
  };
}

export class ConflictStateError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConflictStateError";
  }
}

export type NoteConflictResolutionChoice = "KEEP_LOCAL" | "ACCEPT_REMOTE" | "MANUAL_MERGE";
export interface ResolveNoteConflictInput {
  readonly conflictId: string;
  readonly choice: NoteConflictResolutionChoice;
  readonly manualCandidate?: { readonly title: string; readonly content: string };
}
interface OutboxSupersessionRecord {
  readonly operationId: string;
  readonly workspaceId: string;
  readonly noteId: string;
  readonly conflictId: string;
  readonly resolvedAt: string;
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


  /**
   * Resolves a conflict locally in one IndexedDB transaction. Existing Outbox
   * drafts remain immutable and auditable; a separate supersession ledger
   * prevents a future sender from transmitting drafts replaced by this choice.
   */
  async resolveConflict(input: ResolveNoteConflictInput): Promise<{
    conflict: NoteConflictRecord;
    note: SharedNote;
    generatedOperations: readonly LocalOutboxRecord[];
  }> {
    if (!UUID_V4_PATTERN.test(input.conflictId)) throw new ConflictStateError("Conflict ID không hợp lệ.");
    if (!["KEEP_LOCAL", "ACCEPT_REMOTE", "MANUAL_MERGE"].includes(input.choice)) {
      throw new ConflictStateError("Lựa chọn giải quyết conflict không được hỗ trợ.");
    }
    if (input.choice === "MANUAL_MERGE" && !input.manualCandidate) {
      throw new ConflictStateError("Thiếu nội dung cho bản hợp nhất thủ công.");
    }
    const database = await this.open();
    const transaction = database.transaction(
      ["notes", CONFLICTS_STORE, NOTE_SYNC_METADATA_STORE, "syncOutbox", "syncOutboxSupersessions"],
      "readwrite",
    );
    const done = transactionDone(transaction);
    try {
      const conflicts = transaction.objectStore(CONFLICTS_STORE);
      const conflict = await requestResult(conflicts.get(input.conflictId) as IDBRequest<NoteConflictRecord | undefined>);
      if (!conflict || conflict.state !== "unresolved") throw new ConflictStateError("Conflict không tồn tại hoặc đã được giải quyết.");
      const notes = transaction.objectStore("notes");
      const noteValue = await requestResult(notes.get(conflict.noteId) as IDBRequest<Record<string, unknown> | undefined>);
      if (!noteValue || typeof noteValue.title !== "string" || typeof noteValue.content !== "string" ||
          !(noteValue.deletedAt === null || typeof noteValue.deletedAt === "string") ||
          !Array.isArray(noteValue.images) || typeof noteValue.createdAt !== "string" || typeof noteValue.updatedAt !== "string") {
        throw new ConflictStateError("Ghi chú local không còn hợp lệ; không thể giải quyết an toàn.");
      }
      const metadataStore = transaction.objectStore(NOTE_SYNC_METADATA_STORE);
      const metadata = await requestResult(metadataStore.get(conflict.noteId) as IDBRequest<LocalNoteSyncMetadata | undefined>);
      if (!metadata || metadata.workspaceId !== conflict.workspaceId || metadata.remoteNoteId !== conflict.noteId ||
          metadata.unresolvedConflictId !== conflict.conflictId) {
        throw new ConflictStateError("Association hoặc conflict marker không khớp; không thay đổi dữ liệu.");
      }
      const localMatches = noteValue.title === conflict.localCandidate.title &&
        noteValue.content === conflict.localCandidate.content && noteValue.deletedAt === conflict.localCandidate.deletedAt &&
        metadata.nextLocalSequence - 1 === conflict.localSequence;
      if (!localMatches) throw new ConflictStateError("Ghi chú local đã thay đổi sau khi tạo conflict; cần kiểm tra lại hai candidate.");
      const outboxStore = transaction.objectStore("syncOutbox");
      const allOutbox = await requestResult(outboxStore.getAll() as IDBRequest<LocalOutboxRecord[]>);
      const supersessionStore = transaction.objectStore("syncOutboxSupersessions");
      const allSupersessions = await requestResult(supersessionStore.getAll() as IDBRequest<OutboxSupersessionRecord[]>);
      const alreadySuperseded = new Set(allSupersessions.map(item => item.operationId));
      const activeForNote = allOutbox.filter(item => item.entityId === conflict.noteId &&
        item.workspaceId === conflict.workspaceId && !alreadySuperseded.has(item.operationId));
      const activeIds = activeForNote.map(item => item.operationId).sort();
      const expectedIds = [...conflict.blockingOperationIds].sort();
      if (JSON.stringify(activeIds) !== JSON.stringify(expectedIds)) {
        throw new ConflictStateError("Danh sách Outbox đang chặn đã thay đổi; không tự ý bỏ qua operation.");
      }
      const remote = validateRemote(conflict.remoteCandidate, conflict.workspaceId, conflict.noteId);
      const selected = input.choice === "ACCEPT_REMOTE"
        ? { title: remote.title, content: remote.content, deletedAt: remote.deletedAt }
        : input.choice === "KEEP_LOCAL"
          ? { ...conflict.localCandidate }
          : {
              title: input.manualCandidate!.title,
              content: input.manualCandidate!.content,
              deletedAt: conflict.localCandidate.deletedAt,
            };
      if (Array.from(selected.title).length > 200 || new TextEncoder().encode(selected.content).length > MAX_TEXT_BYTES ||
          new TextEncoder().encode(selected.title).length > MAX_TEXT_BYTES ||
          !(selected.deletedAt === null || (typeof selected.deletedAt === "string" && !Number.isNaN(Date.parse(selected.deletedAt))))) {
        throw new ConflictStateError("Bản được chọn vượt giới hạn hoặc có trạng thái xóa không hợp lệ.");
      }

      const resolvedAt = new Date().toISOString();
      const generated: LocalOutboxRecord[] = [];
      let baseVersion = remote.version;
      let localSequence = metadata.nextLocalSequence;
      const append = (operation: LocalOutboxRecord["operation"], payload: LocalOutboxRecord["payload"]) => {
        generated.push({
          operationId: globalThis.crypto.randomUUID(), schemaVersion: 1, workspaceId: conflict.workspaceId,
          entityType: "note", entityId: conflict.noteId, operation, baseVersion,
          createdAt: resolvedAt, localSequence, payload, state: "pending",
        });
        baseVersion += 1;
        localSequence += 1;
      };
      const textDiffers = selected.title !== remote.title || selected.content !== remote.content;
      let remoteDeleted = remote.deletedAt !== null;
      if (remoteDeleted && selected.deletedAt === null) {
        append("RESTORE", { kind: "RESTORE" });
        remoteDeleted = false;
      }
      if (remoteDeleted && selected.deletedAt !== null && textDiffers) {
        append("RESTORE", { kind: "RESTORE" });
        remoteDeleted = false;
      }
      if (textDiffers) {
        append("UPDATE", { kind: "UPDATE", changes: {
          ...(selected.title !== remote.title ? { title: selected.title } : {}),
          ...(selected.content !== remote.content ? { content: selected.content } : {}),
        } });
      }
      if (!remoteDeleted && selected.deletedAt !== null) {
        append("DELETE", { kind: "DELETE", deletedAt: selected.deletedAt });
      }

      for (const operation of generated) outboxStore.add(operation);
      for (const operationId of conflict.blockingOperationIds) {
        supersessionStore.add({
          operationId, workspaceId: conflict.workspaceId, noteId: conflict.noteId,
          conflictId: conflict.conflictId, resolvedAt,
        } satisfies OutboxSupersessionRecord);
      }
      const updatedNote: SharedNote = {
        id: conflict.noteId,
        title: selected.title,
        content: selected.content,
        images: noteValue.images as SharedNote["images"],
        createdAt: noteValue.createdAt,
        updatedAt: resolvedAt,
        deletedAt: selected.deletedAt,
      };
      notes.put(updatedNote);
      metadataStore.put({
        ...metadata,
        serverVersion: remote.version,
        acknowledgedBaseline: { title: remote.title, content: remote.content, deletedAt: remote.deletedAt },
        unresolvedConflictId: null,
        nextBaseVersion: remote.version + generated.length,
        nextLocalSequence: metadata.nextLocalSequence + generated.length,
      } satisfies LocalNoteSyncMetadata);
      const resolvedConflict: NoteConflictRecord = {
        ...conflict,
        state: "resolved",
        resolution: {
          choice: input.choice,
          resolvedAt,
          selectedCandidate: selected,
          generatedOperationIds: generated.map(item => item.operationId),
          supersededOperationIds: [...conflict.blockingOperationIds],
        },
      };
      conflicts.put(resolvedConflict);
      await done;
      return { conflict: resolvedConflict, note: updatedNote, generatedOperations: generated };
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

  async listAllUnresolved(): Promise<NoteConflictRecord[]> {
    const database = await this.open();
    const transaction = database.transaction(CONFLICTS_STORE, "readonly");
    const done = transactionDone(transaction);
    const records = await requestResult(transaction.objectStore(CONFLICTS_STORE).getAll() as IDBRequest<NoteConflictRecord[]>);
    await done;
    return records.filter(item => item.state === "unresolved")
      .sort((a, b) => a.detectedAt.localeCompare(b.detectedAt));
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
        if (!request.result.objectStoreNames.contains("syncPushReceipts")) {
          request.result.createObjectStore("syncPushReceipts", { keyPath: "operationId" });
        }
        if (!request.result.objectStoreNames.contains("deviceKeys")) {
          request.result.createObjectStore("deviceKeys", { keyPath: "id" });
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
