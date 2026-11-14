import { loadXlsxWorkbook } from "./workbookIO";
import {
    buildWorkbookWorksheetData,
    type WorkbookArchiveRecord,
    type WorkbookImportReceipt,
    type WorkbookWorksheetDataRecord
} from "./workbookArchiveStore";
import {
    createWorkbookArchiveVault,
    WorkbookArchiveSession,
    type WorkbookArchiveVaultCredentials
} from "./workbookArchiveSession";

const DATABASE_NAME = "mysticos-excel-center";
const DATABASE_VERSION = 2;
const LEGACY_WORKBOOK_STORE = "workbook-archives";
const LEGACY_WORKSHEET_STORE = "worksheet-data";
const VAULT_STORE = "vault-meta";
const ENCRYPTED_ARCHIVE_STORE = "encrypted-workbook-archives";
const ENCRYPTED_WORKSHEET_STORE = "encrypted-worksheet-data";
const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

interface EncryptedRecord {
    readonly id: string;
    readonly ownerWorkbookId: string;
    readonly archiveId: string;
    readonly format: "mysticos-excel-session-record";
    readonly version: 1;
    readonly ivBase64: string;
    readonly ciphertextBase64: string;
}

interface StoredVault {
    readonly id: "primary";
    readonly credentials: WorkbookArchiveVaultCredentials;
    readonly createdAt: string;
}

interface ArchivePayload {
    readonly kind: "workbook-archive";
    readonly record: Omit<WorkbookArchiveRecord, "bytes">;
    readonly bytesBase64: string;
}

interface WorksheetPayload {
    readonly kind: "worksheet-data";
    readonly record: WorkbookWorksheetDataRecord;
}

export interface SecureWorkbookArchiveStoreOptions {
    readonly indexedDBFactory?: IDBFactory;
    readonly databaseName?: string;
    readonly createId?: () => string;
    readonly now?: () => Date;
    readonly session?: WorkbookArchiveSession;
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
    return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error ?? new Error("Secure workbook storage request failed."));
    });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
    return new Promise((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onabort = () => reject(transaction.error ?? new Error("Secure workbook storage transaction aborted."));
        transaction.onerror = () => reject(transaction.error ?? new Error("Secure workbook storage transaction failed."));
    });
}

function secureId(): string {
    if (!globalThis.crypto?.randomUUID) throw new Error("Secure random ID generation is unavailable.");
    return globalThis.crypto.randomUUID();
}

function toBase64(bytes: Uint8Array): string {
    let binary = "";
    for (let index = 0; index < bytes.length; index += 0x8000) {
        binary += String.fromCharCode(...bytes.subarray(index, Math.min(index + 0x8000, bytes.length)));
    }
    return btoa(binary);
}

function fromBase64(value: string): Uint8Array {
    if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value)) {
        throw new Error("Encrypted archive payload contains malformed base64.");
    }
    const binary = atob(value);
    const result = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) result[index] = binary.charCodeAt(index);
    return result;
}

function encodeValue(value: unknown): unknown {
    if (value instanceof Date) {
    if (!Number.isFinite(value.getTime())) {
        return { __mysticosType: "InvalidDate" };
    }

    return {
        __mysticosType: "Date",
        value: value.toISOString()
    };
}
    if (value instanceof Uint8Array) return { __mysticosType: "Uint8Array", value: toBase64(value) };
    if (Array.isArray(value)) return value.map(encodeValue);
    if (value && typeof value === "object") {
        return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, encodeValue(item)]));
    }
    return value;
}

function decodeValue(value: unknown): unknown {
    if (Array.isArray(value)) return value.map(decodeValue);
    if (value && typeof value === "object") {
        const item = value as Record<string, unknown>;
       if (item.__mysticosType === "InvalidDate") return new Date(Number.NaN);

if (item.__mysticosType === "Date" && typeof item.value === "string") {
    const date = new Date(item.value);
    if (!Number.isFinite(date.getTime())) return new Date(Number.NaN);
    return date;
}
        if (item.__mysticosType === "Uint8Array" && typeof item.value === "string") return fromBase64(item.value);
        return Object.fromEntries(Object.entries(item).map(([key, child]) => [key, decodeValue(child)]));
    }
    return value;
}

