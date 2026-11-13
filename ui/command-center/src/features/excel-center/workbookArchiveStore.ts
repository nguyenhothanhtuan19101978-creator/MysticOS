import ExcelJS from "exceljs";
import { loadXlsxWorkbook } from "./workbookIO";

export interface WorkbookWorksheetDataRow {
    readonly rowNumber: number;
    readonly cells: ReadonlyArray<{
        readonly columnNumber: number;
        readonly value: ExcelJS.CellValue;
    }>;
}

export interface WorkbookWorksheetDataRecord {
    readonly workbookId: string;
    readonly worksheetId: number;
    readonly name: string;
    readonly position: number;
    readonly rowCount: number;
    readonly columnCount: number;
    readonly cellCount: number;
    readonly rows: ReadonlyArray<WorkbookWorksheetDataRow>;
}

export interface WorkbookArchiveRecord {
    readonly id: string;
    readonly schemaVersion: 1;
    readonly fileName: string;
    readonly mimeType: string;
    readonly byteLength: number;
    readonly importedAt: string;
    readonly sheetCount: number;
    readonly rowCount: number;
    readonly cellCount: number;
    readonly bytes: ArrayBuffer;
}

export interface WorkbookImportReceipt {
    readonly workbookId: string;
    readonly fileName: string;
    readonly sheetCount: number;
    readonly rowCount: number;
    readonly cellCount: number;
    readonly importedAt: string;
}

export interface IndexedDbWorkbookArchiveStoreOptions {
    readonly indexedDBFactory?: IDBFactory;
    readonly databaseName?: string;
    readonly createId?: () => string;
    readonly now?: () => Date;
}

const DATABASE_NAME = "mysticos-excel-center";
const DATABASE_VERSION = 1;
const WORKBOOK_STORE = "workbook-archives";
const WORKSHEET_STORE = "worksheet-data";
const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
    return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error ?? new Error("Excel Center storage request failed"));
    });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
    return new Promise((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onabort = () => reject(transaction.error ?? new Error("Excel Center storage transaction aborted"));
        transaction.onerror = () => reject(transaction.error ?? new Error("Excel Center storage transaction failed"));
    });
}

function createSecureId(): string {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
    if (!globalThis.crypto?.getRandomValues) {
        throw new Error("Secure random ID generation is unavailable; workbook import cannot continue.");
    }
    const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
    return Array.from(bytes, value => value.toString(16).padStart(2, "0")).join("");
}

function copyBytes(bytes: Uint8Array): ArrayBuffer {
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    return copy.buffer;
}

/**
 * Build normalized worksheet records without assuming that the first row is a
 * header or that columns have any particular names. Sparse cell coordinates,
 * formula objects, dates, and rich cell values remain represented as values.
 */
export function buildWorkbookWorksheetData(
    workbookId: string,
    workbook: ExcelJS.Workbook
): WorkbookWorksheetDataRecord[] {
    return workbook.worksheets.map((worksheet, position) => {
        const rows: WorkbookWorksheetDataRow[] = [];
        let cellCount = 0;

        worksheet.eachRow({ includeEmpty: false }, row => {
            const cells: Array<{ columnNumber: number; value: ExcelJS.CellValue }> = [];
            row.eachCell({ includeEmpty: false }, cell => {
                if (cell.value === null || cell.value === undefined) return;
                cells.push({
                    columnNumber: Number(cell.col),
                    value: cell.value
                });
            });
            if (cells.length > 0) {
                cellCount += cells.length;
                rows.push({ rowNumber: row.number, cells });
            }
        });

        return {
            workbookId,
            worksheetId: worksheet.id,
            name: worksheet.name,
            position,
            rowCount: worksheet.rowCount,
            columnCount: worksheet.columnCount,
            cellCount,
            rows
        };
    });
}

export class IndexedDbWorkbookArchiveStore {
    private readonly factory: IDBFactory | undefined;
    private readonly databaseName: string;
    private readonly createId: () => string;
    private readonly now: () => Date;
    private databasePromise: Promise<IDBDatabase> | undefined;

    constructor(options: IndexedDbWorkbookArchiveStoreOptions = {}) {
        this.factory = options.indexedDBFactory ?? globalThis.indexedDB;
        this.databaseName = options.databaseName ?? DATABASE_NAME;
        this.createId = options.createId ?? createSecureId;
        this.now = options.now ?? (() => new Date());
    }

    async importWorkbook(fileName: string, bytes: Uint8Array): Promise<WorkbookImportReceipt> {
        if (!fileName.trim()) throw new Error("A workbook file name is required.");
        if (bytes.byteLength === 0) throw new Error("The selected workbook is empty.");

        // Parse and normalize before opening a write transaction. A malformed
        // workbook therefore cannot leave a partial archive or worksheet set.
        const workbook = await loadXlsxWorkbook(bytes);
        if (workbook.worksheets.length === 0) {
            throw new Error("The selected workbook contains no worksheets.");
        }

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

        const database = await this.open();
        const transaction = database.transaction(
            [WORKBOOK_STORE, WORKSHEET_STORE],
            "readwrite"
        );
        const done = transactionDone(transaction);

        try {
            transaction.objectStore(WORKBOOK_STORE).add(archive);
            const worksheetStore = transaction.objectStore(WORKSHEET_STORE);
            for (const worksheet of worksheets) worksheetStore.add(worksheet);
            await done;
        } catch (error) {
            try { transaction.abort(); } catch { /* transaction may already be inactive */ }
            await done.catch(() => undefined);
            throw new Error(
                `Workbook archive and worksheet data were not committed: ${error instanceof Error ? error.message : String(error)}`,
                { cause: error }
            );
        }

        return {
            workbookId,
            fileName,
            sheetCount: worksheets.length,
            rowCount,
            cellCount,
            importedAt
        };
    }

