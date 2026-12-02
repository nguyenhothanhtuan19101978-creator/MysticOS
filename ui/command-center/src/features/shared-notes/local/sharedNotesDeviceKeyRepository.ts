import { isVerifiedEnrollmentReceipt, type PendingEnrollmentBinding, type VerifiedEnrollmentReceipt } from "../sync/security/enrollmentReceipt";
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

export type LocalEnrollmentState = "unpaired" | "pending" | "approved" | "revoked";

export interface LocalDeviceIdentity {
  readonly localDeviceId: string;
  readonly signingKeyId: string;
  readonly ecdhKeyId: string;
  readonly enrollmentState: LocalEnrollmentState;
  readonly hubDeviceId: string | null;
  readonly workspaceId: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly schemaVersion: 2;
}

export interface StoredEcdhKey {
  readonly keyId: string;
  readonly purpose: "device-key-agreement";
  readonly algorithm: "ECDH-P256-HKDF-SHA256";
  readonly publicJwk: JsonWebKey;
  readonly privateKey: CryptoKey;
  readonly createdAt: string;
  readonly schemaVersion: 1;
}

export interface EnrollmentTrustGuard {
  readonly expectedStateVersion: number;
  readonly hubKeyId: string;
}

interface StoredEnrollmentReceiptRecord extends VerifiedEnrollmentReceipt {
  readonly id: string;
  readonly recordKind: "verified-enrollment-receipt";
  readonly acceptedAt: string;
}

function canonicalPublicKeyJwk(value: JsonWebKey): string {
  if (value.kty !== "EC" || value.crv !== "P-256" ||
      typeof value.x !== "string" || typeof value.y !== "string") {
    throw new DeviceKeyRepositoryError("Public device key is malformed; enrollment is blocked.");
  }
  return JSON.stringify({ kty: "EC", crv: "P-256", x: value.x, y: value.y });
}