function serialize(value: unknown): Uint8Array {
    return new TextEncoder().encode(JSON.stringify(encodeValue(value)));
}

function deserialize<T>(bytes: Uint8Array): T {
    return decodeValue(JSON.parse(new TextDecoder().decode(bytes))) as T;
}

function copyBytes(bytes: Uint8Array): ArrayBuffer {
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    return copy.buffer;
}

function bytesEqual(left: Uint8Array, right: Uint8Array): boolean {
    if (left.byteLength !== right.byteLength) return false;
    for (let index = 0; index < left.byteLength; index += 1) {
        if (left[index] !== right[index]) return false;
    }
    return true;
}

function receiptFromArchive(record: WorkbookArchiveRecord): WorkbookImportReceipt {
    return {
        workbookId: record.id,
        fileName: record.fileName,
        sheetCount: record.sheetCount,
        rowCount: record.rowCount,
        cellCount: record.cellCount,
        importedAt: record.importedAt
    };
}

/**
 * Encrypted v2 store. The v1 object stores are intentionally retained and read
 * only by migrateLegacyArchives(); successful migration never deletes legacy data.
 */
export class SecureWorkbookArchiveStore {
    private readonly factory: IDBFactory | undefined;
    private readonly databaseName: string;
    private readonly createId: () => string;
    private readonly now: () => Date;
    private readonly session: WorkbookArchiveSession;
    private databasePromise: Promise<IDBDatabase> | undefined;

    constructor(options: SecureWorkbookArchiveStoreOptions = {}) {
        this.factory = options.indexedDBFactory ?? globalThis.indexedDB;
        this.databaseName = options.databaseName ?? DATABASE_NAME;
        this.createId = options.createId ?? secureId;
        this.now = options.now ?? (() => new Date());
        this.session = options.session ?? new WorkbookArchiveSession();
    }

    get isUnlocked(): boolean {
        return this.session.isUnlocked;
    }

    async hasVault(): Promise<boolean> {
        const database = await this.open();
        const transaction = database.transaction(VAULT_STORE, "readonly");
        const done = transactionDone(transaction);
        const value = await requestResult(transaction.objectStore(VAULT_STORE).get("primary"));
        await done;
        return value !== undefined;
    }

    async initializeVault(passphrase: string): Promise<void> {
        const credentials = await createWorkbookArchiveVault(passphrase);
        const database = await this.open();
        const transaction = database.transaction(VAULT_STORE, "readwrite");
        const done = transactionDone(transaction);
        try {
            transaction.objectStore(VAULT_STORE).add({
                id: "primary",
                credentials,
                createdAt: this.now().toISOString()
            } satisfies StoredVault);
            await done;
        } catch (error) {
            try { transaction.abort(); } catch { /* transaction may already be inactive */ }
            await done.catch(() => undefined);
            throw new Error("Excel Center vault already exists or could not be initialized.", { cause: error });
        }
        await this.session.unlock(passphrase, credentials);
    }

    async unlock(passphrase: string): Promise<void> {
        await this.session.unlock(passphrase, await this.readCredentials());
    }

    lock(): void {
        this.session.lock();
    }

