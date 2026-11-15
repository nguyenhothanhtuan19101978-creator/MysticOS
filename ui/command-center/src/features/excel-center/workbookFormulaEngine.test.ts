import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import { recalculateWorksheetFormulas } from "./workbookFormulaEngine";

describe("recalculateWorksheetFormulas", () => {
    it("calculates COUNTIFS across worksheets and preserves formula expressions", () => {
        const workbook = new ExcelJS.Workbook();
        const summary = workbook.addWorksheet("cham cong (3)");
        const daily = workbook.addWorksheet("15");

        daily.getCell("I6").value = "HT";
        daily.getCell("G6").value = "Nguyen Van A";
        daily.getCell("I7").value = "HT";
        daily.getCell("G7").value = "Nguyen Van B";
        daily.getCell("I8").value = "HT";
        daily.getCell("G8").value = "Nguyen Van A";
        daily.getCell("N6").value = "HT";
        daily.getCell("L6").value = "Nguyen Van A";

        summary.getCell("B5").value = "Nguyen Van A";
        summary.getCell("BE4").value = "Nguyen Van A";
        summary.getCell("W5").value = {
            formula: 'COUNTIFS(\'15\'!$I$6:$I$73, "HT", \'15\'!$G$6:$G$73, $B5)+COUNTIFS(\'15\'!$N$6:$N$73, "HT", \'15\'!$L$6:$L$73, BE4)'
        };

        recalculateWorksheetFormulas(summary, workbook);

        const value = summary.getCell("W5").value as { formula?: string; result?: unknown };
        expect(value.formula).toContain("COUNTIFS");
        expect(value.result).toBe(3);

        summary.getCell("X5").value = {
            formula: 'SUM(COUNTIFS(\'15\'!$I$6:$I$73,{"HT",""},\'15\'!$G$6:$G$73,$B5)+COUNTIFS(\'15\'!$N$6:$N$73,{"HT",""},\'15\'!$L$6:$L$73,$B5))'
        };
        recalculateWorksheetFormulas(summary, workbook);
        expect((summary.getCell("X5").value as { formula?: string; result?: unknown }).result).toBe(3);
    });

    it("calculates SEQUENCE and spills values vertically and horizontally", () => {
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet("Sheet1");
        sheet.getCell("T150").value = "A";
        sheet.getCell("T160").value = "B";
        sheet.getCell("K152").value = {
            formula: "_xlfn.SEQUENCE(COUNTA(T150,T160))"
        };
        sheet.getCell("M152").value = {
            formula: "SEQUENCE(2,3,4,2)"
        };

        recalculateWorksheetFormulas(sheet, workbook);

        expect((sheet.getCell("K152").value as { formula?: string; result?: unknown }).formula)
            .toBe("_xlfn.SEQUENCE(COUNTA(T150,T160))");
        expect((sheet.getCell("K152").value as { result?: unknown }).result).toBe(1);
        expect(sheet.getCell("K153").value).toBe(2);
        expect(sheet.getCell("M152").value).toMatchObject({ formula: "SEQUENCE(2,3,4,2)", result: 4 });
        expect(sheet.getCell("N152").value).toBe(6);
        expect(sheet.getCell("O152").value).toBe(8);
        expect(sheet.getCell("M153").value).toBe(10);
        expect(sheet.getCell("N153").value).toBe(12);
        expect(sheet.getCell("O153").value).toBe(14);
    });

    it("does not overwrite occupied spill cells and clears stale spill values", () => {
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet("Sheet1");
        sheet.getCell("A1").value = { formula: "SEQUENCE(3)" };

        recalculateWorksheetFormulas(sheet, workbook);
        expect(sheet.getCell("A2").value).toBe(2);
        expect(sheet.getCell("A3").value).toBe(3);

        sheet.getCell("A2").value = "user data";
        recalculateWorksheetFormulas(sheet, workbook);
        expect((sheet.getCell("A1").value as { result?: unknown }).result).toBe("#SPILL!");
        expect(sheet.getCell("A2").value).toBe("user data");
        expect(sheet.getCell("A3").value).toBeNull();
    });

    it("calculates COUNTA, ROUNDUP, ROUND, and UNICHAR", () => {
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet("Sheet1");
        sheet.getCell("B5").value = "A";
        sheet.getCell("B6").value = "B";
        sheet.getCell("A5").value = { formula: "COUNTA($B$5:B6)" };
        sheet.getCell("C5").value = { formula: "ROUNDUP(10.1/3,0)" };
        sheet.getCell("D5").value = { formula: "ROUND(10.5,0)" };
        sheet.getCell("E5").value = { formula: "_xlfn.UNICHAR(9733)" };
        sheet.getCell("A63").value = { formula: "_xlfn.UNICHAR(ROW()-70+9311)" };

        recalculateWorksheetFormulas(sheet, workbook);

        expect((sheet.getCell("A5").value as { formula?: string; result?: unknown }).result).toBe(2);
        expect((sheet.getCell("C5").value as { formula?: string; result?: unknown }).result).toBe(4);
        expect((sheet.getCell("D5").value as { formula?: string; result?: unknown }).result).toBe(11);
        expect((sheet.getCell("E5").value as { formula?: string; result?: unknown }).result).toBe("★");
        expect((sheet.getCell("A63").value as { formula?: string; result?: unknown }).result).toBe(String.fromCodePoint(9304));
    });
});
