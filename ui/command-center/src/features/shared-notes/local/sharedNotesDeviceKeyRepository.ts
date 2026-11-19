const DATABASE_NAME = "mysticos-shared-notes";
const DATABASE_VERSION = 9;
const DEVICE_KEYS_STORE = "deviceKeys";
const UUID_V4_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface StoredSigningKey {
  readonly keyId: string;
  readonly purpose: "device-request-signing";
  readonly algorithm: "ECDSA-P256-SHA256";
  readonly publicJwk: JsonWebKey;
  readonly privateKey: CryptoKey;
  readonly createdAt: string;
  readonly schemaVersion: 1;
}

export interface LocalDeviceIdentity {
  readonly localDeviceId: string;
  readonly signingKeyId: string;
  readonly enrollmentState: "unpaired";
  readonly createdAt: string;
  readonly schemaVersion: 1;
}

export class DeviceKeyRepositoryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DeviceKeyRepositoryError";
  }
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Không thể đọc khóa thiết bị."));
  });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error("Giao dịch khóa thiết bị đã bị hủy."));
    transaction.onerror = () => reject(transaction.error ?? new Error("Giao dịch khóa thiết bị thất bại."));
  });
}

function ownedBufferSource(value: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(value.byteLength);
  copy.set(value);
  return copy.buffer;
}

function validateStoredKey(value: unknown): StoredSigningKey {
  if (!value || typeof value !== "object") throw new DeviceKeyRepositoryError("Bản ghi khóa thiết bị không hợp lệ.");
  const record = value as Partial<StoredSigningKey>;
  if (record.purpose !== "device-request-signing" ||
      record.algorithm !== "ECDSA-P256-SHA256" ||
      record.schemaVersion !== 1 ||
      typeof record.keyId !== "string" || !UUID_V4_PATTERN.test(record.keyId) ||
      typeof record.createdAt !== "string" ||
      !record.privateKey || record.privateKey.type !== "private" ||
      record.privateKey.extractable !== false ||
      record.privateKey.algorithm.name !== "ECDSA" ||
      !record.publicJwk || record.publicJwk.kty !== "EC" ||
      record.publicJwk.crv !== "P-256" ||
      typeof record.publicJwk.x !== "string" || typeof record.publicJwk.y !== "string") {
    throw new DeviceKeyRepositoryError("Khóa ký không đúng định dạng hoặc private key không non-extractable.");
  }
  return record as StoredSigningKey;
}

/**
 * Stores a non-extractable ECDSA P-256 private CryptoKey in IndexedDB.
 * Public JWK is exportable for device registration. No network or pairing actions.
 */
export class SharedNotesDeviceKeyRepository {
  private readonly factory: IDBFactory | undefined;
  private readonly databaseName: string;
  private databasePromise: Promise<IDBDatabase> | undefined;

  constructor(options: { indexedDBFactory?: IDBFactory; databaseName?: string } = {}) {
    this.factory = options.indexedDBFactory ?? globalThis.indexedDB;
    this.databaseName = options.databaseName ?? DATABASE_NAME;
  }

  async getSigningKey(): Promise<StoredSigningKey | null> {
    const database = await this.open();
    const transaction = database.transaction(DEVICE_KEYS_STORE, "readonly");
    const done = transactionDone(transaction);
    const value = await requestResult(
      transaction.objectStore(DEVICE_KEYS_STORE).get("device-request-signing") as IDBRequest<StoredSigningKey | undefined>
    );
    await done;
    return value ? validateStoredKey(value) : null;
  }

  async getOrCreateSigningKey(): Promise<StoredSigningKey> {
    const existing = await this.getSigningKey();
    if (existing) return existing;

    if (!globalThis.crypto?.subtle) throw new DeviceKeyRepositoryError("Web Crypto không khả dụng.");
    const pair = await globalThis.crypto.subtle.generateKey(
      { name: "ECDSA", namedCurve: "P-256" },
      false,
      ["sign", "verify"]
    ) as CryptoKeyPair;
    const publicJwk = await globalThis.crypto.subtle.exportKey("jwk", pair.publicKey);
    const candidate: StoredSigningKey = {
      keyId: globalThis.crypto.randomUUID(),
      purpose: "device-request-signing",
      algorithm: "ECDSA-P256-SHA256",
      publicJwk,
      privateKey: pair.privateKey,
      createdAt: new Date().toISOString(),
      schemaVersion: 1
    };
    validateStoredKey(candidate);

    // Key generation is outside the transaction. A readwrite transaction serializes
    // competing tabs; only the first candidate is committed and returned.
    const database = await this.open();
    const transaction = database.transaction(DEVICE_KEYS_STORE, "readwrite");
    const done = transactionDone(transaction);
    const store = transaction.objectStore(DEVICE_KEYS_STORE);
    const existingInTransaction = await requestResult(
      store.get("device-request-signing") as IDBRequest<StoredSigningKey | undefined>
    );
    const selected = existingInTransaction ? validateStoredKey(existingInTransaction) : candidate;
    if (!existingInTransaction) store.add({ ...candidate, id: "device-request-signing" });
    await done;
    return selected;
  }

