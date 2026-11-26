
import ExcelJS from "exceljs";
import JSZip from "jszip";
import { markXlsxForRecalculation } from "./ooxmlCellPatch";

export interface XlsxPackageSafetyReport {
    safeForExcelJsRoundTrip: boolean;
    unsupportedFeatures: string[];
}

// ExcelJS emits this fixed styles.xml extension block even for a new,
// otherwise ordinary workbook. It only declares default slicer/timeline
// styles; actual slicer/timeline package parts remain blocked below.
const EXCELJS_DEFAULT_STYLES_EXTENSIONS =
    '<extLst><ext uri="{EB79DEF2-80B8-43e5-95BD-54CBDDF9020C}" xmlns:x14="http://schemas.microsoft.com/office/spreadsheetml/2009/9/main"><x14:slicerStyles defaultSlicerStyle="SlicerStyleLight1"/></ext><ext uri="{9260A510-F301-46a8-8635-F512D64BE5F5}" xmlns:x15="http://schemas.microsoft.com/office/spreadsheetml/2010/11/main"><x15:timelineStyles defaultTimelineStyle="TimeSlicerStyleLight1"/></ext></extLst>';

function isKnownExcelJsStylesExtension(
    entryName: string,
    xml: string
): boolean {
    if (entryName.toLowerCase() !== "xl/styles.xml") {
        return false;
    }

    const matches = [...xml.matchAll(/<extLst\b[\s\S]*?<\/extLst>/gi)];

    return (
        matches.length === 1 &&
        matches[0][0] === EXCELJS_DEFAULT_STYLES_EXTENSIONS
    );
}

const UNSUPPORTED_PACKAGE_PARTS: Array<{
    label: string;
    pattern: RegExp;
}> = [
    {
        label: "external workbook links",
        pattern: /^xl\/externalLinks\//i
    },
    {
        label: "form controls",
        pattern: /^xl\/ctrlProps\//i
    },
    {
        label: "printer settings",
        pattern: /^xl\/printerSettings\//i
    },
    {
        label: "drawing objects (charts/shapes/complex drawings)",
        pattern: /^xl\/drawings\//i
    },
    {
        label: "VML drawings and legacy comment controls",
        pattern: /\.vml$/i
    },
    {
        label: "rich data",
        pattern: /^xl\/richData\//i
    },
    {
        label: "workbook metadata",
        pattern: /^xl\/metadata\.xml$/i
    },
    {
        label: "custom document properties",
        pattern: /^docProps\/custom\.xml$/i
    },
    {
        label: "custom ribbon UI",
        pattern: /^(?:userCustomization|customUI)\//i
    },
    {
        label: "custom XML data",
        pattern: /^customXml\//i
    },
    {
        label: "calculation chain",
        pattern: /^xl\/calcChain\.xml$/i
    },
    {
        label: "pivot tables and caches",
        pattern: /^xl\/pivot(?:Tables|Cache)\//i
    },
    {
        label: "slicers and timelines",
        pattern: /^xl\/(?:slicerCaches|slicers|timelines)\//i
    },
    {
        label: "charts",
        pattern: /^xl\/charts\//i
    },
    {
        label: "external data connections and queries",
        pattern: /^xl\/(?:connections\.xml|queryTables)\//i
    },
    {
        label: "threaded comments",
        pattern: /^xl\/(?:threadedComments|persons)\//i
    }
];

/**
 * Inspect package parts and extension markup that ExcelJS cannot guarantee
 * to preserve during a full workbook serialization.
 *
 * This is deliberately a fail-closed guard, not a claim that all other OOXML
 * constructs are losslessly round-tripped.
 */
