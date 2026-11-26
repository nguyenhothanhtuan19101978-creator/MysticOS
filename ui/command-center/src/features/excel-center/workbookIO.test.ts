import ExcelJS from "exceljs";
import JSZip from "jszip";
import { describe, expect, it } from "vitest";

import { inspectXlsxPackageSafety, loadXlsxWorkbook, serializeXlsxWorkbook } from "./workbookIO";
import { recalculateWorkbookFormulas } from "./workbookFormulaEngine";

describe("Excel Center XLSX round-trip", () => {
    it("rejects empty input with a clear validation error", async () => {
        await expect(loadXlsxWorkbook(new Uint8Array())).rejects.toThrow(
            "The selected file is empty. Choose a valid .xlsx workbook."
        );
    });

    it("rejects non-XLSX input before invoking the ZIP parser", async () => {
        await expect(loadXlsxWorkbook(new TextEncoder().encode("not an Excel workbook"))).rejects.toThrow(
            "The selected file is not a valid XLSX/ZIP workbook."
        );
    });

    it("rejects a ZIP-signature file that is not a valid workbook archive", async () => {
        await expect(loadXlsxWorkbook(new Uint8Array([0x50, 0x4b, 0x03, 0x04]))).rejects.toThrow();
    });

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
    it("preserves common XLSX formatting, dates, merged cells, and worksheet layout", async () => {
        const source = new ExcelJS.Workbook();
        source.created = new Date("2026-10-01T00:00:00.000Z");

        const sheet = source.addWorksheet("Formatted Report", {
            views: [{ state: "frozen", xSplit: 1, ySplit: 1 }]
        });
        sheet.columns = [
            { header: "Item", key: "item", width: 24 },
            { header: "Amount", key: "amount", width: 16 },
            { header: "Recorded", key: "recorded", width: 22 }
        ];
        sheet.mergeCells("A1:C1");
        sheet.getCell("A1").value = "Monthly Report";
        sheet.getCell("A1").font = { bold: true, size: 16, color: { argb: "FF1F4E78" } };
        sheet.getCell("A1").alignment = { horizontal: "center", vertical: "middle" };
        sheet.getCell("A2").value = "Widget";
        sheet.getCell("B2").value = 1250.5;
        sheet.getCell("B2").numFmt = '#,##0.00';
        sheet.getCell("C2").value = new Date("2026-10-15T12:30:00.000Z");
        sheet.getCell("A2").fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FFE2F0D9" }
        };

        const bytes = await serializeXlsxWorkbook(source);
        expect(bytes[0]).toBe(0x50);
        expect(bytes[1]).toBe(0x4b);

        const restored = await loadXlsxWorkbook(bytes);
        const report = restored.getWorksheet("Formatted Report");
        expect(report).toBeDefined();
        expect(report?.getCell("A1").value).toBe("Monthly Report");
        expect(report?.getCell("A1").font).toMatchObject({ bold: true, size: 16 });
        expect(report?.getCell("A1").alignment).toMatchObject({ horizontal: "center", vertical: "middle" });
        expect(report?.getCell("A2").fill).toMatchObject({
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FFE2F0D9" }
        });
        expect(report?.getCell("B2").value).toBe(1250.5);
        expect(report?.getCell("B2").numFmt).toBe('#,##0.00');
        expect(report?.getCell("C2").value).toBeInstanceOf(Date);
        expect((report?.getCell("C2").value as Date).toISOString()).toBe("2026-10-15T12:30:00.000Z");
        expect(report?.getCell("A1").isMerged).toBe(true);
        expect(report?.getColumn(1).width).toBe(24);
        expect(report?.views[0]).toMatchObject({ state: "frozen", xSplit: 1, ySplit: 1 });
    });


    it("preserves worksheet visibility, hyperlinks, validations, comments, supported conditional formatting, and embedded images", async () => {
        const source = new ExcelJS.Workbook();
        const visible = source.addWorksheet("Visible Report");
        const hidden = source.addWorksheet("Hidden Data");
        const veryHidden = source.addWorksheet("Very Hidden Config");

        hidden.state = "hidden";
        veryHidden.state = "veryHidden";

        visible.getCell("A1").value = {
            text: "Documentation",
            hyperlink: "https://example.com/docs",
            tooltip: "Open documentation"
        };
        visible.getCell("B2").dataValidation = {
            type: "whole",
            operator: "between",
            formulae: [1, 10],
            allowBlank: true,
            showErrorMessage: true,
            errorTitle: "Out of range",
            error: "Enter a whole number from 1 to 10."
        };
        visible.getCell("C3").value = "Commented cell";
        visible.getCell("C3").note = "Synthetic workbook comment";

        visible.addConditionalFormatting({
            ref: "D2:D8",
            rules: [
                {
                    type: "expression",
                    priority: 1,
                    formulae: ["D2>0"],
                    style: {
                        font: { bold: true },
                        fill: {
                            type: "pattern",
                            pattern: "solid",
                            bgColor: { argb: "FFFFE699" }
                        }
                    }
                }
            ]
        });

        const onePixelPng =
            "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
        const imageId = source.addImage({ base64: onePixelPng, extension: "png" });
        visible.addImage(imageId, "E2:F4");

        const restored = await loadXlsxWorkbook(await serializeXlsxWorkbook(source));
        const restoredVisible = restored.getWorksheet("Visible Report");
        const restoredHidden = restored.getWorksheet("Hidden Data");
        const restoredVeryHidden = restored.getWorksheet("Very Hidden Config");

        expect(restored.worksheets.map(worksheet => worksheet.name)).toEqual([
            "Visible Report",
            "Hidden Data",
            "Very Hidden Config"
        ]);
        expect(restoredVisible?.state).toBe("visible");
        expect(restoredHidden?.state).toBe("hidden");
        expect(restoredVeryHidden?.state).toBe("veryHidden");

        expect(restoredVisible?.getCell("A1").value).toMatchObject({
            text: "Documentation",
            hyperlink: "https://example.com/docs"
        });
        // ExcelJS 4.4.0 writes hyperlink tooltips to worksheet XML but drops
        // them while reconciling hyperlinks during XLSX load.
        expect(restoredVisible?.getCell("A1").value).not.toHaveProperty("tooltip");
        expect(restoredVisible?.getCell("B2").dataValidation).toMatchObject({
            type: "whole",
            operator: "between",
            formulae: [1, 10],
            allowBlank: true,
            showErrorMessage: true,
            errorTitle: "Out of range"
        });
        expect(restoredVisible?.getCell("C3").value).toBe("Commented cell");
        expect(restoredVisible?.getCell("C3").note).toBe("Synthetic workbook comment");

        const restoredConditionalFormatting = (
            restoredVisible!.model as unknown as {
                conditionalFormattings: Array<{
                    ref: string;
                    rules: Array<{ type: string; formulae?: string[] }>;
                }>;
            }
        ).conditionalFormattings;
        expect(restoredConditionalFormatting).toHaveLength(1);
        expect(restoredConditionalFormatting[0]).toMatchObject({
            ref: "D2:D8",
            rules: [{ type: "expression", formulae: ["D2>0"] }]
        });

        expect(restoredVisible?.getImages()).toHaveLength(1);
    });


    it("allows round-trip serialization when the source package has no known unsupported OOXML features", async () => {
        const source = new ExcelJS.Workbook();
        source.addWorksheet("Safe");
        const bytes = await serializeXlsxWorkbook(source);
        const report = await inspectXlsxPackageSafety(bytes);

        expect(report.safeForExcelJsRoundTrip).toBe(true);
        expect(report.unsupportedFeatures).toEqual([]);
    });

    it("still rejects unknown styles.xml extension metadata", async () => {
        const zip = new JSZip();
        zip.file(
            "xl/styles.xml",
            '<styleSheet><extLst><ext uri="{UNKNOWN}"><customFeature/></ext></extLst></styleSheet>'
        );
        const bytes = await zip.generateAsync({ type: "uint8array" });

        const report = await inspectXlsxPackageSafety(bytes);

        expect(report.safeForExcelJsRoundTrip).toBe(false);
        expect(report.unsupportedFeatures).toContain("OOXML extension metadata (extLst)");
    });

    it("detects package parts and extension metadata that must fail closed", async () => {
        const zip = new JSZip();
        zip.file("xl/externalLinks/externalLink1.xml", "<externalLink/>");
        zip.file("xl/ctrlProps/ctrlProp1.xml", "<formControlPr/>");
        zip.file("xl/worksheets/sheet1.xml", "<worksheet><extLst/></worksheet>");
        const bytes = await zip.generateAsync({ type: "uint8array" });

        const report = await inspectXlsxPackageSafety(bytes);

        expect(report.safeForExcelJsRoundTrip).toBe(false);
        expect(report.unsupportedFeatures).toContain("external workbook links");
        expect(report.unsupportedFeatures).toContain("form controls");
        expect(report.unsupportedFeatures).toContain("OOXML extension metadata (extLst)");
    });

    it("blocks ExcelJS serialization when the imported package has unsupported features", async () => {
        const source = new ExcelJS.Workbook();
        source.addWorksheet("Edited");
        const zip = new JSZip();
        zip.file("xl/externalLinks/externalLink1.xml", "<externalLink/>");
        const sourceBytes = await zip.generateAsync({ type: "uint8array" });

        await expect(serializeXlsxWorkbook(source, sourceBytes)).rejects.toThrow(
            "Export blocked to prevent loss of unsupported workbook features: external workbook links"
        );
    });


    it("calculates SUM over a cell range and preserves the formula and cached result after XLSX round-trip", async () => {
        const source = new ExcelJS.Workbook();
        const sheet = source.addWorksheet("Calculations");
        sheet.getCell("A1").value = 10;
        sheet.getCell("A2").value = 20;
        sheet.getCell("A3").value = 30;
        sheet.getCell("B1").value = { formula: "SUM(A1:A3)" };

        recalculateWorkbookFormulas(source);

        expect(sheet.getCell("B1").value).toMatchObject({
            formula: "SUM(A1:A3)",
            result: 60
        });

        const restored = await loadXlsxWorkbook(
            await serializeXlsxWorkbook(source)
        );
        const restoredFormula = restored.getWorksheet("Calculations")?.getCell("B1").value;

        expect(restoredFormula).toMatchObject({
            formula: "SUM(A1:A3)",
            result: 60
        });
        expect(restored.getWorksheet("Calculations")?.getCell("A3").value).toBe(30);
    });


    it("round-trips IF formulas together with currency formats, borders, and merged-cell layout", async () => {
        const source = new ExcelJS.Workbook();
        const sheet = source.addWorksheet("Compatibility");
        sheet.getCell("A1").value = "Revenue";
        sheet.getCell("B1").value = 1250.5;
        sheet.getCell("B1").numFmt = '"₫"#,##0.00';
        sheet.getCell("B1").border = {
            top: { style: "thin", color: { argb: "FF1F4E78" } },
            bottom: { style: "double", color: { argb: "FF1F4E78" } }
        };
        sheet.getCell("C1").value = { formula: 'IF(B1>1000,"High","Low")', result: "High" };
        sheet.mergeCells("A3:C3");
        sheet.getCell("A3").value = "Merged note";

        const restored = await loadXlsxWorkbook(await serializeXlsxWorkbook(source));
        const result = restored.getWorksheet("Compatibility");
        expect(result?.getCell("B1").value).toBe(1250.5);
        expect(result?.getCell("B1").numFmt).toBe('"₫"#,##0.00');
        expect(result?.getCell("B1").border).toMatchObject({
            top: { style: "thin", color: { argb: "FF1F4E78" } },
            bottom: { style: "double", color: { argb: "FF1F4E78" } }
        });
        expect(result?.getCell("C1").value).toMatchObject({
            formula: 'IF(B1>1000,"High","Low")',
            result: "High"
        });
        expect(result?.getCell("A3").isMerged).toBe(true);
        expect(result?.getCell("A3").value).toBe("Merged note");
    });


    it("overrides manual calculation mode and requests full recalculation on XLSX export", async () => {
        const source = new ExcelJS.Workbook();
        source.calcProperties.calcMode = "manual";
        const sheet = source.addWorksheet("Manual Calculation");
        sheet.getCell("A1").value = 2;
        sheet.getCell("B1").value = { formula: "A1*3", result: 6 };

        const bytes = await serializeXlsxWorkbook(source);
        const zip = await JSZip.loadAsync(bytes);
        const workbookXml = await zip.file("xl/workbook.xml")!.async("string");

        expect(workbookXml).toMatch(/<calcPr[^>]*calcMode="auto"/);
        expect(workbookXml).toMatch(/<calcPr[^>]*fullCalcOnLoad="1"/);
        expect(workbookXml).toMatch(/<calcPr[^>]*forceFullCalc="1"/);

        const restored = await loadXlsxWorkbook(bytes);
        expect(restored.getWorksheet("Manual Calculation")?.getCell("B1").value)
            .toMatchObject({ formula: "A1*3", result: 6 });
    });

});