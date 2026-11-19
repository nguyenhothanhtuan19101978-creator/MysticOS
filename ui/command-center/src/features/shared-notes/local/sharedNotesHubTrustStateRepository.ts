import {
  isVerifiedHubTrustAnchor,
  verifyBundledHubTrustAnchor,
  type HubTrustAnchorV1,
  type VerifiedHubTrustAnchor
} from "../sync/security/hubTrustAnchor";
import {
  isVerifiedHubTrustAnchorRotation,
  type VerifiedHubTrustAnchorRotation
} from "../sync/security/hubTrustAnchorRotation";

const DATABASE_NAME = "mysticos-shared-notes";
const DATABASE_VERSION = 9;
const DEVICE_KEYS_STORE = "deviceKeys";
const TRUST_STATE_ID = "hub-trust-state";
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SHA256_HEX = /^[0-9a-f]{64}$/;
const UTC_MILLISECOND_TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

export interface HubTrustKeyRecord {
  readonly manifest: HubTrustAnchorV1;
  readonly fingerprintSha256: string;
  readonly sequence: number;
  readonly activatedAt: string;
  readonly retiredAt: string | null;
  readonly revokedAt: string | null;
}

export interface StagedHubTrustRotationRecord {
  readonly sequence: number;
  readonly previousKeyId: string;
  readonly previousFingerprintSha256: string;
  readonly next: HubTrustKeyRecord;
  readonly activateAt: string;
  readonly retirePreviousAt: string;
  readonly issuedAt: string;
}

export interface HubTrustStateV1 {
  readonly id: typeof TRUST_STATE_ID;
  readonly recordKind: "hub-trust-state";
  readonly schemaVersion: 1;
  readonly stateVersion: number;
  readonly highestSequence: number;
  readonly active: HubTrustKeyRecord;
  readonly staged: StagedHubTrustRotationRecord | null;
  readonly history: readonly HubTrustKeyRecord[];
}

export class HubTrustStateRepositoryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "HubTrustStateRepositoryError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function canonicalTimestamp(value: unknown): value is string {
  if (typeof value !== "string" || !UTC_MILLISECOND_TIMESTAMP.test(value)) return false;
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString() === value;
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new HubTrustStateRepositoryError("Cannot read Hub trust state."));
  });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new HubTrustStateRepositoryError("Hub trust transaction aborted."));
    transaction.onerror = () => reject(transaction.error ?? new HubTrustStateRepositoryError("Hub trust transaction failed."));
  });
}

function manifestFromAnchor(anchor: VerifiedHubTrustAnchor): HubTrustAnchorV1 {
  return {
    schemaVersion: 1,
    keyId: anchor.keyId,
    algorithm: anchor.algorithm,
    publicJwk: {
      kty: "EC",
      crv: "P-256",
      x: anchor.publicJwk.x,
      y: anchor.publicJwk.y
    },
    notBefore: anchor.notBefore,
    notAfter: anchor.notAfter
  };
}

function keyRecord(
  anchor: VerifiedHubTrustAnchor,
  sequence: number,
  activatedAt: string,
  retiredAt: string | null = null,
  revokedAt: string | null = null
): HubTrustKeyRecord {
  return {
    manifest: manifestFromAnchor(anchor),
    fingerprintSha256: anchor.fingerprintSha256,
    sequence,
    activatedAt,
    retiredAt,
    revokedAt
  };
}