    async importWorkbook(fileName: string, bytes: Uint8Array): Promise<WorkbookImportReceipt> {
        this.requireUnlocked();
        if (!fileName.trim()) throw new Error("A workbook file name is required.");
        if (bytes.byteLength === 0) throw new Error("The selected workbook is empty.");
        const workbook = await loadXlsxWorkbook(bytes);
        if (workbook.worksheets.length === 0) throw new Error("The selected workbook contains no worksheets.");

        const workbookId = this.createId();
        const importedAt = this.now().toISOString();
        const worksheets = buildWorkbookWorksheetData(workbookId, workbook);
        const rowCount = worksheets.reduce((total, item) => total + item.rowCount, 0);
        const cellCount = worksheets.reduce((total, item) => total + item.cellCount, 0);
        const archive: WorkbookArchiveRecord = {
            id: workbookId,
            schemaVersion: 1,
            fileName,
            mimeType: XLSX_MIME,
            byteLength: bytes.byteLength,
            importedAt,
            sheetCount: worksheets.length,
            rowCount,
            cellCount,
            bytes: copyBytes(bytes)
        };
        const archivePayload: ArchivePayload = {
            kind: "workbook-archive",
            record: {
                id: archive.id,
                schemaVersion: archive.schemaVersion,
                fileName: archive.fileName,
                mimeType: archive.mimeType,
                byteLength: archive.byteLength,
                importedAt: archive.importedAt,
                sheetCount: archive.sheetCount,
                rowCount: archive.rowCount,
                cellCount: archive.cellCount
            },
            bytesBase64: toBase64(bytes)
        };
        const encryptedArchive = await this.encryptRecord(workbookId, serialize(archivePayload));
        const encryptedSheets = await Promise.all(worksheets.map(async worksheet =>
            this.encryptRecord(`${workbookId}:sheet:${worksheet.worksheetId}`, serialize({
                kind: "worksheet-data",
                record: worksheet
            } satisfies WorksheetPayload))
        ));

        const database = await this.open();
        const transaction = database.transaction([ENCRYPTED_ARCHIVE_STORE, ENCRYPTED_WORKSHEET_STORE], "readwrite");
        const done = transactionDone(transaction);
        try {
            transaction.objectStore(ENCRYPTED_ARCHIVE_STORE).add(encryptedArchive);
            const store = transaction.objectStore(ENCRYPTED_WORKSHEET_STORE);
            for (const record of encryptedSheets) store.add(record);
            await done;
        } catch (error) {
            try { transaction.abort(); } catch { /* transaction may already be inactive */ }
            await done.catch(() => undefined);
            throw new Error(
                `Encrypted workbook archive was not committed: ${error instanceof Error ? error.message : String(error)}`,
                { cause: error }
            );
        }
        return receiptFromArchive(archive);
    }

    async listWorkbooks(): Promise<WorkbookImportReceipt[]> {
        this.requireUnlocked();
        const database = await this.open();
        const transaction = database.transaction(ENCRYPTED_ARCHIVE_STORE, "readonly");
        const done = transactionDone(transaction);
        const records = await requestResult(transaction.objectStore(ENCRYPTED_ARCHIVE_STORE).getAll()) as EncryptedRecord[];
        await done;
        const archives = await Promise.all(records.map(record => this.decryptArchive(record)));
        return archives.sort((a, b) => b.importedAt.localeCompare(a.importedAt)).map(receiptFromArchive);
    }

    async getWorkbookArchive(workbookId: string): Promise<WorkbookArchiveRecord | null> {
        this.requireUnlocked();
        const database = await this.open();
        const transaction = database.transaction(ENCRYPTED_ARCHIVE_STORE, "readonly");
        const done = transactionDone(transaction);
        const record = await requestResult(transaction.objectStore(ENCRYPTED_ARCHIVE_STORE).get(workbookId)) as EncryptedRecord | undefined;
        await done;
        return record ? this.decryptArchive(record) : null;
    }

    async getWorksheetData(workbookId: string): Promise<WorkbookWorksheetDataRecord[]> {
        this.requireUnlocked();
        const database = await this.open();
        const transaction = database.transaction(ENCRYPTED_WORKSHEET_STORE, "readonly");
        const done = transactionDone(transaction);
        const records = await requestResult(transaction.objectStore(ENCRYPTED_WORKSHEET_STORE).getAll()) as EncryptedRecord[];
        await done;
        const matching = records.filter(record => record.ownerWorkbookId === workbookId);
        const values = await Promise.all(matching.map(async record => {
            const payload = deserialize<WorksheetPayload>(await this.session.decrypt(record));
            if (payload.kind !== "worksheet-data" || payload.record.workbookId !== workbookId) {
                throw new Error("Encrypted worksheet payload identity validation failed.");
            }
            return payload.record;
        }));
        return values.sort((a, b) => a.position - b.position);
    }

