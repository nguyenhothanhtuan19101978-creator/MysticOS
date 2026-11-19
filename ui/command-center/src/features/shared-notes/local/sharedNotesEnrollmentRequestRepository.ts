const DATABASE_NAME = "mysticos-shared-notes";
const DATABASE_VERSION = 9;
const STORE = "deviceKeys";
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SHA256 = /^[0-9a-f]{64}$/;

export type EnrollmentRequestKind = "bootstrap" | "pair";
export type EnrollmentRequestState =
  | "prepared" | "outcome-unknown" | "pending" | "cancel-requested"
  | "cancelled" | "rejected" | "expired";

export interface EnrollmentRequestRecord {
  readonly id: string;
  readonly recordKind: "enrollment-request";
  readonly schemaVersion: 1;
  readonly requestId: string;
  readonly requestHash: string;
  readonly kind: EnrollmentRequestKind;
  readonly state: EnrollmentRequestState;
  readonly localDeviceId: string;
  readonly signingKeyId: string;
  readonly ecdhKeyId: string;
  readonly hubDeviceId: string | null;
  readonly workspaceId: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface PrepareEnrollmentRequestInput {
  readonly requestId: string;
  /** SHA-256 of the canonical proof string; it excludes the randomized ECDSA signature and contains only a hash of the capability. */
  readonly requestHash: string;
  readonly kind: EnrollmentRequestKind;
}

export class EnrollmentRequestRepositoryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EnrollmentRequestRepositoryError";
  }
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB request failed."));
  });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error("Enrollment request transaction aborted."));
    transaction.onerror = () => reject(transaction.error ?? new Error("Enrollment request transaction failed."));
  });
}

function validateRecord(value: unknown): EnrollmentRequestRecord {
  if (!value || typeof value !== "object") throw new EnrollmentRequestRepositoryError("Enrollment request record is malformed.");
  const item = value as Partial<EnrollmentRequestRecord>;
  const states: EnrollmentRequestState[] = [
    "prepared", "outcome-unknown", "pending", "cancel-requested", "cancelled", "rejected", "expired"
  ];
  if (item.recordKind !== "enrollment-request" || item.schemaVersion !== 1 ||
      typeof item.requestId !== "string" || !UUID_V4.test(item.requestId) ||
      item.id !== `enrollment-request:${item.requestId}` ||
      typeof item.requestHash !== "string" || !SHA256.test(item.requestHash) ||
      (item.kind !== "bootstrap" && item.kind !== "pair") ||
      !states.includes(item.state as EnrollmentRequestState) ||
      typeof item.localDeviceId !== "string" || !UUID_V4.test(item.localDeviceId) ||
      typeof item.signingKeyId !== "string" || !UUID_V4.test(item.signingKeyId) ||
      typeof item.ecdhKeyId !== "string" || !UUID_V4.test(item.ecdhKeyId) ||
      !(item.hubDeviceId === null || (typeof item.hubDeviceId === "string" && UUID_V4.test(item.hubDeviceId))) ||
      !(item.workspaceId === null || (typeof item.workspaceId === "string" && UUID_V4.test(item.workspaceId))) ||
      typeof item.createdAt !== "string" || Number.isNaN(Date.parse(item.createdAt)) ||
      typeof item.updatedAt !== "string" || Number.isNaN(Date.parse(item.updatedAt)) ||
      ((item.state === "pending") && (!item.hubDeviceId || !item.workspaceId)) ||
      ((item.state === "prepared" || item.state === "outcome-unknown") && (item.hubDeviceId !== null || item.workspaceId !== null)) ||
      (item.state === "cancel-requested" && ((item.hubDeviceId === null) !== (item.workspaceId === null)))) {
    throw new EnrollmentRequestRepositoryError("Enrollment request record failed schema validation.");
  }
  return item as EnrollmentRequestRecord;
}

const ACTIVE = new Set<EnrollmentRequestState>(["prepared", "outcome-unknown", "pending", "cancel-requested"]);

export class SharedNotesEnrollmentRequestRepository {
  private readonly factory: IDBFactory | undefined;
  private readonly databaseName: string;
  private databasePromise: Promise<IDBDatabase> | undefined;

