import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ExcelJS from "exceljs";
import react from "@vitejs/plugin-react";
import { chromium } from "playwright";
import { createServer } from "vite";

const host = "127.0.0.1";
const workbookName = "browser-e2e-general-workbook.xlsx";
const expectedSheetNames = Array.from({ length: 8 }, (_, index) => `Worksheet ${index + 1}`);

async function createWorkbookBytes(): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  expectedSheetNames.forEach((name, index) => {
    const sheet = workbook.addWorksheet(name);
    sheet.addRow([`Header ${index + 1}`, "Value"]);
    sheet.addRow([`Record ${index + 1}`, index + 100]);
  });
  return Buffer.from(await workbook.xlsx.writeBuffer());
}

async function main(): Promise<void> {
  const downloadDirectory = await mkdtemp(join(tmpdir(), "mysticos-workbook-e2e-"));
  const server = await createServer({
    configFile: false,
    root: process.cwd(),
    plugins: [react()],
    server: {
      host,
      port: 0,
      strictPort: false,
      hmr: false
    },
    appType: "mpa"
  });

  let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined;

  try {
    await server.listen();
    const address = server.httpServer?.address();
    if (!address || typeof address === "string") {
      throw new Error("Vite did not expose an ephemeral HTTP port.");
    }

    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({ acceptDownloads: true });
    const page = await context.newPage();
    page.setDefaultTimeout(20_000);

    await page.goto(`http://${host}:${address.port}/tests/e2e/fixtures/general-workbook-import.html`);
    await page.getByRole("heading", { name: "Import general workbook" }).waitFor();

    const workbookBytes = await createWorkbookBytes();
    await page.getByLabel("Select general workbook").setInputFiles({
      name: workbookName,
      mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      buffer: workbookBytes
    });

    for (const sheetName of expectedSheetNames) {
      await page.getByRole("cell", { name: sheetName, exact: true }).waitFor();
    }

    await page.getByRole("button", { name: "Commit general workbook import" }).click();
    await page.getByText(/Import committed: 8 worksheet\(s\)/).waitFor();

    const storedRow = page.getByRole("row").filter({ hasText: workbookName });
    await storedRow.waitFor();
    await assertStoredMetadata(storedRow);

    // A real browser reload keeps the same origin's IndexedDB database.
    await page.reload();
    await page.getByRole("heading", { name: "Stored workbooks" }).waitFor();

    const restoredRow = page.getByRole("row").filter({ hasText: workbookName });
    await restoredRow.waitFor();
    await assertStoredMetadata(restoredRow);

    const [download] = await Promise.all([
      page.waitForEvent("download"),
      restoredRow.getByRole("button", { name: "Download original" }).click()
    ]);
    const downloadedPath = join(downloadDirectory, download.suggestedFilename());
    await download.saveAs(downloadedPath);

    const exportedWorkbook = new ExcelJS.Workbook();
    await exportedWorkbook.xlsx.load(await readFile(downloadedPath));
    assert.deepEqual(
      exportedWorkbook.worksheets.map(sheet => sheet.name),
      expectedSheetNames,
      "Downloaded original workbook must preserve all worksheet names and order."
    );

    exportedWorkbook.worksheets.forEach((sheet, index) => {
      assert.equal(sheet.getCell("A1").value, `Header ${index + 1}`);
      assert.equal(sheet.getCell("A2").value, `Record ${index + 1}`);
      assert.equal(sheet.getCell("B2").value, index + 100);
    });

    console.log("GENERAL_WORKBOOK_BROWSER_E2E=PASS");
    console.log("PREVIEW=8 worksheets");
    console.log("INDEXEDDB_COMMIT=PASS");
    console.log("PAGE_RELOAD_RESTORE=PASS");
    console.log("ORIGINAL_DOWNLOAD_AND_WORKSHEET_VERIFICATION=PASS");
  } finally {
    await browser?.close();
    await server.close();
    await rm(downloadDirectory, { recursive: true, force: true });
  }
}

async function assertStoredMetadata(row: import("playwright").Locator): Promise<void> {
  await row.getByRole("cell", { name: "8", exact: true }).waitFor();
  await row.getByRole("cell", { name: "16", exact: true }).waitFor();
  await row.getByRole("cell", { name: "32", exact: true }).waitFor();
}

void main().catch(error => {
  console.error("GENERAL_WORKBOOK_BROWSER_E2E=FAIL");
  console.error(error);
  process.exitCode = 1;
});