    /**
     * Idempotently encrypts each v1 archive and its worksheet rows. Legacy
     * records remain untouched; an archive is considered migrated only after
     * encrypted bytes and all its worksheet records are committed together.
     */
    async migrateLegacyArchives(): Promise<{ migrated: number; alreadyMigrated: number }> {
        this.requireUnlocked();
        const database = await this.open();
        const read = database.transaction([LEGACY_WORKBOOK_STORE, LEGACY_WORKSHEET_STORE, ENCRYPTED_ARCHIVE_STORE], "readonly");
        const readDone = transactionDone(read);
        const archiveRequest = read.objectStore(LEGACY_WORKBOOK_STORE).getAll();
        const worksheetRequest = read.objectStore(LEGACY_WORKSHEET_STORE).getAll();
        const encryptedKeyRequest = read.objectStore(ENCRYPTED_ARCHIVE_STORE).getAllKeys();
        const [legacyArchives, legacySheets, encryptedIds] = await Promise.all([
            requestResult(archiveRequest),
            requestResult(worksheetRequest),
            requestResult(encryptedKeyRequest)
        ]) as [WorkbookArchiveRecord[], WorkbookWorksheetDataRecord[], IDBValidKey[]];
        await readDone;
        const migratedIds = new Set(encryptedIds.filter((key): key is string => typeof key === "string"));
        let migrated = 0;
        let alreadyMigrated = 0;

        for (const legacy of legacyArchives) {
            if (!(legacy.bytes instanceof ArrayBuffer) || legacy.bytes.byteLength !== legacy.byteLength) {
                throw new Error(`Legacy archive ${legacy.id} failed byte-integrity validation; migration stopped.`);
            }
            const worksheets = legacySheets.filter(item => item.workbookId === legacy.id);
            if (worksheets.length !== legacy.sheetCount) {
                throw new Error(`Legacy archive ${legacy.id} has incomplete worksheet records; migration stopped.`);
            }
            if (migratedIds.has(legacy.id)) {
                await this.verifyMigratedLegacyArchive(legacy, worksheets);
                alreadyMigrated += 1;
                continue;
            }
            const payload: ArchivePayload = {
                kind: "workbook-archive",
                record: {
                    id: legacy.id,
                    schemaVersion: legacy.schemaVersion,
                    fileName: legacy.fileName,
                    mimeType: legacy.mimeType,
                    byteLength: legacy.byteLength,
                    importedAt: legacy.importedAt,
                    sheetCount: legacy.sheetCount,
                    rowCount: legacy.rowCount,
                    cellCount: legacy.cellCount
                },
                bytesBase64: toBase64(new Uint8Array(legacy.bytes))
            };
            const encryptedArchive = await this.encryptRecord(legacy.id, serialize(payload));
            const encryptedSheets = await Promise.all(worksheets.map(async worksheet =>
                this.encryptRecord(`${legacy.id}:sheet:${worksheet.worksheetId}`, serialize({
                    kind: "worksheet-data",
                    record: worksheet
                } satisfies WorksheetPayload))
            ));

            const write = database.transaction([ENCRYPTED_ARCHIVE_STORE, ENCRYPTED_WORKSHEET_STORE], "readwrite");
            const writeDone = transactionDone(write);
            try {
                write.objectStore(ENCRYPTED_ARCHIVE_STORE).add(encryptedArchive);
                const sheetStore = write.objectStore(ENCRYPTED_WORKSHEET_STORE);
                for (const record of encryptedSheets) sheetStore.put(record);
                await writeDone;
            } catch (error) {
                try { write.abort(); } catch { /* transaction may already be inactive */ }
                await writeDone.catch(() => undefined);
                throw new Error(`Migration of workbook ${legacy.id} failed; legacy data was retained.`, { cause: error });
            }

            await this.verifyMigratedLegacyArchive(legacy, worksheets);
            migrated += 1;
        }
        return { migrated, alreadyMigrated };
    }

    close(): void {
        this.session.lock();
        void this.databasePromise?.then(database => database.close());
        this.databasePromise = undefined;
    }