function validateKeyRecord(value: unknown): HubTrustKeyRecord {
  if (!isRecord(value) || !isRecord(value.manifest) ||
      value.manifest.schemaVersion !== 1 ||
      typeof value.manifest.keyId !== "string" || !UUID_V4.test(value.manifest.keyId) ||
      value.manifest.algorithm !== "ECDSA-P256-SHA256" ||
      !isRecord(value.manifest.publicJwk) ||
      value.manifest.publicJwk.kty !== "EC" || value.manifest.publicJwk.crv !== "P-256" ||
      typeof value.manifest.publicJwk.x !== "string" || typeof value.manifest.publicJwk.y !== "string" ||
      !canonicalTimestamp(value.manifest.notBefore) || !canonicalTimestamp(value.manifest.notAfter) ||
      typeof value.fingerprintSha256 !== "string" || !SHA256_HEX.test(value.fingerprintSha256) ||
      typeof value.sequence !== "number" || !Number.isSafeInteger(value.sequence) || value.sequence < 1 ||
      !canonicalTimestamp(value.activatedAt) ||
      (value.retiredAt !== null && !canonicalTimestamp(value.retiredAt)) ||
      (value.revokedAt !== null && !canonicalTimestamp(value.revokedAt))) {
    throw new HubTrustStateRepositoryError("Persisted Hub trust key record is malformed; trust is blocked.");
  }
  const notBeforeText = value.manifest.notBefore as string;
  const notAfterText = value.manifest.notAfter as string;
  const activatedAtText = value.activatedAt as string;
  const retiredAtText = value.retiredAt as string | null;
  const revokedAtText = value.revokedAt as string | null;
  const notBefore = Date.parse(notBeforeText);
  const notAfter = Date.parse(notAfterText);
  const activatedAt = Date.parse(activatedAtText);
  if (notAfter <= notBefore || activatedAt < notBefore || activatedAt >= notAfter ||
      (value.retiredAt !== null &&
        (Date.parse(retiredAtText as string) <= activatedAt || Date.parse(retiredAtText as string) > notAfter)) ||
      (value.revokedAt !== null && Date.parse(revokedAtText as string) < activatedAt)) {
    throw new HubTrustStateRepositoryError("Persisted Hub trust key validity is inconsistent; trust is blocked.");
  }
  return value as unknown as HubTrustKeyRecord;
}

function validateStateShape(value: unknown): HubTrustStateV1 {
  if (!isRecord(value) || value.id !== TRUST_STATE_ID ||
      value.recordKind !== "hub-trust-state" || value.schemaVersion !== 1 ||
      typeof value.stateVersion !== "number" || !Number.isSafeInteger(value.stateVersion) || value.stateVersion < 1 ||
      typeof value.highestSequence !== "number" || !Number.isSafeInteger(value.highestSequence) || value.highestSequence < 1 ||
      !Array.isArray(value.history) || (value.staged !== null && !isRecord(value.staged))) {
    throw new HubTrustStateRepositoryError("Persisted Hub trust state is malformed; trust is blocked.");
  }
  const active = validateKeyRecord(value.active);
  const history = value.history.map(validateKeyRecord);
  const staged = value.staged === null ? null : value.staged as unknown as StagedHubTrustRotationRecord;
  if (staged) {
    const next = validateKeyRecord(staged.next);
    if (!Number.isSafeInteger(staged.sequence) || staged.sequence !== value.highestSequence ||
        staged.sequence !== active.sequence + 1 ||
        staged.previousKeyId !== active.manifest.keyId ||
        staged.previousFingerprintSha256 !== active.fingerprintSha256 ||
        next.sequence !== staged.sequence ||
        !UUID_V4.test(staged.previousKeyId) || !SHA256_HEX.test(staged.previousFingerprintSha256) ||
        !canonicalTimestamp(staged.activateAt) || !canonicalTimestamp(staged.retirePreviousAt) ||
        !canonicalTimestamp(staged.issuedAt) ||
        next.activatedAt !== staged.activateAt ||
        Date.parse(staged.retirePreviousAt) <= Date.parse(staged.activateAt) ||
        Date.parse(staged.retirePreviousAt) - Date.parse(staged.activateAt) > 7 * 24 * 60 * 60 * 1000 ||
        Date.parse(active.manifest.notAfter) < Date.parse(staged.retirePreviousAt) ||
        Date.parse(next.manifest.notBefore) > Date.parse(staged.activateAt) ||
        Date.parse(next.manifest.notAfter) <= Date.parse(staged.retirePreviousAt)) {
      throw new HubTrustStateRepositoryError("Persisted staged Hub rotation does not extend the active trust state.");
    }
  }
  if ((!staged && active.sequence !== value.highestSequence) ||
      (staged && active.sequence + 1 !== value.highestSequence)) {
    throw new HubTrustStateRepositoryError("Hub trust sequence is inconsistent; rollback protection engaged.");
  }
  const ids = [active.manifest.keyId, ...history.map(item => item.manifest.keyId)];
  const orderedHistory = [...history].sort((left, right) => left.sequence - right.sequence);
  if (new Set(ids).size !== ids.length ||
      history.length !== active.sequence - 1 ||
      orderedHistory.some((item, index) =>
        item.retiredAt === null || item.sequence !== index + 1
      )) {
    throw new HubTrustStateRepositoryError("Hub trust history contains duplicate or non-retired keys.");
  }
  return {
    id: TRUST_STATE_ID,
    recordKind: "hub-trust-state",
    schemaVersion: 1,
    stateVersion: value.stateVersion,
    highestSequence: value.highestSequence,
    active,
    staged,
    history
  };
}