  constructor(options: { indexedDBFactory?: IDBFactory; databaseName?: string } = {}) {
    this.factory = options.indexedDBFactory ?? globalThis.indexedDB;
    this.databaseName = options.databaseName ?? DATABASE_NAME;
  }

  async prepare(input: PrepareEnrollmentRequestInput): Promise<EnrollmentRequestRecord> {
    if (!input || !UUID_V4.test(input.requestId) || !SHA256.test(input.requestHash) ||
        (input.kind !== "bootstrap" && input.kind !== "pair")) {
      throw new EnrollmentRequestRepositoryError("Enrollment request metadata is invalid.");
    }
    const db = await this.open();
    const tx = db.transaction(STORE, "readwrite");
    const done = transactionDone(tx);
    const store = tx.objectStore(STORE);
    try {
      const [identityValue, signingValue, ecdhValue, allValues] = await Promise.all([
        requestResult(store.get("local-device-identity") as IDBRequest<unknown>),
        requestResult(store.get("device-request-signing") as IDBRequest<{ keyId?: unknown } | undefined>),
        requestResult(store.get("device-key-agreement") as IDBRequest<{ keyId?: unknown } | undefined>),
        requestResult(store.getAll() as IDBRequest<unknown[]>)
      ]);
      if (!identityValue || !signingValue || !ecdhValue) throw new EnrollmentRequestRepositoryError("Local identity or device keys are missing.");
      const identity = identityValue as { localDeviceId?: unknown; signingKeyId?: unknown; ecdhKeyId?: unknown; enrollmentState?: unknown };
      if ((identity.enrollmentState !== "unpaired" && identity.enrollmentState !== "pending") ||
          typeof identity.localDeviceId !== "string" || !UUID_V4.test(identity.localDeviceId) ||
          identity.signingKeyId !== signingValue.keyId || identity.ecdhKeyId !== ecdhValue.keyId ||
          typeof signingValue.keyId !== "string" || typeof ecdhValue.keyId !== "string") {
        throw new EnrollmentRequestRepositoryError("Only a valid unpaired identity with matching local keys can prepare enrollment.");
      }
      const existing = allValues.find(value => Boolean(value && typeof value === "object" &&
        (value as { id?: unknown }).id === `enrollment-request:${input.requestId}`));
      if (existing) {
        const record = validateRecord(existing);
        if (record.requestHash !== input.requestHash || record.kind !== input.kind ||
            record.localDeviceId !== identity.localDeviceId ||
            record.signingKeyId !== identity.signingKeyId || record.ecdhKeyId !== identity.ecdhKeyId) {
          throw new EnrollmentRequestRepositoryError("Request ID was reused with different request content.");
        }
        await done;
        return record;
      }
      if (identity.enrollmentState !== "unpaired") {
        throw new EnrollmentRequestRepositoryError("A new enrollment request requires an unpaired local identity.");
      }
      const requestRecords = allValues
        .filter(value => Boolean(value && typeof value === "object" &&
          (value as { recordKind?: unknown }).recordKind === "enrollment-request"))
        .map(value => validateRecord(value));
      const active = requestRecords.find(record =>
        record.localDeviceId === identity.localDeviceId && ACTIVE.has(record.state));
      if (active) throw new EnrollmentRequestRepositoryError("This local device already has an unresolved enrollment request.");
      const now = new Date().toISOString();
      const record: EnrollmentRequestRecord = {
        id: `enrollment-request:${input.requestId}`,
        recordKind: "enrollment-request",
        schemaVersion: 1,
        requestId: input.requestId,
        requestHash: input.requestHash,
        kind: input.kind,
        state: "prepared",
        localDeviceId: identity.localDeviceId,
        signingKeyId: signingValue.keyId as string,
        ecdhKeyId: ecdhValue.keyId as string,
        hubDeviceId: null,
        workspaceId: null,
        createdAt: now,
        updatedAt: now
      };
      store.add(record);
      await done;
      return record;
    } catch (error) {
      try { tx.abort(); } catch { /* transaction already completed */ }
      await done.catch(() => undefined);
      throw error;
    }
  }

