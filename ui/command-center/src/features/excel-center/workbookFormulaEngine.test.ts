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

    it("recalculates cross-sheet formula dependencies recursively", () => {
        const workbook = new ExcelJS.Workbook();
        const source = workbook.addWorksheet("Source");
        const middle = workbook.addWorksheet("Middle");
        const summary = workbook.addWorksheet("Summary");
        source.getCell("A1").value = 4;
        source.getCell("A2").value = 6;
        source.getCell("A3").value = { formula: "SUM(A1:A2)" };
        middle.getCell("B1").value = { formula: "Source!A3*2" };
        summary.getCell("C1").value = { formula: "Middle!B1+Source!A1" };

        recalculateWorksheetFormulas(summary, workbook);

        expect((source.getCell("A3").value as { result?: unknown }).result).toBe(10);
        expect((middle.getCell("B1").value as { result?: unknown }).result).toBe(20);
        expect((summary.getCell("C1").value as { result?: unknown }).result).toBe(24);
    });

    it("detects circular dependencies across worksheets", () => {
        const workbook = new ExcelJS.Workbook();
        const first = workbook.addWorksheet("First");
        const second = workbook.addWorksheet("Second");
        first.getCell("A1").value = { formula: "Second!A1+1" };
        second.getCell("A1").value = { formula: "First!A1+1" };

        recalculateWorksheetFormulas(first, workbook);

        expect((first.getCell("A1").value as { result?: unknown }).result).toBe("#CYCLE!");
        expect((second.getCell("A1").value as { result?: unknown }).result).toBe("#CYCLE!");
    });

    it("preserves cached values for formulas unsupported by the lightweight engine", () => {
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet("Sheet1");
        sheet.getCell("A1").value = { formula: "XLOOKUP(1,A2:A3,B2:B3)", result: "cached" };

        recalculateWorksheetFormulas(sheet, workbook);

        expect((sheet.getCell("A1").value as { result?: unknown }).result).toBe("cached");
    });


    it("calculates IF branches and preserves cached results for unsupported VLOOKUP formulas", () => {
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet("Lookup");
        sheet.getCell("A1").value = 12;
        sheet.getCell("B1").value = { formula: 'IF(A1>=10,"Pass","Fail")' };
        sheet.getCell("B2").value = { formula: 'IF(A1<10,"Pass","Fail")' };
        sheet.getCell("B3").value = {
            formula: 'VLOOKUP("Widget",A5:B6,2,FALSE)',
            result: 1250
        };

        recalculateWorksheetFormulas(sheet, workbook);

        expect(sheet.getCell("B1").value).toMatchObject({
            formula: 'IF(A1>=10,"Pass","Fail")',
            result: "Pass"
        });
        expect(sheet.getCell("B2").value).toMatchObject({
            formula: 'IF(A1<10,"Pass","Fail")',
            result: "Fail"
        });
        // VLOOKUP is not implemented by the lightweight in-app formula engine.
        // Its existing Excel-calculated cached result must remain intact.
        expect(sheet.getCell("B3").value).toMatchObject({
            formula: 'VLOOKUP("Widget",A5:B6,2,FALSE)',
            result: 1250
        });
    });

});