async function fingerprintFromPublicKeys(signingJwk: JsonWebKey, ecdhJwk: JsonWebKey): Promise<string> {
  const canonical = [
    "MYSTICOS-SHARED-NOTES-DEVICE-FINGERPRINT-V1",
    canonicalPublicKeyJwk(signingJwk),
    canonicalPublicKeyJwk(ecdhJwk)
  ].join("\n");
  const digest = await globalThis.crypto.subtle.digest(
    "SHA-256",
    ownedBufferSource(new TextEncoder().encode(canonical))
  );
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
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

  async getEcdhKey(): Promise<StoredEcdhKey | null> {
    const database = await this.open();
    const transaction = database.transaction(DEVICE_KEYS_STORE, "readonly");
    const done = transactionDone(transaction);
    const value = await requestResult(
      transaction.objectStore(DEVICE_KEYS_STORE).get("device-key-agreement") as IDBRequest<StoredEcdhKey | undefined>
    );
    await done;
    return value ? this.validateEcdhKey(value) : null;
  }

  async getOrCreateEcdhKey(): Promise<StoredEcdhKey> {
    const existing = await this.getEcdhKey();
    if (existing) return existing;
    if (!globalThis.crypto?.subtle) throw new DeviceKeyRepositoryError("Web Crypto không khả dụng.");

    const pair = await globalThis.crypto.subtle.generateKey(
      { name: "ECDH", namedCurve: "P-256" },
      false,
      ["deriveBits"]
    ) as CryptoKeyPair;
    const publicJwk = await globalThis.crypto.subtle.exportKey("jwk", pair.publicKey);
    const candidate: StoredEcdhKey = {
      keyId: globalThis.crypto.randomUUID(),
      purpose: "device-key-agreement",
      algorithm: "ECDH-P256-HKDF-SHA256",
      publicJwk,
      privateKey: pair.privateKey,
      createdAt: new Date().toISOString(),
      schemaVersion: 1
    };
    this.validateEcdhKey(candidate);

    // As with the signing key, generation happens outside IndexedDB. The
    // readwrite transaction serializes competing tabs and keeps the first key.
    const database = await this.open();
    const transaction = database.transaction(DEVICE_KEYS_STORE, "readwrite");
    const done = transactionDone(transaction);
    const store = transaction.objectStore(DEVICE_KEYS_STORE);
    const existingInTransaction = await requestResult(
      store.get("device-key-agreement") as IDBRequest<StoredEcdhKey | undefined>
    );
    const selected = existingInTransaction ? this.validateEcdhKey(existingInTransaction) : candidate;
    if (!existingInTransaction) store.add({ ...candidate, id: "device-key-agreement", recordKind: "device-key-agreement" });
    await done;
    return selected;
  }

  /**
   * Derives a non-extractable AES-256-GCM wrapping key from this device's
   * ECDH private key and a peer public JWK. Raw ECDH bits are cleared after
   * importing them as HKDF key material; no raw secret is returned.
   */
  async deriveWrappingKey(
    peerPublicJwk: JsonWebKey,
    salt: Uint8Array,
    info: string
  ): Promise<CryptoKey> {
    const key = await this.getEcdhKey();
    if (!key) throw new DeviceKeyRepositoryError("Thiết bị chưa có ECDH key agreement key.");
    this.validatePublicEcdhJwk(peerPublicJwk);
    if (Object.prototype.toString.call(salt) !== "[object Uint8Array]" || salt.byteLength !== 32) {
      throw new DeviceKeyRepositoryError("HKDF salt must be exactly 32 random bytes.");
    }
    if (typeof info !== "string" || info.length === 0 || info.length > 512 || /[\r\n]/.test(info)) {
      throw new DeviceKeyRepositoryError("HKDF context info is invalid.");
    }

    const peerKey = await globalThis.crypto.subtle.importKey(
      "jwk",
      {
        kty: "EC",
        crv: "P-256",
        x: peerPublicJwk.x,
        y: peerPublicJwk.y,
        ext: true,
        key_ops: []
      },
      { name: "ECDH", namedCurve: "P-256" },
      false,
      []
    );
    const sharedBits = await globalThis.crypto.subtle.deriveBits(
      { name: "ECDH", public: peerKey },
      key.privateKey,
      256
    );
    const sharedBytes = new Uint8Array(sharedBits);
    try {
      const hkdfMaterial = await globalThis.crypto.subtle.importKey(
        "raw",
        ownedBufferSource(sharedBytes),
        "HKDF",
        false,
        ["deriveKey"]
      );
      return await globalThis.crypto.subtle.deriveKey(
        {
          name: "HKDF",
          hash: "SHA-256",
          salt: ownedBufferSource(salt),
          info: ownedBufferSource(new TextEncoder().encode(info))
        },
        hkdfMaterial,
        { name: "AES-GCM", length: 256 },
        false,
        ["encrypt", "decrypt"]
      );
    } finally {
      sharedBytes.fill(0);
    }
  }

  private validatePublicEcdhJwk(value: JsonWebKey): void {
    const allowedMembers = new Set(["kty", "crv", "x", "y", "ext", "key_ops"]);
    const hasUnknownMember = value && Object.keys(value).some(member => !allowedMembers.has(member));
    if (!value || hasUnknownMember ||
        value.kty !== "EC" || value.crv !== "P-256" ||
        typeof value.x !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(value.x) ||
        typeof value.y !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(value.y) ||
        typeof value.d === "string" ||
        (value.ext !== undefined && value.ext !== true) ||
        (value.key_ops !== undefined && (!Array.isArray(value.key_ops) || value.key_ops.length !== 0))) {
      throw new DeviceKeyRepositoryError("Peer ECDH public JWK is invalid, has unknown members, or contains private key material.");
    }
  }

  private validateEcdhKey(value: unknown): StoredEcdhKey {
    if (!value || typeof value !== "object") throw new DeviceKeyRepositoryError("ECDH key record is malformed.");
    const record = value as Partial<StoredEcdhKey>;
    if (record.purpose !== "device-key-agreement" ||
        record.algorithm !== "ECDH-P256-HKDF-SHA256" ||
        record.schemaVersion !== 1 ||
        typeof record.keyId !== "string" || !UUID_V4_PATTERN.test(record.keyId) ||
        typeof record.createdAt !== "string" || Number.isNaN(Date.parse(record.createdAt)) ||
        !record.privateKey || record.privateKey.type !== "private" ||
        record.privateKey.extractable !== false ||
        record.privateKey.algorithm.name !== "ECDH" ||
        (record.privateKey.algorithm as EcKeyAlgorithm).namedCurve !== "P-256" ||
        !record.privateKey.usages.includes("deriveBits") ||
        !record.publicJwk) {
      throw new DeviceKeyRepositoryError("ECDH key record failed validation.");
    }
    this.validatePublicEcdhJwk(record.publicJwk);
    return record as StoredEcdhKey;
  }

  async getLocalIdentity(): Promise<LocalDeviceIdentity | null> {
    const database = await this.open();
    const transaction = database.transaction(DEVICE_KEYS_STORE, "readonly");
    const done = transactionDone(transaction);
    const value = await requestResult(
      transaction.objectStore(DEVICE_KEYS_STORE).get("local-device-identity") as IDBRequest<unknown>
    );
    await done;
    if (!value) return null;

    const record = value as { schemaVersion?: number };
    const identity = record.schemaVersion === 1
      ? await this.migrateLegacyIdentity(value)
      : this.validateLocalIdentity(value);
    const [signingKey, ecdhKey] = await Promise.all([
      this.getSigningKey(),
      this.getEcdhKey()
    ]);
    if (!signingKey || !ecdhKey ||
        identity.signingKeyId !== signingKey.keyId ||
        identity.ecdhKeyId !== ecdhKey.keyId) {
      throw new DeviceKeyRepositoryError("Local identity key references are missing or mismatched; enrollment is blocked.");
    }
    return identity;
  }

  async getOrCreateLocalIdentity(): Promise<LocalDeviceIdentity> {
    // Both independent key pairs must exist before the identity can be committed.
    const [signingKey, ecdhKey] = await Promise.all([
      this.getOrCreateSigningKey(),
      this.getOrCreateEcdhKey()
    ]);
    const database = await this.open();
    const transaction = database.transaction(DEVICE_KEYS_STORE, "readwrite");
    const done = transactionDone(transaction);
    const store = transaction.objectStore(DEVICE_KEYS_STORE);
    const existing = await requestResult(
      store.get("local-device-identity") as IDBRequest<unknown>
    );
    if (existing) {
      const record = existing as { schemaVersion?: number };
      let identity: LocalDeviceIdentity;
      if (record.schemaVersion === 1) {
        // Upgrade the existing record in this transaction to preserve its ID.
        const legacy = this.validateLegacyLocalIdentity(existing);
        if (legacy.signingKeyId !== signingKey.keyId) {
          transaction.abort();
          await done.catch(() => undefined);
          throw new DeviceKeyRepositoryError("Legacy local identity is bound to a different signing key; migration stopped.");
        }
        identity = this.createVersion2Identity(
          legacy.localDeviceId, signingKey.keyId, ecdhKey.keyId, legacy.createdAt
        );
        store.put({ ...identity, id: "local-device-identity", recordKind: "local-device-identity" });
      } else {
        identity = this.validateLocalIdentity(existing);
        if (identity.signingKeyId !== signingKey.keyId || identity.ecdhKeyId !== ecdhKey.keyId) {
          transaction.abort();
          await done.catch(() => undefined);
          throw new DeviceKeyRepositoryError("Local device identity is bound to different device keys; re-enrollment review is required.");
        }
      }
      await done;
      return identity;
    }

    const identity = this.createVersion2Identity(
      globalThis.crypto.randomUUID(), signingKey.keyId, ecdhKey.keyId, new Date().toISOString()
    );
    store.add({ ...identity, id: "local-device-identity", recordKind: "local-device-identity" });
    await done;
    return identity;
  }

  private createVersion2Identity(
    localDeviceId: string,
    signingKeyId: string,
    ecdhKeyId: string,
    createdAt: string,
    enrollmentState: LocalEnrollmentState = "unpaired",
    hubDeviceId: string | null = null,
    workspaceId: string | null = null
  ): LocalDeviceIdentity {
    const now = new Date().toISOString();
    return {
      localDeviceId,
      signingKeyId,
      ecdhKeyId,
      enrollmentState,
      hubDeviceId,
      workspaceId,
      createdAt,
      updatedAt: now,
      schemaVersion: 2
    };
  }

  private validateLegacyLocalIdentity(value: unknown): {
    localDeviceId: string;
    signingKeyId: string;
    createdAt: string;
  } {
    if (!value || typeof value !== "object") {
      throw new DeviceKeyRepositoryError("Legacy local device identity record is malformed.");
    }
    const record = value as { localDeviceId?: unknown; signingKeyId?: unknown; enrollmentState?: unknown; createdAt?: unknown; schemaVersion?: unknown };
    if (typeof record.localDeviceId !== "string" || !UUID_V4_PATTERN.test(record.localDeviceId) ||
        typeof record.signingKeyId !== "string" || !UUID_V4_PATTERN.test(record.signingKeyId) ||
        record.enrollmentState !== "unpaired" ||
        typeof record.createdAt !== "string" || Number.isNaN(Date.parse(record.createdAt)) ||
        record.schemaVersion !== 1) {
      throw new DeviceKeyRepositoryError("Legacy local device identity record failed validation.");
    }
    return {
      localDeviceId: record.localDeviceId,
      signingKeyId: record.signingKeyId,
      createdAt: record.createdAt
    };
  }

  private async migrateLegacyIdentity(value: unknown): Promise<LocalDeviceIdentity> {
    const legacy = this.validateLegacyLocalIdentity(value);
    const [signingKey, ecdhKey] = await Promise.all([
      this.getSigningKey(),
      this.getOrCreateEcdhKey()
    ]);
    if (!signingKey || signingKey.keyId !== legacy.signingKeyId) {
      throw new DeviceKeyRepositoryError("Legacy identity signing key is missing or mismatched; migration stopped.");
    }
    const database = await this.open();
    const transaction = database.transaction(DEVICE_KEYS_STORE, "readwrite");
    const done = transactionDone(transaction);
    const store = transaction.objectStore(DEVICE_KEYS_STORE);
    const current = await requestResult(
      store.get("local-device-identity") as IDBRequest<unknown>
    );
    const currentRecord = current as { schemaVersion?: number } | undefined;
    if (!current || currentRecord?.schemaVersion !== 1) {
      transaction.abort();
      await done.catch(() => undefined);
      if (current) {
        const migratedElsewhere = this.validateLocalIdentity(current);
        if (migratedElsewhere.localDeviceId === legacy.localDeviceId &&
            migratedElsewhere.signingKeyId === signingKey.keyId &&
            migratedElsewhere.ecdhKeyId === ecdhKey.keyId) return migratedElsewhere;
      }
      throw new DeviceKeyRepositoryError("Legacy identity changed during migration.");
    }
    const latestLegacy = this.validateLegacyLocalIdentity(current);
    if (latestLegacy.localDeviceId !== legacy.localDeviceId ||
        latestLegacy.signingKeyId !== signingKey.keyId ||
        latestLegacy.createdAt !== legacy.createdAt) {
      transaction.abort();
      await done.catch(() => undefined);
      throw new DeviceKeyRepositoryError("Legacy identity changed during migration.");
    }
    const migrated = this.createVersion2Identity(
      legacy.localDeviceId, signingKey.keyId, ecdhKey.keyId, legacy.createdAt
    );
    store.put({ ...migrated, id: "local-device-identity", recordKind: "local-device-identity" });
    await done;
    return migrated;
  }

  private validateLocalIdentity(value: unknown): LocalDeviceIdentity {
    if (!value || typeof value !== "object") {
      throw new DeviceKeyRepositoryError("Local device identity record is malformed.");
    }
    const record = value as Partial<LocalDeviceIdentity>;
    const validState = record.enrollmentState === "unpaired" ||
      record.enrollmentState === "pending" ||
      record.enrollmentState === "approved" ||
      record.enrollmentState === "revoked";
    const idsRequired = record.enrollmentState !== "unpaired";
    if (typeof record.localDeviceId !== "string" || !UUID_V4_PATTERN.test(record.localDeviceId) ||
        typeof record.signingKeyId !== "string" || !UUID_V4_PATTERN.test(record.signingKeyId) ||
        typeof record.ecdhKeyId !== "string" || !UUID_V4_PATTERN.test(record.ecdhKeyId) ||
        !validState ||
        (idsRequired && (typeof record.hubDeviceId !== "string" || !UUID_V4_PATTERN.test(record.hubDeviceId) ||
          typeof record.workspaceId !== "string" || !UUID_V4_PATTERN.test(record.workspaceId))) ||
        (!idsRequired && (record.hubDeviceId !== null || record.workspaceId !== null)) ||
        typeof record.createdAt !== "string" || Number.isNaN(Date.parse(record.createdAt)) ||
        typeof record.updatedAt !== "string" || Number.isNaN(Date.parse(record.updatedAt)) ||
        record.schemaVersion !== 2) {
      throw new DeviceKeyRepositoryError("Local device identity record failed validation.");
    }
    return record as LocalDeviceIdentity;
  }

  /**
   * Persists a Hub-issued pending identity receipt. This is local metadata only;
   * it does not authenticate a device or grant server-side permissions.
   */
  async markEnrollmentPending(hubDeviceId: string, workspaceId: string): Promise<LocalDeviceIdentity> {
    return this.transitionEnrollment("pending", hubDeviceId, workspaceId);
  }

  /** Returns a pending or already-approved identity binding for first acceptance or durable replay. */
  async getEnrollmentReceiptBinding(): Promise<PendingEnrollmentBinding> {
    const identity = await this.getLocalIdentity();
    if (!identity || (identity.enrollmentState !== "pending" && identity.enrollmentState !== "approved") ||
        !identity.hubDeviceId || !identity.workspaceId) {
      throw new DeviceKeyRepositoryError("Only a pending or already-approved local identity can verify an approval receipt.");
    }
    const [signingKey, ecdhKey] = await Promise.all([this.getSigningKey(), this.getEcdhKey()]);
    if (!signingKey || !ecdhKey ||
        signingKey.keyId !== identity.signingKeyId || ecdhKey.keyId !== identity.ecdhKeyId) {
      throw new DeviceKeyRepositoryError("Pending identity key references are invalid.");
    }
    return {
      enrollmentState: identity.enrollmentState,
      hubDeviceId: identity.hubDeviceId,
      workspaceId: identity.workspaceId,
      signingKeyId: identity.signingKeyId,
      ecdhKeyId: identity.ecdhKeyId,
      expectedFingerprintSha256: await fingerprintFromPublicKeys(signingKey.publicJwk, ecdhKey.publicJwk)
    };
  }

  /** Pending-only compatibility accessor for enrollment initiation flows. */
  async getPendingEnrollmentBinding(): Promise<PendingEnrollmentBinding> {
    const binding = await this.getEnrollmentReceiptBinding();
    if (binding.enrollmentState !== "pending") {
      throw new DeviceKeyRepositoryError("Only a pending local identity can begin enrollment approval.");
    }
    return binding;
  }

  /** Atomically records a verifier-produced receipt only while the selected Hub key remains trusted. */
  async acceptVerifiedEnrollmentReceipt(
    receipt: VerifiedEnrollmentReceipt,
    trustGuard: EnrollmentTrustGuard
  ): Promise<LocalDeviceIdentity> {
    if (!isVerifiedEnrollmentReceipt(receipt) ||
        !/^[0-9a-f]{64}$/.test(receipt.receiptDigest) ||
        !UUID_V4_PATTERN.test(receipt.receiptId) || !UUID_V4_PATTERN.test(receipt.requestId) ||
        !Number.isSafeInteger(trustGuard?.expectedStateVersion) || trustGuard.expectedStateVersion < 1 ||
        trustGuard.hubKeyId !== receipt.hubKeyId) {
      throw new DeviceKeyRepositoryError("Enrollment receipt has no in-memory cryptographic verification proof.");
    }
    const initialIdentity = await this.getLocalIdentity();
    if (!initialIdentity || (initialIdentity.enrollmentState !== "pending" && initialIdentity.enrollmentState !== "approved")) {
      throw new DeviceKeyRepositoryError("Only a pending identity or an already accepted receipt can be processed.");
    }
    const [initialSigning, initialEcdh] = await Promise.all([this.getSigningKey(), this.getEcdhKey()]);
    if (!initialSigning || !initialEcdh ||
        initialIdentity.signingKeyId !== initialSigning.keyId || initialIdentity.ecdhKeyId !== initialEcdh.keyId ||
        initialIdentity.hubDeviceId !== receipt.deviceId || initialIdentity.workspaceId !== receipt.workspaceId ||
        initialIdentity.signingKeyId !== receipt.signingKeyId || initialIdentity.ecdhKeyId !== receipt.ecdhKeyId) {
      throw new DeviceKeyRepositoryError("Verified receipt no longer matches the local identity and keys.");
    }
    const initialFingerprint = await fingerprintFromPublicKeys(initialSigning.publicJwk, initialEcdh.publicJwk);
    if (initialFingerprint !== receipt.fingerprintSha256) {
      throw new DeviceKeyRepositoryError("Current device key fingerprint does not match the signed receipt.");
    }
    const initialSigningJwk = canonicalPublicKeyJwk(initialSigning.publicJwk);
    const initialEcdhJwk = canonicalPublicKeyJwk(initialEcdh.publicJwk);

    const database = await this.open();
    const transaction = database.transaction(DEVICE_KEYS_STORE, "readwrite");
    const done = transactionDone(transaction);
    const store = transaction.objectStore(DEVICE_KEYS_STORE);
    try {
      const [identityValue, signingValue, ecdhValue, allValues] = await Promise.all([
        requestResult(store.get("local-device-identity") as IDBRequest<unknown>),
        requestResult(store.get("device-request-signing") as IDBRequest<StoredSigningKey | undefined>),
        requestResult(store.get("device-key-agreement") as IDBRequest<StoredEcdhKey | undefined>),
        requestResult(store.getAll() as IDBRequest<unknown[]>)
      ]);
      const current = identityValue ? this.validateLocalIdentity(identityValue) : null;
      const signingKey = signingValue ? validateStoredKey(signingValue) : null;
      const ecdhKey = ecdhValue ? this.validateEcdhKey(ecdhValue) : null;
      if (!current || !signingKey || !ecdhKey ||
          current.signingKeyId !== signingKey.keyId || current.ecdhKeyId !== ecdhKey.keyId ||
          canonicalPublicKeyJwk(signingKey.publicJwk) !== initialSigningJwk ||
          canonicalPublicKeyJwk(ecdhKey.publicJwk) !== initialEcdhJwk) {
        throw new DeviceKeyRepositoryError("Local identity or key material changed during receipt acceptance.");
      }

      const trustState = allValues.find(item =>
        Boolean(item && typeof item === "object" &&
          (item as { id?: unknown }).id === "hub-trust-state")) as Record<string, unknown> | undefined;
      if (!trustState || trustState.recordKind !== "hub-trust-state" ||
          trustState.schemaVersion !== 1 ||
          trustState.stateVersion !== trustGuard.expectedStateVersion ||
          !Number.isSafeInteger(trustState.highestSequence) ||
          !Array.isArray(trustState.history) || !trustState.active || typeof trustState.active !== "object" ||
          (trustState.staged !== null && typeof trustState.staged !== "object")) {
        throw new DeviceKeyRepositoryError("Hub trust state changed or is unavailable; receipt acceptance must be retried.");
      }
      const trustRecords = [
        trustState.active as Record<string, unknown>,
        ...trustState.history.filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
      ];
      const trustedRecord = trustRecords.find(item =>
        Boolean(item.manifest && typeof item.manifest === "object" &&
          (item.manifest as Record<string, unknown>).keyId === trustGuard.hubKeyId));
      const staged = trustState.staged && typeof trustState.staged === "object"
        ? trustState.staged as Record<string, unknown>
        : null;
      const stagedRetirement = staged?.previousKeyId === trustGuard.hubKeyId
        ? staged.retirePreviousAt
        : null;
      const receiptIssuedAt = Date.parse(receipt.issuedAt);
      if (!trustedRecord || trustedRecord.revokedAt !== null ||
          typeof trustedRecord.activatedAt !== "string" ||
          !trustedRecord.manifest || typeof trustedRecord.manifest !== "object") {
        throw new DeviceKeyRepositoryError("Receipt signing key is not present in the current trusted Hub history.");
      }
      const trustedManifest = trustedRecord.manifest as Record<string, unknown>;
      const activatedAtText = trustedRecord.activatedAt;
      const notBeforeText = trustedManifest.notBefore;
      const notAfterText = trustedManifest.notAfter;
      const retiredAtText = trustedRecord.retiredAt;
      const canonicalTime = (value: unknown): value is string => {
        if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)) return false;
        const parsed = Date.parse(value);
        return Number.isFinite(parsed) && new Date(parsed).toISOString() === value;
      };
      if (!canonicalTime(activatedAtText) || !canonicalTime(notBeforeText) ||
          !canonicalTime(notAfterText) ||
          !(retiredAtText === null || canonicalTime(retiredAtText)) ||
          !(stagedRetirement === null || canonicalTime(stagedRetirement)) ||
          (staged !== null && staged.previousKeyId === trustGuard.hubKeyId && stagedRetirement === null)) {
        throw new DeviceKeyRepositoryError("Persisted Hub key validity is malformed; receipt acceptance is blocked.");
      }
      const activatedAt = Date.parse(activatedAtText);
      const notBefore = Date.parse(notBeforeText);
      const notAfter = Date.parse(notAfterText);
      const retiredAt = retiredAtText === null ? Number.POSITIVE_INFINITY : Date.parse(retiredAtText as string);
      const stagedCutoff = stagedRetirement === null ? Number.POSITIVE_INFINITY : Date.parse(stagedRetirement as string);
      if (!Number.isFinite(receiptIssuedAt) || notAfter <= notBefore ||
          activatedAt < notBefore || activatedAt >= notAfter ||
          receiptIssuedAt < activatedAt || receiptIssuedAt < notBefore ||
          receiptIssuedAt >= notAfter || receiptIssuedAt >= retiredAt ||
          receiptIssuedAt >= stagedCutoff) {
        throw new DeviceKeyRepositoryError("Receipt was not issued while its Hub signing key was trusted.");
      }

      const ledger = allValues.filter((item): item is StoredEnrollmentReceiptRecord =>
        Boolean(item && typeof item === "object" &&
          (item as StoredEnrollmentReceiptRecord).recordKind === "verified-enrollment-receipt"));
      const sameReceipt = ledger.find(item => item.receiptId === receipt.receiptId);
      const sameRequest = ledger.find(item => item.requestId === receipt.requestId);
      if (sameReceipt || sameRequest) {
        if (sameReceipt && sameRequest === sameReceipt &&
            sameReceipt.receiptDigest === receipt.receiptDigest &&
            current.enrollmentState === "approved" &&
            current.hubDeviceId === receipt.deviceId && current.workspaceId === receipt.workspaceId) {
          await done;
          return current;
        }
        throw new DeviceKeyRepositoryError("Enrollment receipt ID or request ID was replayed with different content.");
      }

      if (current.enrollmentState !== "pending" ||
          current.hubDeviceId !== receipt.deviceId || current.workspaceId !== receipt.workspaceId ||
          current.signingKeyId !== receipt.signingKeyId || current.ecdhKeyId !== receipt.ecdhKeyId) {
        throw new DeviceKeyRepositoryError("Local enrollment is no longer pending for this receipt.");
      }
      const updated: LocalDeviceIdentity = {
        ...current,
        enrollmentState: "approved",
        updatedAt: new Date().toISOString()
      };
      const acceptedRecord: StoredEnrollmentReceiptRecord = {
        ...receipt,
        id: "enrollment-receipt:" + receipt.receiptId,
        recordKind: "verified-enrollment-receipt",
        acceptedAt: new Date().toISOString()
      };
      store.add(acceptedRecord);
      store.put({ ...updated, id: "local-device-identity", recordKind: "local-device-identity" });
      await done;
      return updated;
    } catch (cause) {
      try { transaction.abort(); } catch { /* transaction may already be inactive */ }
      await done.catch(() => undefined);
      throw cause;
    }
  }

  /** Direct status promotion is disabled; only a verified receipt can approve. */
  async markEnrollmentApproved(_hubDeviceId: string, _workspaceId: string): Promise<LocalDeviceIdentity> {
    void _hubDeviceId;
    void _workspaceId;
    throw new DeviceKeyRepositoryError("Direct approval is disabled. Verify a Hub receipt and call acceptVerifiedEnrollmentReceipt().");
  }

  async markEnrollmentRevoked(): Promise<LocalDeviceIdentity> {
    const identity = await this.getLocalIdentity();
    if (!identity || identity.enrollmentState !== "approved" ||
        !identity.hubDeviceId || !identity.workspaceId) {
      throw new DeviceKeyRepositoryError("Only an approved local identity can be marked revoked.");
    }
    return this.transitionEnrollment("revoked", identity.hubDeviceId, identity.workspaceId);
  }

  async cancelPendingEnrollment(): Promise<LocalDeviceIdentity> {
    const identity = await this.getLocalIdentity();
    if (!identity || identity.enrollmentState !== "pending") {
      throw new DeviceKeyRepositoryError("Only a pending local enrollment can be cancelled.");
    }
    return this.transitionEnrollment("unpaired", null, null);
  }

  private async transitionEnrollment(
    nextState: LocalEnrollmentState,
    hubDeviceId: string | null,
    workspaceId: string | null
  ): Promise<LocalDeviceIdentity> {
    if (nextState !== "unpaired" &&
        (typeof hubDeviceId !== "string" || !UUID_V4_PATTERN.test(hubDeviceId) ||
         typeof workspaceId !== "string" || !UUID_V4_PATTERN.test(workspaceId))) {
      throw new DeviceKeyRepositoryError("Hub device/workspace identity is invalid.");
    }
    const database = await this.open();
    const transaction = database.transaction(DEVICE_KEYS_STORE, "readwrite");
    const done = transactionDone(transaction);
    const store = transaction.objectStore(DEVICE_KEYS_STORE);
    const value = await requestResult(
      store.get("local-device-identity") as IDBRequest<unknown>
    );
    const current = value ? this.validateLocalIdentity(value) : null;
    if (!current) {
      transaction.abort();
      await done.catch(() => undefined);
      throw new DeviceKeyRepositoryError("Local device identity does not exist.");
    }
    const signingValue = await requestResult(
      store.get("device-request-signing") as IDBRequest<StoredSigningKey | undefined>
    );
    const ecdhValue = await requestResult(
      store.get("device-key-agreement") as IDBRequest<StoredEcdhKey | undefined>
    );
    const signingKey = signingValue ? validateStoredKey(signingValue) : null;
    const ecdhKey = ecdhValue ? this.validateEcdhKey(ecdhValue) : null;
    if (!signingKey || !ecdhKey ||
        current.signingKeyId !== signingKey.keyId ||
        current.ecdhKeyId !== ecdhKey.keyId) {
      transaction.abort();
      await done.catch(() => undefined);
      throw new DeviceKeyRepositoryError("Local identity key references are missing or mismatched.");
    }

    const allowed =
      (current.enrollmentState === "unpaired" && nextState === "pending") ||
      (current.enrollmentState === "pending" && nextState === "unpaired" && hubDeviceId === null && workspaceId === null) ||
      (current.enrollmentState === "approved" && nextState === "revoked" &&
        current.hubDeviceId === hubDeviceId && current.workspaceId === workspaceId) ||
      (current.enrollmentState === nextState &&
        current.hubDeviceId === hubDeviceId && current.workspaceId === workspaceId);
    if (!allowed) {
      transaction.abort();
      await done.catch(() => undefined);
      throw new DeviceKeyRepositoryError("Local enrollment state transition is not allowed.");
    }

    const updated: LocalDeviceIdentity = {
      ...current,
      enrollmentState: nextState,
      hubDeviceId,
      workspaceId,
      updatedAt: new Date().toISOString()
    };
    store.put({ ...updated, id: "local-device-identity", recordKind: "local-device-identity" });
    await done;
    return updated;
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
