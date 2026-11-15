import { describe, expect, it } from "vitest";
import { SecureWorkbookArchiveStore } from "./workbookArchiveSecureStore";

describe("SecureWorkbookArchiveStore vault boundary", () => {
    it("starts locked and refuses archive import before parsing or persistence", async () => {
        const store = new SecureWorkbookArchiveStore({ indexedDBFactory: undefined });
        await expect(store.importWorkbook("private.xlsx", new Uint8Array([1, 2, 3])))
            .rejects.toThrow(/vault is locked/i);
        expect(store.isUnlocked).toBe(false);
    });

    it("refuses listing, reading and migration while locked", async () => {
        const store = new SecureWorkbookArchiveStore({ indexedDBFactory: undefined });
        await expect(store.listWorkbooks()).rejects.toThrow(/vault is locked/i);
        await expect(store.getWorkbookArchive("workbook-1")).rejects.toThrow(/vault is locked/i);
        await expect(store.getWorksheetData("workbook-1")).rejects.toThrow(/vault is locked/i);
        await expect(store.migrateLegacyArchives()).rejects.toThrow(/vault is locked/i);
    });

    it("manual lock keeps the store inaccessible", async () => {
        const store = new SecureWorkbookArchiveStore({ indexedDBFactory: undefined });
        store.lock();
        expect(store.isUnlocked).toBe(false);
        await expect(store.listWorkbooks()).rejects.toThrow(/vault is locked/i);
    });
});