  async get(requestId: string): Promise<EnrollmentRequestRecord | null> {
    if (!UUID_V4.test(requestId)) throw new EnrollmentRequestRepositoryError("Request ID is invalid.");
    const db = await this.open();
    const tx = db.transaction(STORE, "readonly");
    const done = transactionDone(tx);
    const value = await requestResult(tx.objectStore(STORE).get(`enrollment-request:${requestId}`) as IDBRequest<unknown>);
    await done;
    return value ? validateRecord(value) : null;
  }

  async assertExactRetry(requestId: string, requestHash: string): Promise<EnrollmentRequestRecord> {
    if (!SHA256.test(requestHash)) throw new EnrollmentRequestRepositoryError("Retry request hash is invalid.");
    const record = await this.get(requestId);
    if (!record || record.requestHash !== requestHash || !ACTIVE.has(record.state)) {
      throw new EnrollmentRequestRepositoryError("Only the exact original unresolved request may be retried.");
    }
    return record;
  }

  async markOutcomeUnknown(requestId: string, requestHash: string): Promise<EnrollmentRequestRecord> {
    return this.transition(requestId, requestHash, ["prepared", "outcome-unknown"], "outcome-unknown");
  }

  async recordPending(
    requestId: string,
    requestHash: string,
    hubDeviceId: string,
    workspaceId: string
  ): Promise<EnrollmentRequestRecord> {
    if (!UUID_V4.test(hubDeviceId) || !UUID_V4.test(workspaceId)) {
      throw new EnrollmentRequestRepositoryError("Hub pending identity is malformed.");
    }
    const db = await this.open();
    const tx = db.transaction(STORE, "readwrite");
    const done = transactionDone(tx);
    const store = tx.objectStore(STORE);
    try {
      const [requestValue, identityValue, signingValue, ecdhValue] = await Promise.all([
        requestResult(store.get(`enrollment-request:${requestId}`) as IDBRequest<unknown>),
        requestResult(store.get("local-device-identity") as IDBRequest<unknown>),
        requestResult(store.get("device-request-signing") as IDBRequest<{ keyId?: unknown } | undefined>),
        requestResult(store.get("device-key-agreement") as IDBRequest<{ keyId?: unknown } | undefined>)
      ]);
      const record = validateRecord(requestValue);
      if (record.requestHash !== requestHash || !["prepared", "outcome-unknown", "pending", "cancel-requested"].includes(record.state)) {
        throw new EnrollmentRequestRepositoryError("Pending response does not match an active exact enrollment request.");
      }
      if (!identityValue || typeof identityValue !== "object") throw new EnrollmentRequestRepositoryError("Local identity is missing.");
      const identity = identityValue as Record<string, unknown>;
      if (!signingValue || !ecdhValue ||
          signingValue.keyId !== record.signingKeyId || ecdhValue.keyId !== record.ecdhKeyId ||
          identity.localDeviceId !== record.localDeviceId ||
          identity.signingKeyId !== record.signingKeyId || identity.ecdhKeyId !== record.ecdhKeyId ||
          (identity.enrollmentState !== "unpaired" && identity.enrollmentState !== "pending") ||
          (identity.enrollmentState === "pending" &&
            (identity.hubDeviceId !== hubDeviceId || identity.workspaceId !== workspaceId))) {
        throw new EnrollmentRequestRepositoryError("Hub pending response no longer matches the local identity.");
      }
      const now = new Date().toISOString();
      const updated: EnrollmentRequestRecord = { ...record, state: record.state === "cancel-requested" ? "cancel-requested" : "pending", hubDeviceId, workspaceId, updatedAt: now };
      store.put(updated);
      store.put({ ...identity, enrollmentState: "pending", hubDeviceId, workspaceId, updatedAt: now });
      await done;
      return updated;
    } catch (error) {
      try { tx.abort(); } catch { /* transaction already completed */ }
      await done.catch(() => undefined);
      throw error;
    }
  }

  async requestCancellation(requestId: string, requestHash: string): Promise<EnrollmentRequestRecord> {
    return this.transition(requestId, requestHash, ["outcome-unknown", "pending", "cancel-requested"], "cancel-requested");
  }