  async getLocalIdentity(): Promise<LocalDeviceIdentity | null> {
    const database = await this.open();
    const transaction = database.transaction(DEVICE_KEYS_STORE, "readonly");
    const done = transactionDone(transaction);
    const value = await requestResult(
      transaction.objectStore(DEVICE_KEYS_STORE).get("local-device-identity") as IDBRequest<LocalDeviceIdentity | undefined>
    );
    await done;
    return value ? this.validateLocalIdentity(value) : null;
  }

  async getOrCreateLocalIdentity(): Promise<LocalDeviceIdentity> {
    const signingKey = await this.getOrCreateSigningKey();
    const database = await this.open();
    const transaction = database.transaction(DEVICE_KEYS_STORE, "readwrite");
    const done = transactionDone(transaction);
    const store = transaction.objectStore(DEVICE_KEYS_STORE);
    const existing = await requestResult(
      store.get("local-device-identity") as IDBRequest<LocalDeviceIdentity | undefined>
    );
    if (existing) {
      const identity = this.validateLocalIdentity(existing);
      if (identity.signingKeyId !== signingKey.keyId) {
        transaction.abort();
        await done.catch(() => undefined);
        throw new DeviceKeyRepositoryError("Local device identity is bound to a different signing key; re-enrollment review is required.");
      }
      await done;
      return identity;
    }

    const identity: LocalDeviceIdentity = {
      localDeviceId: globalThis.crypto.randomUUID(),
      signingKeyId: signingKey.keyId,
      enrollmentState: "unpaired",
      createdAt: new Date().toISOString(),
      schemaVersion: 1
    };
    store.add({ ...identity, id: "local-device-identity", recordKind: "local-device-identity" });
    await done;
    return identity;
  }

  private validateLocalIdentity(value: unknown): LocalDeviceIdentity {
    if (!value || typeof value !== "object") {
      throw new DeviceKeyRepositoryError("Local device identity record is malformed.");
    }
    const record = value as Partial<LocalDeviceIdentity>;
    if (typeof record.localDeviceId !== "string" || !UUID_V4_PATTERN.test(record.localDeviceId) ||
        typeof record.signingKeyId !== "string" || !UUID_V4_PATTERN.test(record.signingKeyId) ||
        record.enrollmentState !== "unpaired" ||
        typeof record.createdAt !== "string" || Number.isNaN(Date.parse(record.createdAt)) ||
        record.schemaVersion !== 1) {
      throw new DeviceKeyRepositoryError("Local device identity record failed validation.");
    }
    return record as LocalDeviceIdentity;
  }

  async sign(canonicalRequest: string): Promise<Uint8Array> {
    if (typeof canonicalRequest !== "string" || canonicalRequest.length === 0) {
      throw new DeviceKeyRepositoryError("Canonical request không được để trống.");
    }
    const key = await this.getSigningKey();
    if (!key) throw new DeviceKeyRepositoryError("Thiết bị chưa có signing key; không tự tạo khóa khi ký.");
    const signature = await globalThis.crypto.subtle.sign(
      { name: "ECDSA", hash: "SHA-256" },
      key.privateKey,
      ownedBufferSource(new TextEncoder().encode(canonicalRequest))
    );
    return new Uint8Array(signature);
  }

  async verify(canonicalRequest: string, signature: Uint8Array): Promise<boolean> {
    const key = await this.getSigningKey();
    if (!key) return false;
    const publicKey = await globalThis.crypto.subtle.importKey(
      "jwk", key.publicJwk, { name: "ECDSA", namedCurve: "P-256" }, true, ["verify"]
    );
    return globalThis.crypto.subtle.verify(
      { name: "ECDSA", hash: "SHA-256" },
      publicKey,
      ownedBufferSource(signature),
      ownedBufferSource(new TextEncoder().encode(canonicalRequest))
    );
  }

  close(): void {
    void this.databasePromise?.then(database => database.close());
    this.databasePromise = undefined;
  }

  private open(): Promise<IDBDatabase> {
    if (!this.factory) return Promise.reject(new DeviceKeyRepositoryError("IndexedDB không khả dụng."));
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
        if (!db.objectStoreNames.contains("syncConflicts")) {
          const conflicts = db.createObjectStore("syncConflicts", { keyPath: "conflictId" });
          conflicts.createIndex("byWorkspaceNote", ["workspaceId", "noteId"], { unique: false });
          conflicts.createIndex("byWorkspace", "workspaceId", { unique: false });
        }
        if (!db.objectStoreNames.contains("syncPushReceipts")) db.createObjectStore("syncPushReceipts", { keyPath: "operationId" });
        if (!db.objectStoreNames.contains(DEVICE_KEYS_STORE)) db.createObjectStore(DEVICE_KEYS_STORE, { keyPath: "id" });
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
        reject(request.error ?? new Error("Không thể mở kho khóa thiết bị."));
      };
      request.onblocked = () => {
        this.databasePromise = undefined;
        reject(new DeviceKeyRepositoryError("Tab khác đang giữ IndexedDB phiên bản cũ; hãy đóng tab đó rồi thử lại."));
      };
    });
    return this.databasePromise;
  }
}