/**
 * Durable client trust state stored in the existing IndexedDB deviceKeys store.
 * It persists only public Hub manifests and lifecycle metadata, never private keys.
 */
export class SharedNotesHubTrustStateRepository {
  private readonly factory: IDBFactory | undefined;
  private readonly databaseName: string;
  private databasePromise: Promise<IDBDatabase> | undefined;

  constructor(options: { indexedDBFactory?: IDBFactory; databaseName?: string } = {}) {
    this.factory = options.indexedDBFactory ?? globalThis.indexedDB;
    this.databaseName = options.databaseName ?? DATABASE_NAME;
  }

  async initializeFromReleaseAnchor(anchor: VerifiedHubTrustAnchor): Promise<HubTrustStateV1> {
    if (!isVerifiedHubTrustAnchor(anchor)) {
      throw new HubTrustStateRepositoryError("Initial Hub trust must come from a release-pinned verified anchor.");
    }
    const existingState = await this.getState();
    if (existingState) {
      if (existingState.highestSequence === 1 &&
          existingState.active.manifest.keyId === anchor.keyId &&
          existingState.active.fingerprintSha256 === anchor.fingerprintSha256 &&
          existingState.staged === null && existingState.history.length === 0) {
        return existingState;
      }
      throw new HubTrustStateRepositoryError("Hub trust state is already initialized with a different trust root.");
    }
    const candidate: HubTrustStateV1 = {
      id: TRUST_STATE_ID,
      recordKind: "hub-trust-state",
      schemaVersion: 1,
      stateVersion: 1,
      highestSequence: 1,
      active: keyRecord(anchor, 1, anchor.notBefore),
      staged: null,
      history: []
    };
    const database = await this.open();
    const transaction = database.transaction(DEVICE_KEYS_STORE, "readwrite");
    const done = transactionDone(transaction);
    const store = transaction.objectStore(DEVICE_KEYS_STORE);
    const existing = await requestResult(store.get(TRUST_STATE_ID) as IDBRequest<unknown>);
    if (existing !== undefined) {
      transaction.abort();
      await done.catch(() => undefined);
      const raced = await this.getState();
      if (raced && raced.highestSequence === 1 &&
          raced.active.manifest.keyId === anchor.keyId &&
          raced.active.fingerprintSha256 === anchor.fingerprintSha256 &&
          raced.staged === null && raced.history.length === 0) return raced;
      throw new HubTrustStateRepositoryError("Hub trust state was initialized concurrently with a different trust root.");
    }
    store.add(candidate);
    await done;
    return candidate;
  }

  async getState(): Promise<HubTrustStateV1 | null> {
    const database = await this.open();
    const transaction = database.transaction(DEVICE_KEYS_STORE, "readonly");
    const done = transactionDone(transaction);
    const value = await requestResult(transaction.objectStore(DEVICE_KEYS_STORE).get(TRUST_STATE_ID) as IDBRequest<unknown>);
    await done;
    return value === undefined ? null : this.verifyState(value);
  }

