import ExcelJS from "exceljs";
import { randomUUID } from "node:crypto";
import { chromium } from "playwright";

const baseUrl = process.env.EXCEL_CENTER_TEST_BASE_URL ?? "http://127.0.0.1:5173/";
const passphrase = `MysticOS Browser Smoke ${randomUUID()} Passphrase`;
const wrongPassphrase = `Wrong Browser Smoke ${randomUUID()} Passphrase`;
const marker = "MYSTICOS_PRIVATE_ARCHIVE_SMOKE_SECRET_7F3A";
const fileName = "private-migration-smoke-fixture.xlsx";
const databaseName = `mysticos-excel-smoke-${randomUUID()}`;

async function createFixture(): Promise<Uint8Array> {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Sensitive Test Sheet");
    worksheet.getCell("A1").value = marker;
    worksheet.getCell("B1").value = "Synthetic Driver";
    worksheet.getCell("A2").value = { formula: "1+1", result: 2 };
    return new Uint8Array(await workbook.xlsx.writeBuffer());
}

async function main(): Promise<void> {
    const fixture = await createFixture();
    const browser = await chromium.launch({ headless: true });
    try {
        const page = await browser.newPage();
        await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
        // esbuild's keep-names helper is injected into the serialized callback by tsx.
        // Define the harmless name-preservation helper in the browser realm before Playwright serializes it.
        await page.evaluate("globalThis.__name = (target) => target;");
        const result = await page.evaluate(async ({ databaseName, passphrase, wrongPassphrase, fileName, marker, fixtureBytes }) => {
            const legacyModulePath = "/src/features/excel-center/workbookArchiveStore.ts";
            const secureModulePath = "/src/features/excel-center/workbookArchiveSecureStore.ts";
            const [{ IndexedDbWorkbookArchiveStore }, { SecureWorkbookArchiveStore }] = await Promise.all([
                import(legacyModulePath),
                import(secureModulePath)
            ]);
            const bytes = new Uint8Array(fixtureBytes);
            const legacy = new IndexedDbWorkbookArchiveStore({ databaseName });
            const legacyReceipt = await legacy.importWorkbook(fileName, bytes);
            legacy.close();

            const secure = new SecureWorkbookArchiveStore({ databaseName });
            try {
                if (await secure.hasVault()) throw new Error("Smoke-test database unexpectedly already has a vault.");
                await secure.initializeVault(passphrase);

                const firstMigration = await secure.migrateLegacyArchives();
                if (firstMigration.migrated !== 1 || firstMigration.alreadyMigrated !== 0) {
                    throw new Error(`Unexpected first migration result: ${JSON.stringify(firstMigration)}`);
                }

                const migrated = await secure.getWorkbookArchive(legacyReceipt.workbookId);
                if (!migrated || !new Uint8Array(migrated.bytes).every((value, index) => value === bytes[index]) ||
                    migrated.bytes.byteLength !== bytes.byteLength) {
                    throw new Error("Migrated workbook bytes did not match the original fixture.");
                }
                const migratedSheets = await secure.getWorksheetData(legacyReceipt.workbookId);
                if (migratedSheets.length !== 1 || migratedSheets[0].rows[0]?.cells[0]?.value !== marker) {
                    throw new Error("Migrated worksheet content did not match the original fixture.");
                }

                const newReceipt = await secure.importWorkbook("new-encrypted-import.xlsx", bytes);
                const newArchive = await secure.getWorkbookArchive(newReceipt.workbookId);
                if (!newArchive || new Uint8Array(newArchive.bytes).byteLength !== bytes.byteLength) {
                    throw new Error("New encrypted import could not be read back.");
                }

                const inspectDatabase = async () => {
                    const database = await new Promise<IDBDatabase>((resolve, reject) => {
                        const request = indexedDB.open(databaseName);
                        request.onsuccess = () => resolve(request.result);
                        request.onerror = () => reject(request.error);
                    });
                    try {
                        const transaction = database.transaction(
                            ["encrypted-workbook-archives", "encrypted-worksheet-data", "vault-meta", "workbook-archives", "worksheet-data"],
                            "readonly"
                        );
                        const read = (request: IDBRequest) => new Promise<unknown>((resolve, reject) => {
                            request.onsuccess = () => resolve(request.result);
                            request.onerror = () => reject(request.error);
                        });
                        const [archives, sheets, vaults, legacyArchives, legacySheets] = await Promise.all([
                            read(transaction.objectStore("encrypted-workbook-archives").getAll()),
                            read(transaction.objectStore("encrypted-worksheet-data").getAll()),
                            read(transaction.objectStore("vault-meta").getAll()),
                            read(transaction.objectStore("workbook-archives").getAll()),
                            read(transaction.objectStore("worksheet-data").getAll())
                        ]);
                        return { archives, sheets, vaults, legacyArchives, legacySheets };
                    } finally {
                        database.close();
                    }
                };

                const encrypted = await inspectDatabase();
                const encryptedText = JSON.stringify({
                    archives: encrypted.archives,
                    sheets: encrypted.sheets,
                    vaults: encrypted.vaults
                });
                if (encryptedText.includes(marker) || encryptedText.includes(fileName) ||
                    encryptedText.includes("new-encrypted-import.xlsx") || encryptedText.includes(passphrase)) {
                    throw new Error("Plaintext workbook content, filename, or passphrase leaked into encrypted stores.");
                }
                const retainedLegacy = (encrypted.legacyArchives as Array<{
                    id: string;
                    byteLength: number;
                    bytes: ArrayBuffer;
                }>).find(record => record.id === legacyReceipt.workbookId);
                const retainedLegacySheets = (encrypted.legacySheets as Array<{ workbookId: string }>)
                    .filter(record => record.workbookId === legacyReceipt.workbookId);
                if (!retainedLegacy || retainedLegacy.byteLength !== bytes.byteLength ||
                    new Uint8Array(retainedLegacy.bytes).some((value, index) => value !== bytes[index]) ||
                    retainedLegacySheets.length !== legacyReceipt.sheetCount) {
                    throw new Error("Migration did not preserve the original plaintext recovery copy.");
                }

                secure.lock();
                if (secure.isUnlocked) throw new Error("Manual lock did not clear the unlocked session.");
                let lockedReadRejected = false;
                try {
                    await secure.listWorkbooks();
                } catch {
                    lockedReadRejected = true;
                }
                if (!lockedReadRejected) throw new Error("Archive listing succeeded while the vault was locked.");

                // Closing the store simulates an application session ending; a fresh
                // store instance must not inherit an unlocked key from IndexedDB.
                secure.close();
                const reopenedStore = new SecureWorkbookArchiveStore({ databaseName });
                try {
                    if (reopenedStore.isUnlocked) {
                        throw new Error("A fresh store instance unexpectedly inherited an unlocked session.");
                    }
                    let freshSessionLocked = false;
                    try {
                        await reopenedStore.listWorkbooks();
                    } catch {
                        freshSessionLocked = true;
                    }
                    if (!freshSessionLocked) throw new Error("A fresh store instance accessed archives without unlocking.");

                    let wrongPassphraseRejected = false;
                    try {
                        await reopenedStore.unlock(wrongPassphrase);
                    } catch {
                        wrongPassphraseRejected = true;
                    }
                    if (!wrongPassphraseRejected || reopenedStore.isUnlocked) {
                        throw new Error("An incorrect passphrase unlocked the vault.");
                    }

                    await reopenedStore.unlock(passphrase);
                    const repeatMigration = await reopenedStore.migrateLegacyArchives();
                    if (repeatMigration.migrated !== 0 || repeatMigration.alreadyMigrated !== 1) {
                        throw new Error(`Unexpected repeat migration result: ${JSON.stringify(repeatMigration)}`);
                    }
                    const reopened = await reopenedStore.getWorkbookArchive(legacyReceipt.workbookId);
                    if (!reopened || reopened.byteLength !== bytes.byteLength ||
                        new Uint8Array(reopened.bytes).some((value, index) => value !== bytes[index])) {
                        throw new Error("Correct-passphrase unlock could not restore the migrated workbook.");
                    }

                    return {
                        firstMigration,
                        repeatMigration,
                        migratedSheetCount: migratedSheets.length,
                        newImportReadable: true,
                        encryptedArchiveRecords: (encrypted.archives as unknown[]).length,
                        encryptedWorksheetRecords: (encrypted.sheets as unknown[]).length,
                        plaintextLeakDetected: false,
                        manualLockPassed: true,
                        freshSessionStartsLocked: true,
                        wrongPassphraseRejected: true,
                        correctPassphraseUnlockPassed: true,
                        legacyCopyRetained: Boolean(retainedLegacy)
                    };
                } finally {
                    reopenedStore.close();
                }

                return {
                    firstMigration,
                    repeatMigration,
                    migratedSheetCount: migratedSheets.length,
                    newImportReadable: true,
                    encryptedArchiveRecords: (encrypted.archives as unknown[]).length,
                    encryptedWorksheetRecords: (encrypted.sheets as unknown[]).length,
                    plaintextLeakDetected: false,
                    manualLockPassed: true,
                    wrongPassphraseRejected: true,
                    correctPassphraseUnlockPassed: true,
                    legacyCopyRetained: Boolean(retainedLegacy)
                };
            } finally {
                secure.close();
                await new Promise(resolve => setTimeout(resolve, 50));
                await new Promise<void>((resolve, reject) => {
                    const request = indexedDB.deleteDatabase(databaseName);
                    request.onsuccess = () => resolve();
                    request.onerror = () => reject(request.error);
                    request.onblocked = () => reject(new Error("Smoke-test database deletion was blocked."));
                });
            }
        }, {
            databaseName,
            passphrase,
            wrongPassphrase,
            fileName,
            marker,
            fixtureBytes: Array.from(fixture)
        });

        process.stdout.write("EXCEL_CENTER_BROWSER_SMOKE_RESULT\n");
        process.stdout.write(JSON.stringify(result, null, 2) + "\n");
    } finally {
        await browser.close();
    }
}

main().catch(error => {
    process.stderr.write(`Excel Center browser smoke test failed: ${error instanceof Error ? error.stack ?? error.message : String(error)}\n`);
    process.exitCode = 1;
});
