import ExcelJS from "exceljs";
import JSZip from "jszip";
import { describe, expect, it } from "vitest";

import { patchXlsxCellValues } from "./ooxmlCellPatch";

async function worksheetPartPaths(zip: JSZip): Promise<string[]> {
    const workbook = await zip.file("xl/workbook.xml")!.async("string");
    const relationships = await zip.file("xl/_rels/workbook.xml.rels")!.async("string");
    const targets = new Map<string, string>();
    for (const match of relationships.matchAll(/<Relationship\b[^>]*\/?\s*>/g)) {
        const id = /\bId="([^"]+)"/.exec(match[0])?.[1];
        const target = /\bTarget="([^"]+)"/.exec(match[0])?.[1];
        if (id && target && /\/worksheet$/.test(match[0].match(/\bType="([^"]+)"/)?.[1] ?? "")) {
            targets.set(id, target.startsWith("/") ? target.slice(1) : `xl/${target}`);
        }
    }
    return [...workbook.matchAll(/<sheet\b[^>]*\br:id="([^"]+)"[^>]*\/>/g)]
        .map(match => targets.get(match[1])!)
        .filter(Boolean);
}

describe("OOXML cell patch engine", () => {
    it("changes only the target worksheet part and preserves other package entries", async () => {
        const workbook = new ExcelJS.Workbook();
        const first = workbook.addWorksheet("Input");
        first.getCell("A1").value = "before";
        first.getCell("A1").font = { bold: true };
        first.getCell("B1").value = 10;
        const second = workbook.addWorksheet("Summary");
        second.getCell("A1").value = { formula: "Input!B1*2", result: 20 };

        workbook.calcProperties.calcMode = "manual";
        const originalBytes = new Uint8Array(await workbook.xlsx.writeBuffer());
        const originalZip = await JSZip.loadAsync(originalBytes);
        originalZip.file("customXml/opaque.bin", "preserve-this-package-part");
        const sourceBytes = await originalZip.generateAsync({ type: "uint8array" });
        const sourceZip = await JSZip.loadAsync(sourceBytes);
        const sheetPaths = await worksheetPartPaths(sourceZip);
        expect(sheetPaths).toHaveLength(2);

        const beforeEntries = new Map<string, string>();
        for (const [name, entry] of Object.entries(sourceZip.files)) {
            if (!entry.dir) beforeEntries.set(name, await entry.async("string"));
        }

        const patchedBytes = await patchXlsxCellValues(sourceBytes, [
            { sheetName: "Input", address: "A1", value: "changed & verified" },
            { sheetName: "Input", address: "C1", value: 42 },
            { sheetName: "Input", address: "B3", value: true },
            { sheetName: "Summary", address: "B2", value: { formula: "Input!C1+1", result: 43 } }
        ]);
        const patchedZip = await JSZip.loadAsync(patchedBytes);
        const patchedInputXml = await patchedZip.file(sheetPaths[0])!.async("string");
        expect(patchedInputXml).toMatch(/<dimension\b[^>]*ref="A1:C3"\/>/);
        expect(patchedInputXml).not.toContain("//>");
        const patchedWorkbookXml = await patchedZip.file("xl/workbook.xml")!.async("string");
        expect(patchedWorkbookXml).toMatch(/<calcPr[^>]*calcMode="auto"[^>]*fullCalcOnLoad="1"[^>]*forceFullCalc="1"\/>/);
        expect(patchedZip.file("xl/calcChain.xml")).toBeNull();

        for (const [name, entry] of Object.entries(patchedZip.files)) {
            if (entry.dir) continue;
            const after = await entry.async("string");
            if (sheetPaths.includes(name) || name === "xl/workbook.xml") {
                expect(after).not.toBe(beforeEntries.get(name));
            } else {
                expect(after).toBe(beforeEntries.get(name));
            }
        }

        expect(await patchedZip.file("customXml/opaque.bin")!.async("string"))
            .toBe("preserve-this-package-part");

        const restored = new ExcelJS.Workbook();
        await restored.xlsx.load(patchedBytes as unknown as Parameters<typeof restored.xlsx.load>[0]);
        const input = restored.getWorksheet("Input")!;
        const summary = restored.getWorksheet("Summary")!;
        expect(input.getCell("A1").value).toBe("changed & verified");
        expect(input.getCell("A1").font.bold).toBe(true);
        expect(input.getCell("C1").value).toBe(42);
        expect(input.getCell("B3").value).toBe(true);
        expect(summary.getCell("B2").value).toMatchObject({
            formula: "Input!C1+1",
            result: 43
        });
        expect(summary.getCell("A1").value).toMatchObject({
            formula: "Input!B1*2",
            result: 20
        });
    });

    it("marks an unchanged workbook for full recalculation when the patch list is empty", async () => {
        const workbook = new ExcelJS.Workbook();
        workbook.calcProperties.calcMode = "manual";
        workbook.addWorksheet("Sheet1").getCell("A1").value = 1;
        const source = new Uint8Array(await workbook.xlsx.writeBuffer());

        const exported = await patchXlsxCellValues(source, []);
        const zip = await JSZip.loadAsync(exported);
        const workbookXml = await zip.file("xl/workbook.xml")!.async("string");

        expect(workbookXml).toMatch(/<calcPr[^>]*calcMode="auto"[^>]*fullCalcOnLoad="1"[^>]*forceFullCalc="1"\/>/);
    });

    it("refuses to patch one cell inside a shared formula group", async () => {
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet("Sheet1");
        sheet.getCell("A1").value = 2;
        sheet.getCell("B1").value = { formula: "A1*2", result: 4 };
        const bytes = new Uint8Array(await workbook.xlsx.writeBuffer());
        const zip = await JSZip.loadAsync(bytes);
        const worksheet = zip.file("xl/worksheets/sheet1.xml")!;
        const xml = await worksheet.async("string");
        zip.file(
            "xl/worksheets/sheet1.xml",
            xml.replace("<f>A1*2</f>", '<f t="shared" si="0" ref="B1:B2">A1*2</f>')
        );
        const sharedFormulaBytes = await zip.generateAsync({ type: "uint8array" });

        await expect(patchXlsxCellValues(sharedFormulaBytes, [
            { sheetName: "Sheet1", address: "B1", value: { formula: "A1*3" } }
        ])).rejects.toThrow("belongs to a shared, array, or data-table formula");
    });

    it("writes blank cells and rejects duplicate or invalid cell patches", async () => {
        const workbook = new ExcelJS.Workbook();
        workbook.addWorksheet("Sheet1").getCell("A1").value = "value";
        const source = new Uint8Array(await workbook.xlsx.writeBuffer());

        await expect(patchXlsxCellValues(source, [
            { sheetName: "Sheet1", address: "A1", value: null },
            { sheetName: "Sheet1", address: "A1", value: "duplicate" }
        ])).rejects.toThrow("Duplicate cell patch: Sheet1!A1");

        await expect(patchXlsxCellValues(source, [
            { sheetName: "Sheet1", address: "A0", value: "invalid" }
        ])).rejects.toThrow("outside XLSX limits");

        const blanked = await patchXlsxCellValues(source, [
            { sheetName: "Sheet1", address: "A1", value: null }
        ]);
        const restored = new ExcelJS.Workbook();
        await restored.xlsx.load(blanked as unknown as Parameters<typeof restored.xlsx.load>[0]);
        expect(restored.getWorksheet("Sheet1")!.getCell("A1").value).toBeNull();
    });
});