  async stageVerifiedRotation(rotation: VerifiedHubTrustAnchorRotation): Promise<HubTrustStateV1> {
    if (!isVerifiedHubTrustAnchorRotation(rotation)) {
      throw new HubTrustStateRepositoryError("Rotation has no in-memory cryptographic verification proof.");
    }
    const snapshot = await this.getState();
    if (!snapshot) throw new HubTrustStateRepositoryError("Hub trust state is not initialized; fail closed.");
    const staged: StagedHubTrustRotationRecord = {
      sequence: rotation.sequence,
      previousKeyId: rotation.previousKeyId,
      previousFingerprintSha256: rotation.previousFingerprintSha256,
      next: keyRecord(rotation.nextAnchor, rotation.sequence, rotation.activateAt),
      activateAt: rotation.activateAt,
      retirePreviousAt: rotation.retirePreviousAt,
      issuedAt: rotation.issuedAt
    };
    if (snapshot.staged) {
      if (JSON.stringify(snapshot.staged) === JSON.stringify(staged)) return snapshot;
      throw new HubTrustStateRepositoryError("A different Hub rotation is already staged; manual trust review is required.");
    }
    if (rotation.sequence !== snapshot.highestSequence + 1 ||
        rotation.previousKeyId !== snapshot.active.manifest.keyId ||
        rotation.previousFingerprintSha256 !== snapshot.active.fingerprintSha256 ||
        snapshot.active.revokedAt !== null) {
      throw new HubTrustStateRepositoryError("Rotation does not extend the current non-revoked trust state; rollback rejected.");
    }
    const next: HubTrustStateV1 = {
      ...snapshot,
      stateVersion: snapshot.stateVersion + 1,
      highestSequence: rotation.sequence,
      staged
    };
    await this.compareAndWrite(snapshot, next);
    return next;
  }

  async activateDueRotation(now: Date = new Date()): Promise<HubTrustStateV1> {
    if (!Number.isFinite(now.getTime())) throw new HubTrustStateRepositoryError("Activation time is invalid.");
    const snapshot = await this.getState();
    if (!snapshot) throw new HubTrustStateRepositoryError("Hub trust state is not initialized; fail closed.");
    if (!snapshot.staged || now.getTime() < Date.parse(snapshot.staged.activateAt)) return snapshot;
    if (snapshot.active.revokedAt !== null) throw new HubTrustStateRepositoryError("Revoked Hub key cannot authorize rotation activation.");
    const nextAnchor = await verifyBundledHubTrustAnchor(
      snapshot.staged.next.manifest,
      snapshot.staged.next.fingerprintSha256,
      now
    );
    const history = [
      ...snapshot.history,
      {
        ...snapshot.active,
        retiredAt: snapshot.staged.retirePreviousAt
      }
    ];
    const next: HubTrustStateV1 = {
      ...snapshot,
      stateVersion: snapshot.stateVersion + 1,
      active: keyRecord(nextAnchor, snapshot.staged.sequence, snapshot.staged.activateAt),
      staged: null,
      history
    };
    await this.compareAndWrite(snapshot, next);
    return next;
  }

  async getActiveAnchor(now: Date = new Date()): Promise<VerifiedHubTrustAnchor> {
    let state = await this.getState();
    if (!state) throw new HubTrustStateRepositoryError("Hub trust state is not initialized; fail closed.");
    if (state.staged && now.getTime() >= Date.parse(state.staged.activateAt)) {
      state = await this.activateDueRotation(now);
    }
    if (state.staged && now.getTime() >= Date.parse(state.staged.retirePreviousAt)) {
      throw new HubTrustStateRepositoryError("Previous Hub key passed its retirement cutoff before successor activation; trust is blocked.");
    }
    if (state.active.revokedAt !== null) throw new HubTrustStateRepositoryError("Active Hub trust key is revoked.");
    try {
      return await verifyBundledHubTrustAnchor(state.active.manifest, state.active.fingerprintSha256, now);
    } catch {
      throw new HubTrustStateRepositoryError("Active Hub trust anchor is expired, corrupt or invalid; trust is blocked.");
    }
  }