    async listWorkbooks(): Promise<WorkbookImportReceipt[]> {
        const database = await this.open();
        const transaction = database.transaction(WORKBOOK_STORE, "readonly");
        const done = transactionDone(transaction);
        const records = await requestResult(
            transaction.objectStore(WORKBOOK_STORE).getAll()
        ) as WorkbookArchiveRecord[];
        await done;

        if (!Array.isArray(records) || !records.every(isWorkbookArchiveRecord)) {
            throw new Error("Malformed persisted Excel Center workbook archive record.");
        }

        return records
            .sort((left, right) => right.importedAt.localeCompare(left.importedAt))
            .map(record => ({
                workbookId: record.id,
                fileName: record.fileName,
                sheetCount: record.sheetCount,
                rowCount: record.rowCount,
                cellCount: record.cellCount,
                importedAt: record.importedAt
            }));
    }

    async getWorkbookArchive(workbookId: string): Promise<WorkbookArchiveRecord | null> {
        const database = await this.open();
        const transaction = database.transaction(WORKBOOK_STORE, "readonly");
        const done = transactionDone(transaction);
        const value = await requestResult(
            transaction.objectStore(WORKBOOK_STORE).get(workbookId)
        );
        await done;
        if (value === undefined) return null;
        if (!isWorkbookArchiveRecord(value)) {
            throw new Error("Malformed persisted Excel Center workbook archive record.");
        }
        return value;
    }

    async getWorksheetData(workbookId: string): Promise<WorkbookWorksheetDataRecord[]> {
        const database = await this.open();
        const transaction = database.transaction(WORKSHEET_STORE, "readonly");
        const done = transactionDone(transaction);
        const values = await requestResult(
            transaction.objectStore(WORKSHEET_STORE).getAll()
        ) as WorkbookWorksheetDataRecord[];
        await done;

        if (!Array.isArray(values) || !values.every(isWorksheetDataRecord)) {
            throw new Error("Malformed persisted Excel Center worksheet data record.");
        }
        return values
            .filter(value => value.workbookId === workbookId)
            .sort((left, right) => left.position - right.position);
    }

    close(): void {
        void this.databasePromise?.then(database => database.close());
        this.databasePromise = undefined;
    }

    private open(): Promise<IDBDatabase> {
        if (!this.factory) {
            return Promise.reject(new Error("IndexedDB is unavailable; general workbook import cannot start."));
        }
        if (this.databasePromise) return this.databasePromise;
        this.databasePromise = new Promise((resolve, reject) => {
            const request = this.factory.open(this.databaseName, DATABASE_VERSION);
            request.onupgradeneeded = () => {
                const database = request.result;
                if (!database.objectStoreNames.contains(WORKBOOK_STORE)) {
                    database.createObjectStore(WORKBOOK_STORE, { keyPath: "id" });
                }
                if (!database.objectStoreNames.contains(WORKSHEET_STORE)) {
                    database.createObjectStore(WORKSHEET_STORE, {
                        keyPath: ["workbookId", "worksheetId"]
                    });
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
                reject(request.error ?? new Error("Unable to open Excel Center workbook storage."));
            };
            request.onblocked = () => {
                this.databasePromise = undefined;
                reject(new Error("Opening Excel Center workbook storage is blocked by another connection."));
            };
        });
        return this.databasePromise;
    }
}

function isWorkbookArchiveRecord(value: unknown): value is WorkbookArchiveRecord {
    if (value === null || typeof value !== "object") return false;
    const record = value as Record<string, unknown>;
    return record.schemaVersion === 1 &&
        typeof record.id === "string" &&
        typeof record.fileName === "string" &&
        record.mimeType === XLSX_MIME &&
        typeof record.byteLength === "number" &&
        Number.isSafeInteger(record.byteLength) &&
        record.byteLength >= 0 &&
        typeof record.importedAt === "string" &&
        Number.isFinite(Date.parse(record.importedAt)) &&
        typeof record.sheetCount === "number" &&
        Number.isSafeInteger(record.sheetCount) &&
        record.sheetCount >= 0 &&
        typeof record.rowCount === "number" &&
        Number.isSafeInteger(record.rowCount) &&
        record.rowCount >= 0 &&
        typeof record.cellCount === "number" &&
        Number.isSafeInteger(record.cellCount) &&
        record.cellCount >= 0 &&
        record.bytes instanceof ArrayBuffer &&
        record.bytes.byteLength === record.byteLength;
}

function isWorksheetDataRecord(value: unknown): value is WorkbookWorksheetDataRecord {
    if (value === null || typeof value !== "object") return false;
    const record = value as Record<string, unknown>;
    return typeof record.workbookId === "string" &&
        typeof record.worksheetId === "number" &&
        Number.isSafeInteger(record.worksheetId) &&
        typeof record.name === "string" &&
        typeof record.position === "number" &&
        Number.isSafeInteger(record.position) &&
        typeof record.rowCount === "number" &&
        Number.isSafeInteger(record.rowCount) &&
        typeof record.columnCount === "number" &&
        Number.isSafeInteger(record.columnCount) &&
        typeof record.cellCount === "number" &&
        Number.isSafeInteger(record.cellCount) &&
        Array.isArray(record.rows);
}

export const workbookArchiveStore = new IndexedDbWorkbookArchiveStore();