export async function inspectXlsxPackageSafety(
    bytes: Uint8Array
): Promise<XlsxPackageSafetyReport> {
    if (
        bytes.byteLength < 4 ||
        bytes[0] !== 0x50 ||
        bytes[1] !== 0x4b
    ) {
        throw new Error(
            "The selected file is not a valid XLSX/ZIP workbook."
        );
    }

    const archive = await JSZip.loadAsync(bytes);
    const entries = Object.values(archive.files).filter(
        entry => !entry.dir
    );

    const unsupported = new Set<string>();

    for (const entry of entries) {
        for (const feature of UNSUPPORTED_PACKAGE_PARTS) {
            if (feature.pattern.test(entry.name)) {
                unsupported.add(feature.label);
            }
        }

        if (/\.xml$/i.test(entry.name)) {
            const xml = await entry.async("string");

            if (
                /<(?:[A-Za-z_][\w.-]*:)?extLst\b/i.test(xml) &&
                !isKnownExcelJsStylesExtension(entry.name, xml)
            ) {
                unsupported.add(
                    "OOXML extension metadata (extLst)"
                );
            }
        }
    }

    const unsupportedFeatures = [...unsupported].sort(
        (a, b) => a.localeCompare(b)
    );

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

    // Ensure spreadsheet applications recalculate formulas after opening an
    // exported workbook, even when the imported file was saved in manual mode.
    workbook.calcProperties.calcMode = "auto";
    workbook.calcProperties.fullCalcOnLoad = true;
    workbook.calcProperties.forceFullCalc = true;

    const serialized = new Uint8Array(
        await workbook.xlsx.writeBuffer()
    );

    // ExcelJS currently omits calcMode="auto" and forceFullCalc from its
    // workbook.xml output, so enforce the OOXML calculation flags in the ZIP.
    return markXlsxForRecalculation(serialized);
}

/**
 * Normalize HTML-style void tags embedded in VML.
 *
 * Excel may write <br> inside VML textboxes. Although this is accepted
 * by Excel, it is not well-formed XML and saxes (used by ExcelJS) rejects it.
 *
 * Only VML parts are normalized. The original source bytes are never changed.
 */
async function normalizeVmlForExcelJs(
    bytes: Uint8Array
): Promise<Uint8Array> {
    const archive = await JSZip.loadAsync(bytes);
    let changed = false;

    for (const entry of Object.values(archive.files)) {
        if (entry.dir || !/\.vml$/i.test(entry.name)) {
            continue;
        }

        const xml = await entry.async("string");

        // Convert <br> and <br ...> to XML-compatible self-closing tags.
        // Existing <br/> and <br /> tags are left unchanged.
        const normalized = xml.replace(
            /<br\b([^>]*?)(\/?)>/gi,
            (
                match: string,
                attributes: string,
                slash: string
            ) => {
                return slash
                    ? match
                    : `<br${attributes}/>`;
            }
        );

        if (normalized !== xml) {
            archive.file(entry.name, normalized);
            changed = true;
        }
    }

    // Return the original bytes if no VML normalization was necessary.
    if (!changed) {
        return bytes;
    }

    return archive.generateAsync({
        type: "uint8array"
    });
}

/**
 * Load an XLSX workbook into a fresh ExcelJS instance.
 *
 * VML compatibility normalization is performed in memory only.
 * The original source bytes remain unchanged for export safety checks.
 */
export async function loadXlsxWorkbook(
    bytes: Uint8Array
): Promise<ExcelJS.Workbook> {
    if (bytes.byteLength === 0) {
        throw new Error(
            "The selected file is empty. Choose a valid .xlsx workbook."
        );
    }

    if (
        bytes[0] !== 0x50 ||
        bytes[1] !== 0x4b
    ) {
        throw new Error(
            "The selected file is not a valid XLSX/ZIP workbook."
        );
    }

    const compatibleBytes = await normalizeVmlForExcelJs(bytes);

    const workbook = new ExcelJS.Workbook();

    await workbook.xlsx.load(
        compatibleBytes as unknown as Parameters<
            typeof workbook.xlsx.load
        >[0]
    );

    return workbook;
}
