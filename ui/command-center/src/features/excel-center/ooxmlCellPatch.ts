import JSZip from "jszip";

export type OoxmlCellValue =
    | string
    | number
    | boolean
    | null
    | {
        formula: string;
        result?: string | number | boolean | null;
    };

export interface OoxmlCellPatch {
    sheetName: string;
    address: string;
    value: OoxmlCellValue;
}

function decodeXml(value: string): string {
    return value
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&amp;/g, "&");
}

function escapeXml(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

function attributesOf(tag: string): Record<string, string> {
    const attributes: Record<string, string> = {};
    for (const match of tag.matchAll(/([\w:.-]+)\s*=\s*("([^"]*)"|'([^']*)')/g)) {
        attributes[match[1]] = decodeXml(match[3] ?? match[4] ?? "");
    }
    return attributes;
}

function columnNumber(address: string): number {
    const letters = /^\$?([A-Z]{1,3})\$?\d+$/i.exec(address)?.[1];
    if (!letters) throw new Error(`Invalid cell address: ${address}`);
    return [...letters.toUpperCase()].reduce(
        (value, character) => value * 26 + character.charCodeAt(0) - 64,
        0
    );
}

function cellCoordinates(address: string): { row: number; column: number; normalized: string } {
    const match = /^\$?([A-Z]{1,3})\$?(\d+)$/i.exec(address);
    if (!match) throw new Error(`Invalid cell address: ${address}`);
    const row = Number(match[2]);
    const column = columnNumber(address);
    if (!Number.isSafeInteger(row) || row < 1 || row > 1_048_576 || column > 16_384) {
        throw new Error(`Cell address is outside XLSX limits: ${address}`);
    }
    return { row, column, normalized: match[1].toUpperCase() + row };
}

function relationshipTargetPath(target: string): string {
    const normalized = target.replace(/\\/g, "/");
    const joined = normalized.startsWith("/")
        ? normalized.slice(1)
        : `xl/${normalized}`;
    const parts: string[] = [];
    for (const part of joined.split("/")) {
        if (!part || part === ".") continue;
        if (part === "..") parts.pop();
        else parts.push(part);
    }
    return parts.join("/");
}

async function worksheetPaths(zip: JSZip): Promise<Map<string, string>> {
    const workbookEntry = zip.file("xl/workbook.xml");
    const relationshipsEntry = zip.file("xl/_rels/workbook.xml.rels");
    if (!workbookEntry || !relationshipsEntry) {
        throw new Error("The XLSX package is missing workbook metadata.");
    }

    const [workbookXml, relationshipsXml] = await Promise.all([
        workbookEntry.async("string"),
        relationshipsEntry.async("string")
    ]);

    const targets = new Map<string, string>();
    for (const match of relationshipsXml.matchAll(/<Relationship\b[^>]*\/?\s*>/g)) {
        const attributes = attributesOf(match[0]);
        if (attributes.Id && attributes.Target && attributes.Type?.endsWith("/worksheet")) {
            targets.set(attributes.Id, relationshipTargetPath(attributes.Target));
        }
    }

    const result = new Map<string, string>();
    for (const match of workbookXml.matchAll(/<sheet\b[^>]*\/?\s*>/g)) {
        const attributes = attributesOf(match[0]);
        const relationshipId = attributes["r:id"];
        if (!attributes.name || !relationshipId) continue;
        const target = targets.get(relationshipId);
        if (!target) throw new Error(`Worksheet relationship not found for "${attributes.name}".`);
        result.set(attributes.name, target);
    }
    return result;
}

function updateWorksheetDimension(xml: string, addresses: readonly string[]): string {
    const dimension = /<dimension\b([^>]*\bref=["']([^"']+)["'][^>]*)\/?\s*>/i.exec(xml);
    if (!dimension) return xml;

    const existingRange = dimension[2].split(":");
    const first = cellCoordinates(existingRange[0]);
    const last = cellCoordinates(existingRange[1] ?? existingRange[0]);
    let minRow = Math.min(first.row, last.row);
    let maxRow = Math.max(first.row, last.row);
    let minColumn = Math.min(first.column, last.column);
    let maxColumn = Math.max(first.column, last.column);

    for (const address of addresses) {
        const cell = cellCoordinates(address);
        minRow = Math.min(minRow, cell.row);
        maxRow = Math.max(maxRow, cell.row);
        minColumn = Math.min(minColumn, cell.column);
        maxColumn = Math.max(maxColumn, cell.column);
    }

    const columnName = (column: number): string => {
        let current = column;
        let label = "";
        while (current > 0) {
            const remainder = (current - 1) % 26;
            label = String.fromCharCode(65 + remainder) + label;
            current = Math.floor((current - 1) / 26);
        }
        return label;
    };
    const range = minRow === maxRow && minColumn === maxColumn
        ? `${columnName(minColumn)}${minRow}`
        : `${columnName(minColumn)}${minRow}:${columnName(maxColumn)}${maxRow}`;
    const attributes = dimension[1]
        .replace(
            /\bref=["'][^"']+["']/i,
            "ref=\"" + range + "\""
        )
        .replace(/\s*\/\s*$/, "");
    const replacement = `<dimension${attributes}/>`;
    return xml.slice(0, dimension.index) + replacement +
        xml.slice(dimension.index + dimension[0].length);
}

function encodeCellValue(value: OoxmlCellValue): { type: string; body: string } {
    if (value === null) return { type: "", body: "" };

    if (typeof value === "object") {
        if (!value.formula.trim()) throw new Error("A formula patch cannot be empty.");
        const result = value.result;
        const resultType = typeof result === "string" ? ' t="str"' :
            typeof result === "boolean" ? ' t="b"' : "";
        const resultXml = result === null || result === undefined
            ? ""
            : `<v>${typeof result === "boolean" ? (result ? "1" : "0") : escapeXml(String(result))}</v>`;
        return {
            type: resultType,
            body: `<f>${escapeXml(value.formula)}</f>${resultXml}`
        };
    }

    if (typeof value === "string") {
        return {
            type: ' t="inlineStr"',
            body: `<is><t xml:space="preserve">${escapeXml(value)}</t></is>`
        };
    }

    if (typeof value === "boolean") {
        return { type: ' t="b"', body: `<v>${value ? "1" : "0"}</v>` };
    }

    if (!Number.isFinite(value)) {
        throw new Error("XLSX numeric cell values must be finite.");
    }
    return { type: "", body: `<v>${String(value)}</v>` };
}

function markWorkbookForRecalculation(xml: string): string {
    const calcPr = /<calcPr\b([^>]*?)(?:\/>|>([\s\S]*?)<\/calcPr>)/i.exec(xml);
    if (calcPr) {
        const attributes = calcPr[1]
            .replace(/\s+calcMode\s*=\s*(?:"[^"]*"|'[^']*')/i, "")
            .replace(/\s+fullCalcOnLoad\s*=\s*(?:"[^"]*"|'[^']*')/i, "")
            .replace(/\s+forceFullCalc\s*=\s*(?:"[^"]*"|'[^']*')/i, "");
        const replacement = `<calcPr${attributes} calcMode="auto" fullCalcOnLoad="1" forceFullCalc="1"/>`;
        return xml.slice(0, calcPr.index) + replacement + xml.slice(calcPr.index + calcPr[0].length);
    }

    const extensionList = /<extLst\b/i.exec(xml);
    const insertionPoint = extensionList?.index ?? xml.lastIndexOf("</workbook>");
    if (insertionPoint < 0) throw new Error("Workbook XML has no closing workbook element.");
    return xml.slice(0, insertionPoint) +
        '<calcPr calcMode="auto" fullCalcOnLoad="1" forceFullCalc="1"/>' +
        xml.slice(insertionPoint);
}

/**
 * Update only workbook calculation metadata while preserving all other
 * package parts. Used when exporting an unchanged workbook as well as after
 * ExcelJS serialization.
 */
export async function markXlsxForRecalculation(
    sourceBytes: Uint8Array
): Promise<Uint8Array> {
    if (sourceBytes.length < 4 || sourceBytes[0] !== 0x50 || sourceBytes[1] !== 0x4b) {
        throw new Error("The selected file is not a valid XLSX/ZIP workbook.");
    }

    const zip = await JSZip.loadAsync(sourceBytes);
    const workbookEntry = zip.file("xl/workbook.xml");
    if (!workbookEntry) throw new Error("The XLSX package is missing xl/workbook.xml.");

    zip.file(
        "xl/workbook.xml",
        markWorkbookForRecalculation(await workbookEntry.async("string"))
    );
    await invalidateCalculationChain(zip);

    return zip.generateAsync({
        type: "uint8array",
        compression: "DEFLATE",
        compressionOptions: { level: 6 }
    });
}

async function invalidateCalculationChain(zip: JSZip): Promise<void> {
    zip.remove("xl/calcChain.xml");
    const relationships = zip.file("xl/_rels/workbook.xml.rels");
    if (relationships) {
        const xml = await relationships.async("string");
        zip.file(
            "xl/_rels/workbook.xml.rels",
            xml.replace(/<Relationship\b(?=[^>]*\bType=["'][^"']*\/calcChain["'])[^>]*\/?\s*>/gi, "")
        );
    }
    const contentTypes = zip.file("[Content_Types].xml");
    if (contentTypes) {
        const xml = await contentTypes.async("string");
        zip.file(
            "[Content_Types].xml",
            xml.replace(/<Override\b(?=[^>]*\bPartName=["']\/xl\/calcChain\.xml["'])[^>]*\/?\s*>/gi, "")
        );
    }
}

function replaceCell(xml: string, address: string, value: OoxmlCellValue): string {
    const encoded = encodeCellValue(value);
    const escapedAddress = address.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const cellPattern = new RegExp(
        `<c\\b([^>]*\\br=["']${escapedAddress}["'][^>]*)>([\\s\\S]*?)<\\/c>|<c\\b([^>]*\\br=["']${escapedAddress}["'][^>]*)\\s*\\/>`,
        "i"
    );
    const match = cellPattern.exec(xml);

    if (match) {
        const rawTagAttributes = match[1] ?? match[3] ?? "";
        const safeAttributes = rawTagAttributes.replace(/\s+t\s*=\s*("[^"]*"|'[^']*')/i, "");
        const originalChildren = match[2] ?? "";
        if (/<(?:extLst|cellMetadata|phoneticPr)\b/i.test(originalChildren)) {
            throw new Error(`Cell ${address} contains extension or phonetic metadata that cannot be safely rewritten.`);
        }
        const formulaTag = /<f\b([^>]*)>/i.exec(originalChildren);
        if (formulaTag && /\bt\s*=\s*["'](?:shared|array|dataTable)["']/i.test(formulaTag[1])) {
            throw new Error(`Cell ${address} belongs to a shared, array, or data-table formula and cannot be patched independently.`);
        }
        const preservedChildren = originalChildren.replace(
            /<(?:f|v|is)\b[^>]*(?:\/>|>[\s\S]*?<\/(?:f|v|is)\s*>)/gi,
            ""
        );
        const replacement = `<c${safeAttributes}${encoded.type}>${encoded.body}${preservedChildren}</c>`;
        return xml.slice(0, match.index) + replacement + xml.slice(match.index + match[0].length);
    }

    return insertCell(xml, address, encoded);
}

function insertCell(
    xml: string,
    address: string,
    encoded: { type: string; body: string }
): string {
    const { row, column, normalized } = cellCoordinates(address);
    const rowPattern = new RegExp(
        `<row\\b([^>]*\\br=["']${row}["'][^>]*)>([\\s\\S]*?)<\\/row>|<row\\b([^>]*\\br=["']${row}["'][^>]*)\\s*\\/>`,
        "i"
    );
    const rowMatch = rowPattern.exec(xml);
    const cellXml = `<c r="${normalized}"${encoded.type}>${encoded.body}</c>`;

    if (rowMatch) {
        const attrs = rowMatch[1] ?? rowMatch[3] ?? "";
        const inner = rowMatch[2] ?? "";
        const cells = [...inner.matchAll(/<c\b[^>]*\br=["']([^"']+)["'][^>]*(?:\/>|>[\s\S]*?<\/c\s*>)/gi)];
        const nextCell = cells.find(item => columnNumber(item[1]) > column);
        const rowExtension = /<extLst\b/i.exec(inner);
        const insertionPoint = nextCell?.index ?? rowExtension?.index ?? inner.length;
        const replacement = `<row${attrs}>${inner.slice(0, insertionPoint)}${cellXml}${inner.slice(insertionPoint)}</row>`;
        return xml.slice(0, rowMatch.index) + replacement + xml.slice(rowMatch.index + rowMatch[0].length);
    }

    const sheetData = /<sheetData\b[^>]*>([\s\S]*?)<\/sheetData>/i.exec(xml);
    if (!sheetData) throw new Error("Worksheet XML has no sheetData element.");
    const newRow = `<row r="${row}">${cellXml}</row>`;
    const rows = [...sheetData[1].matchAll(/<row\b[^>]*\br=["'](\d+)["'][^>]*(?:\/>|>[\s\S]*?<\/row\s*>)/gi)];
    const nextRow = rows.find(item => Number(item[1]) > row);
    const insertionPoint = nextRow?.index ?? sheetData[1].length;
    const updatedRows = sheetData[1].slice(0, insertionPoint) + newRow + sheetData[1].slice(insertionPoint);
    const replacement = sheetData[0].replace(sheetData[1], updatedRows);
    return xml.slice(0, sheetData.index) + replacement + xml.slice(sheetData.index + sheetData[0].length);
}

/**
 * Patch only worksheet cell XML inside the original ZIP package.
 * Every other package entry keeps its uncompressed content unchanged. JSZip
 * rebuilds the ZIP container, so compressed byte streams and ZIP metadata may
 * differ. This deliberately supports cell values/formulas
 * only; callers must reject style, drawing, sheet-layout, and workbook-structure
 * edits until those have dedicated relationship-aware patchers.
 */
export async function patchXlsxCellValues(
    sourceBytes: Uint8Array,
    patches: readonly OoxmlCellPatch[]
): Promise<Uint8Array> {
    if (sourceBytes.length < 4 || sourceBytes[0] !== 0x50 || sourceBytes[1] !== 0x4b) {
        throw new Error("The selected file is not a valid XLSX/ZIP workbook.");
    }
    if (patches.length === 0) return markXlsxForRecalculation(sourceBytes);

    const zip = await JSZip.loadAsync(sourceBytes);
    const paths = await worksheetPaths(zip);
    const grouped = new Map<string, OoxmlCellPatch[]>();

    for (const patch of patches) {
        const path = paths.get(patch.sheetName);
        if (!path) throw new Error(`Worksheet "${patch.sheetName}" was not found in the source workbook.`);
        const group = grouped.get(path) ?? [];
        group.push({ ...patch, address: cellCoordinates(patch.address).normalized });
        grouped.set(path, group);
    }

    for (const [path, sheetPatches] of grouped) {
        const entry = zip.file(path);
        if (!entry) throw new Error(`Worksheet package part is missing: ${path}`);
        let xml = await entry.async("string");
        const seen = new Set<string>();
        for (const patch of sheetPatches) {
            const address = patch.address.toUpperCase();
            if (seen.has(address)) throw new Error(`Duplicate cell patch: ${patch.sheetName}!${address}`);
            seen.add(address);
            xml = replaceCell(xml, address, patch.value);
        }
        xml = updateWorksheetDimension(
            xml,
            sheetPatches.map(patch => patch.address)
        );
        zip.file(path, xml);
    }

    // Any edited input may affect formulas elsewhere in the workbook.
    // Force Excel to recalculate and remove a now-stale calculation chain.
    const workbookEntry = zip.file("xl/workbook.xml");
    if (!workbookEntry) throw new Error("The XLSX package is missing xl/workbook.xml.");
    zip.file("xl/workbook.xml", markWorkbookForRecalculation(await workbookEntry.async("string")));
    await invalidateCalculationChain(zip);

    return zip.generateAsync({
        type: "uint8array",
        compression: "DEFLATE",
        compressionOptions: { level: 6 }
    });
}
