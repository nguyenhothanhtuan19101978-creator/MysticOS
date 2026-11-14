import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ExcelJS from "exceljs";

const storeMock = vi.hoisted(() => ({
    importWorkbook: vi.fn(),
    listWorkbooks: vi.fn(),
    getWorkbookArchive: vi.fn(),
    hasVault: vi.fn(),
    initializeVault: vi.fn(),
    unlock: vi.fn(),
    lock: vi.fn(),
    migrateLegacyArchives: vi.fn()
}));

vi.mock("./workbookArchiveSecureStore", () => ({
    secureWorkbookArchiveStore: storeMock
}));

vi.mock("./workbookIO", () => ({
    loadXlsxWorkbook: vi.fn()
}));

import { loadXlsxWorkbook } from "./workbookIO";
import { MysticOSGeneralWorkbookImport } from "./MysticOSGeneralWorkbookImport";
import { buildWorkbookWorksheetData } from "./workbookArchiveStore";

function makeWorkbook() {
    const workbook = new ExcelJS.Workbook();
    const first = workbook.addWorksheet("任意の表");
    first.addRow(["Name", "Value"]);
    first.addRow(["alpha", 10]);
    const second = workbook.addWorksheet("Second sheet");
    second.addRow(["Unstructured", "Data", "Column"]);
    return workbook;
}

describe("General workbook worksheet normalization", () => {
    it("keeps arbitrary sheet names, sparse cell coordinates, and formula values", () => {
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet("自由形式");
        sheet.getCell("B2").value = "value";
        sheet.getCell("D4").value = { formula: "SUM(B2:B3)" };

        const [record] = buildWorkbookWorksheetData("wb-1", workbook);
        expect(record.name).toBe("自由形式");
        expect(record.rows).toEqual([
            { rowNumber: 2, cells: [{ columnNumber: 2, value: "value" }] },
            { rowNumber: 4, cells: [{ columnNumber: 4, value: { formula: "SUM(B2:B3)" } }] }
        ]);
    });
});

describe("MysticOSGeneralWorkbookImport", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        storeMock.hasVault.mockResolvedValue(true);
        storeMock.unlock.mockResolvedValue(undefined);
        storeMock.migrateLegacyArchives.mockResolvedValue({ migrated: 0, alreadyMigrated: 0 });
        storeMock.listWorkbooks.mockResolvedValue([]);
        storeMock.importWorkbook.mockResolvedValue({
            workbookId: "workbook-1",
            fileName: "ordinary.xlsx",
            sheetCount: 2,
            rowCount: 3,
            cellCount: 7,
            importedAt: "2026-11-13T00:00:00.000Z"
        });
        vi.mocked(loadXlsxWorkbook).mockResolvedValue(makeWorkbook());
    });

    it("previews arbitrary worksheet names and columns without Operational Assignment schema", async () => {
        render(<MysticOSGeneralWorkbookImport onClose={vi.fn()} />);
        fireEvent.change(await screen.findByLabelText("Vault passphrase"), { target: { value: "correct horse battery staple" } });
        fireEvent.click(screen.getByRole("button", { name: "Unlock vault" }));
        await screen.findByText("1. Select workbook");
        const file = new File([new Uint8Array([80, 75, 3, 4])], "ordinary.xlsx", {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        });
        fireEvent.change(screen.getByLabelText("Select general workbook"), {
            target: { files: [file] }
        });

        expect(await screen.findByText("任意の表")).toBeTruthy();
        expect(screen.getByText("Second sheet")).toBeTruthy();
        expect(storeMock.importWorkbook).not.toHaveBeenCalled();
    });

    it("commits the original bytes and normalized worksheet data through the archive store", async () => {
        render(<MysticOSGeneralWorkbookImport onClose={vi.fn()} />);
        fireEvent.change(await screen.findByLabelText("Vault passphrase"), { target: { value: "correct horse battery staple" } });
        fireEvent.click(screen.getByRole("button", { name: "Unlock vault" }));
        await screen.findByText("1. Select workbook");
        const bytes = new Uint8Array([80, 75, 3, 4]);
        const file = new File([bytes], "ordinary.xlsx", {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        });
        fireEvent.change(screen.getByLabelText("Select general workbook"), {
            target: { files: [file] }
        });

        fireEvent.click(await screen.findByRole("button", { name: "Commit general workbook import" }));
        await waitFor(() => expect(storeMock.importWorkbook).toHaveBeenCalledTimes(1));
        expect(storeMock.importWorkbook).toHaveBeenCalledWith("ordinary.xlsx", expect.any(Uint8Array));
        expect(await screen.findByText(/Import committed: 2 worksheet/)).toBeTruthy();
    });

    it("does not enable commit when workbook parsing fails", async () => {
        vi.mocked(loadXlsxWorkbook).mockRejectedValue(new Error("Invalid XLSX"));
        render(<MysticOSGeneralWorkbookImport onClose={vi.fn()} />);
        fireEvent.change(await screen.findByLabelText("Vault passphrase"), { target: { value: "correct horse battery staple" } });
        fireEvent.click(screen.getByRole("button", { name: "Unlock vault" }));
        await screen.findByText("1. Select workbook");
        const file = new File(["invalid"], "broken.xlsx");
        fireEvent.change(screen.getByLabelText("Select general workbook"), {
            target: { files: [file] }
        });

        expect(await screen.findByText("Invalid XLSX")).toBeTruthy();
        expect(screen.queryByRole("button", { name: "Commit general workbook import" })).toBeNull();
        expect(storeMock.importWorkbook).not.toHaveBeenCalled();
    });

    it("reports failed atomic persistence without claiming success", async () => {
        storeMock.importWorkbook.mockRejectedValue(new Error("IndexedDB quota exceeded"));
        render(<MysticOSGeneralWorkbookImport onClose={vi.fn()} />);
        fireEvent.change(await screen.findByLabelText("Vault passphrase"), { target: { value: "correct horse battery staple" } });
        fireEvent.click(screen.getByRole("button", { name: "Unlock vault" }));
        await screen.findByText("1. Select workbook");
        const file = new File(["valid"], "ordinary.xlsx");
        fireEvent.change(screen.getByLabelText("Select general workbook"), {
            target: { files: [file] }
        });
        fireEvent.click(await screen.findByRole("button", { name: "Commit general workbook import" }));

        expect(await screen.findByText("IndexedDB quota exceeded")).toBeTruthy();
        expect(screen.getByText(/Import failed\. The archive and worksheet records were not committed/)).toBeTruthy();
    });
});