  async getAnchorForHistoricalReceipt(keyId: string, issuedAt: string): Promise<VerifiedHubTrustAnchor> {
    if (!UUID_V4.test(keyId) || !canonicalTimestamp(issuedAt)) {
      throw new HubTrustStateRepositoryError("Historical receipt key ID or timestamp is malformed.");
    }
    const state = await this.getState();
    if (!state) throw new HubTrustStateRepositoryError("Hub trust state is not initialized; fail closed.");
    const record = [state.active, ...state.history].find(item => item.manifest.keyId === keyId);
    const stagedRetirementCutoff = state.staged &&
      state.staged.previousKeyId === keyId
      ? state.staged.retirePreviousAt
      : null;
    if (!record || record.revokedAt !== null ||
        Date.parse(issuedAt) < Date.parse(record.activatedAt) ||
        Date.parse(issuedAt) < Date.parse(record.manifest.notBefore) ||
        Date.parse(issuedAt) >= Date.parse(record.manifest.notAfter) ||
        (record.retiredAt !== null && Date.parse(issuedAt) >= Date.parse(record.retiredAt)) ||
        (stagedRetirementCutoff !== null && Date.parse(issuedAt) >= Date.parse(stagedRetirementCutoff))) {
      throw new HubTrustStateRepositoryError("No eligible non-revoked historical Hub key exists for this receipt.");
    }
    try {
      return await verifyBundledHubTrustAnchor(record.manifest, record.fingerprintSha256, new Date(issuedAt));
    } catch {
      throw new HubTrustStateRepositoryError("Historical Hub trust anchor failed integrity verification.");
    }
  }

  close(): void {
    void this.databasePromise?.then(database => database.close());
    this.databasePromise = undefined;
  }

  private async verifyState(value: unknown): Promise<HubTrustStateV1> {
    const state = validateStateShape(value);
    const records = [state.active, ...state.history, ...(state.staged ? [state.staged.next] : [])];
    for (const record of records) {
      try {
        await verifyBundledHubTrustAnchor(
          record.manifest,
          record.fingerprintSha256,
          new Date(record.manifest.notBefore)
        );
      } catch {
        throw new HubTrustStateRepositoryError("Persisted Hub trust history failed fingerprint verification; trust is blocked.");
      }
    }
    return state;
  }

  private async compareAndWrite(previous: HubTrustStateV1, next: HubTrustStateV1): Promise<void> {
    const database = await this.open();
    const transaction = database.transaction(DEVICE_KEYS_STORE, "readwrite");
    const done = transactionDone(transaction);
    const store = transaction.objectStore(DEVICE_KEYS_STORE);
    const currentValue = await requestResult(store.get(TRUST_STATE_ID) as IDBRequest<unknown>);
    const current = validateStateShape(currentValue);
    if (current.stateVersion !== previous.stateVersion ||
        JSON.stringify(current) !== JSON.stringify(previous)) {
      transaction.abort();
      await done.catch(() => undefined);
      throw new HubTrustStateRepositoryError("Hub trust state changed concurrently; retry from the latest state.");
    }
    store.put(next);
    await done;
  }

  private open(): Promise<IDBDatabase> {
    if (!this.factory) return Promise.reject(new HubTrustStateRepositoryError("IndexedDB is unavailable."));
    if (this.databasePromise) return this.databasePromise;
    this.databasePromise = new Promise((resolve, reject) => {
      const request = this.factory!.open(this.databaseName, DATABASE_VERSION);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(DEVICE_KEYS_STORE)) {
          request.result.createObjectStore(DEVICE_KEYS_STORE, { keyPath: "id" });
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
        reject(request.error ?? new HubTrustStateRepositoryError("Cannot open Hub trust database."));
      };
      request.onblocked = () => {
        this.databasePromise = undefined;
        reject(new HubTrustStateRepositoryError("Another tab is blocking the IndexedDB upgrade."));
      };
    });
    return this.databasePromise;
  }
}