  async recordTerminalStatus(
    requestId: string,
    requestHash: string,
    status: "cancelled" | "rejected" | "expired"
  ): Promise<EnrollmentRequestRecord> {
    const db = await this.open();
    const tx = db.transaction(STORE, "readwrite");
    const done = transactionDone(tx);
    const store = tx.objectStore(STORE);
    try {
      const [requestValue, identityValue] = await Promise.all([
        requestResult(store.get(`enrollment-request:${requestId}`) as IDBRequest<unknown>),
        requestResult(store.get("local-device-identity") as IDBRequest<unknown>)
      ]);
      const record = validateRecord(requestValue);
      if (record.requestHash !== requestHash) throw new EnrollmentRequestRepositoryError("Terminal status does not match the original request.");
      if (record.state === status) { await done; return record; }
      if (!["outcome-unknown", "pending", "cancel-requested"].includes(record.state)) {
        throw new EnrollmentRequestRepositoryError("Enrollment request cannot enter this terminal state.");
      }
      if (!identityValue || typeof identityValue !== "object") throw new EnrollmentRequestRepositoryError("Local identity is missing.");
      const identity = identityValue as Record<string, unknown>;
      const unknownOutcomeWithoutHubIdentity =
        (record.state === "outcome-unknown" || record.state === "cancel-requested") &&
        record.hubDeviceId === null && record.workspaceId === null &&
        identity.enrollmentState === "unpaired" &&
        identity.localDeviceId === record.localDeviceId;
      const confirmedPendingIdentity =
        (record.state === "pending" || record.state === "cancel-requested") &&
        identity.enrollmentState === "pending" &&
        identity.localDeviceId === record.localDeviceId &&
        identity.hubDeviceId === record.hubDeviceId &&
        identity.workspaceId === record.workspaceId;
      if (!unknownOutcomeWithoutHubIdentity && !confirmedPendingIdentity) {
        throw new EnrollmentRequestRepositoryError("Local identity does not match the authenticated Hub terminal status.");
      }
      const now = new Date().toISOString();
      const updated: EnrollmentRequestRecord = { ...record, state: status, updatedAt: now };
      store.put(updated);
      if (confirmedPendingIdentity) {
        store.put({
          ...identity,
          enrollmentState: "unpaired",
          hubDeviceId: null,
          workspaceId: null,
          updatedAt: now
        });
      }
      await done;
      return updated;
    } catch (error) {
      try { tx.abort(); } catch { /* transaction already completed */ }
      await done.catch(() => undefined);
      throw error;
    }
  }

  private async transition(
    requestId: string,
    requestHash: string,
    allowed: EnrollmentRequestState[],
    next: EnrollmentRequestState
  ): Promise<EnrollmentRequestRecord> {
    if (!UUID_V4.test(requestId) || !SHA256.test(requestHash)) throw new EnrollmentRequestRepositoryError("Request identity is invalid.");
    const db = await this.open();
    const tx = db.transaction(STORE, "readwrite");
    const done = transactionDone(tx);
    const store = tx.objectStore(STORE);
    try {
      const value = await requestResult(store.get(`enrollment-request:${requestId}`) as IDBRequest<unknown>);
      const record = validateRecord(value);
      if (record.requestHash !== requestHash || !allowed.includes(record.state)) {
        throw new EnrollmentRequestRepositoryError("Enrollment request transition is stale or does not match the original body.");
      }
      const updated: EnrollmentRequestRecord = { ...record, state: next, updatedAt: new Date().toISOString() };
      store.put(updated);
      await done;
      return updated;
    } catch (error) {
      try { tx.abort(); } catch { /* transaction already completed */ }
      await done.catch(() => undefined);
      throw error;
    }
  }

  close(): void {
    void this.databasePromise?.then(database => database.close());
    this.databasePromise = undefined;
  }

  private open(): Promise<IDBDatabase> {
    if (!this.factory) return Promise.reject(new EnrollmentRequestRepositoryError("IndexedDB is unavailable."));
    if (this.databasePromise) return this.databasePromise;
    this.databasePromise = new Promise((resolve, reject) => {
      const request = this.factory!.open(this.databaseName, DATABASE_VERSION);
      request.onsuccess = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) {
          db.close();
          reject(new EnrollmentRequestRepositoryError("Shared Notes device key store is not initialized."));
          return;
        }
        resolve(db);
      };
      request.onerror = () => reject(request.error ?? new EnrollmentRequestRepositoryError("Cannot open enrollment request database."));
    });
    return this.databasePromise;
  }
}
