import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";

import { loadXlsxWorkbook, serializeXlsxWorkbook } from "./workbookIO";

describe("Excel Center XLSX round-trip", () => {
    it("preserves worksheet order, cell values, formulas, and cached formula results", async () => {
        const source = new ExcelJS.Workbook();
        source.creator = "MysticOS Excel Center";

        const sales = source.addWorksheet("Sales 2026");
        sales.getCell("A1").value = "Widget";
        sales.getCell("B1").value = 12;
        sales.getCell("B2").value = 3;
        sales.getCell("C2").value = { formula: "B1*B2", result: 36 };

        const summary = source.addWorksheet("Summary");
        summary.getCell("A1").value = "Total units";
        summary.getCell("B1").value = 15;
        summary.getCell("A2").value = "Revenue";
        summary.getCell("B2").value = { formula: "'Sales 2026'!C2", result: 36 };

        const bytes = await serializeXlsxWorkbook(source);
        expect(bytes).toBeInstanceOf(Uint8Array);

        const restored = await loadXlsxWorkbook(bytes);

        expect(restored.worksheets.map(worksheet => worksheet.name)).toEqual(["Sales 2026", "Summary"]);
        expect(restored.creator).toBe("MysticOS Excel Center");
        expect(restored.getWorksheet("Sales 2026")?.getCell("A1").value).toBe("Widget");
        expect(restored.getWorksheet("Sales 2026")?.getCell("B1").value).toBe(12);
        expect(restored.getWorksheet("Sales 2026")?.getCell("B2").value).toBe(3);
        expect(restored.getWorksheet("Sales 2026")?.getCell("C2").value).toMatchObject({
            formula: "B1*B2",
            result: 36
        });
        expect(restored.getWorksheet("Summary")?.getCell("A1").value).toBe("Total units");
        expect(restored.getWorksheet("Summary")?.getCell("B1").value).toBe(15);
        expect(restored.getWorksheet("Summary")?.getCell("B2").value).toMatchObject({
            formula: "'Sales 2026'!C2",
            result: 36
        });
    });
});