    private async verifyMigratedLegacyArchive(
        legacy: WorkbookArchiveRecord,
        expectedWorksheets: WorkbookWorksheetDataRecord[]
    ): Promise<void> {
        const verified = await this.getWorkbookArchive(legacy.id);
        const expectedBytes = new Uint8Array(legacy.bytes);
        const actualBytes = verified ? new Uint8Array(verified.bytes) : new Uint8Array();
        if (!verified || verified.byteLength !== legacy.byteLength || !bytesEqual(actualBytes, expectedBytes)) {
            throw new Error(`Migrated workbook ${legacy.id} failed read-back verification; legacy data was retained.`);
        }

        const verifiedWorksheets = await this.getWorksheetData(legacy.id);
        const expected = [...expectedWorksheets].sort((left, right) => left.position - right.position);
        if (verifiedWorksheets.length !== expected.length ||
            verifiedWorksheets.some((worksheet, index) =>
                !bytesEqual(serialize(worksheet), serialize(expected[index]))
            )) {
            throw new Error(`Migrated worksheet verification failed for ${legacy.id}; legacy data was retained.`);
        }
    }

    private requireUnlocked(): void {
        if (!this.session.isUnlocked) throw new Error("Excel Center vault is locked. Unlock it before accessing archives.");
    }

    private async encryptRecord(id: string, plaintext: Uint8Array): Promise<EncryptedRecord> {
        const encrypted = await this.session.encrypt(id, plaintext);
        return { id, ownerWorkbookId: id.split(":sheet:")[0], ...encrypted };
    }

    private async decryptArchive(record: EncryptedRecord): Promise<WorkbookArchiveRecord> {
        const payload = deserialize<ArchivePayload>(await this.session.decrypt(record));
        if (payload.kind !== "workbook-archive" || payload.record.id !== record.ownerWorkbookId) {
            throw new Error("Encrypted workbook archive identity validation failed.");
        }
        const bytes = fromBase64(payload.bytesBase64);
        if (bytes.byteLength !== payload.record.byteLength) {
            throw new Error("Encrypted workbook archive byte-length validation failed.");
        }
        return { ...payload.record, bytes: copyBytes(bytes) };
    }

    private async readCredentials(): Promise<WorkbookArchiveVaultCredentials> {
        const database = await this.open();
        const transaction = database.transaction(VAULT_STORE, "readonly");
        const done = transactionDone(transaction);
        const value = await requestResult(transaction.objectStore(VAULT_STORE).get("primary")) as StoredVault | undefined;
        await done;
        if (!value?.credentials) throw new Error("Excel Center vault has not been initialized.");
        return value.credentials;
    }

    private open(): Promise<IDBDatabase> {
        if (!this.factory) return Promise.reject(new Error("IndexedDB is unavailable."));
        if (this.databasePromise) return this.databasePromise;
        this.databasePromise = new Promise((resolve, reject) => {
            const request = this.factory!.open(this.databaseName, DATABASE_VERSION);
            request.onupgradeneeded = () => {
                const database = request.result;
                if (!database.objectStoreNames.contains(LEGACY_WORKBOOK_STORE)) {
                    database.createObjectStore(LEGACY_WORKBOOK_STORE, { keyPath: "id" });
                }
                if (!database.objectStoreNames.contains(LEGACY_WORKSHEET_STORE)) {
                    database.createObjectStore(LEGACY_WORKSHEET_STORE, { keyPath: ["workbookId", "worksheetId"] });
                }
                if (!database.objectStoreNames.contains(VAULT_STORE)) database.createObjectStore(VAULT_STORE, { keyPath: "id" });
                if (!database.objectStoreNames.contains(ENCRYPTED_ARCHIVE_STORE)) database.createObjectStore(ENCRYPTED_ARCHIVE_STORE, { keyPath: "id" });
                if (!database.objectStoreNames.contains(ENCRYPTED_WORKSHEET_STORE)) database.createObjectStore(ENCRYPTED_WORKSHEET_STORE, { keyPath: "id" });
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
                reject(request.error ?? new Error("Unable to open secure Excel Center storage."));
            };
            request.onblocked = () => {
                this.databasePromise = undefined;
                reject(new Error("Secure Excel Center storage upgrade is blocked by another open connection."));
            };
        });
        return this.databasePromise;
    }
}

export const secureWorkbookArchiveStore = new SecureWorkbookArchiveStore();
