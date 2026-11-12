import ExcelJS from "exceljs";
import JSZip from "jszip";

export interface XlsxPackageSafetyReport {
    safeForExcelJsRoundTrip: boolean;
    unsupportedFeatures: string[];
}

const UNSUPPORTED_PACKAGE_PARTS: Array<{ label: string; pattern: RegExp }> = [
    { label: "external workbook links", pattern: /^xl\/externalLinks\//i },
    { label: "form controls", pattern: /^xl\/ctrlProps\//i },
    { label: "printer settings", pattern: /^xl\/printerSettings\//i },
    { label: "drawing objects (charts/shapes/complex drawings)", pattern: /^xl\/drawings\//i },
    { label: "VML drawings and legacy comment controls", pattern: /\.vml$/i },
    { label: "rich data", pattern: /^xl\/richData\//i },
    { label: "workbook metadata", pattern: /^xl\/metadata\.xml$/i },
    { label: "custom document properties", pattern: /^docProps\/custom\.xml$/i },
    { label: "custom ribbon UI", pattern: /^(?:userCustomization|customUI)\//i },
    { label: "custom XML data", pattern: /^customXml\//i },
    { label: "calculation chain", pattern: /^xl\/calcChain\.xml$/i },
    { label: "pivot tables and caches", pattern: /^xl\/pivot(?:Tables|Cache)\//i },
    { label: "slicers and timelines", pattern: /^xl\/(?:slicerCaches|slicers|timelines)\//i },
    { label: "charts", pattern: /^xl\/charts\//i },
    { label: "external data connections and queries", pattern: /^xl\/(?:connections\.xml|queryTables)\//i },
    { label: "threaded comments", pattern: /^xl\/(?:threadedComments|persons)\//i }
];

/**
 * Inspect package parts and extension markup that ExcelJS cannot guarantee
 * to preserve during a full workbook serialization.
 *
 * This is deliberately a fail-closed guard, not a claim that all other OOXML
 * constructs are losslessly round-tripped.
 */
export async function inspectXlsxPackageSafety(bytes: Uint8Array): Promise<XlsxPackageSafetyReport> {
    if (bytes.byteLength < 4 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
        throw new Error("The selected file is not a valid XLSX/ZIP workbook.");
    }

    const archive = await JSZip.loadAsync(bytes);
    const entries = Object.values(archive.files).filter(entry => !entry.dir);
    const unsupported = new Set<string>();

    for (const entry of entries) {
        for (const feature of UNSUPPORTED_PACKAGE_PARTS) {
            if (feature.pattern.test(entry.name)) unsupported.add(feature.label);
        }

        if (/\.xml$/i.test(entry.name)) {
            const xml = await entry.async("string");
            if (/<(?:[A-Za-z_][\w.-]*:)?extLst\b/i.test(xml)) {
                unsupported.add("OOXML extension metadata (extLst)");
            }
        }
    }

    const unsupportedFeatures = [...unsupported].sort((a, b) => a.localeCompare(b));
    return {
        safeForExcelJsRoundTrip: unsupportedFeatures.length === 0,
        unsupportedFeatures
    };
}

/**
 * Serialize a new workbook, or a previously inspected workbook whose source
 * package contains no known unsupported OOXML features.
 *
 * Imported source bytes are required for the safety check. Callers must retain
 * them while the workbook is being edited.
 */
export async function serializeXlsxWorkbook(
    workbook: ExcelJS.Workbook,
    sourceBytes?: Uint8Array
): Promise<Uint8Array> {
    if (sourceBytes) {
        const report = await inspectXlsxPackageSafety(sourceBytes);
        if (!report.safeForExcelJsRoundTrip) {
            throw new Error(
                "Export blocked to prevent loss of unsupported workbook features: " +
                report.unsupportedFeatures.join(", ") +
                ". Your original workbook has not been changed. Keep the original file and use a copy " +
                "until a preservation-safe editor is available."
            );
        }
    }

    return new Uint8Array(await workbook.xlsx.writeBuffer());
}

/**
 * Re-open XLSX bytes into a fresh workbook instance.
 * Reject obvious non-XLSX input before passing bytes to the ZIP parser.
 */
export async function loadXlsxWorkbook(bytes: Uint8Array): Promise<ExcelJS.Workbook> {
    if (bytes.byteLength === 0) {
        throw new Error("The selected file is empty. Choose a valid .xlsx workbook.");
    }

    // XLSX files are ZIP containers. ExcelJS performs the deeper archive and
    // workbook validation after this inexpensive signature check.
    if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
        throw new Error("The selected file is not a valid XLSX/ZIP workbook.");
    }

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(bytes as unknown as Parameters<typeof workbook.xlsx.load>[0]);
    return workbook;
}
