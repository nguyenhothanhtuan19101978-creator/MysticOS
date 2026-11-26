import { useEffect, useRef, useState } from "react";
import type {
    CSSProperties,
    ClipboardEvent as ReactClipboardEvent,
    KeyboardEvent as ReactKeyboardEvent,
    UIEvent as ReactUIEvent,
    PointerEvent as ReactPointerEvent
} from "react";
import ExcelJS from "exceljs";
import { loadXlsxWorkbook, serializeXlsxWorkbook } from "./workbookIO";
import { getExcelColor } from "./excelDisplayColor";
import { markXlsxForRecalculation, patchXlsxCellValues, type OoxmlCellPatch, type OoxmlCellValue } from "./ooxmlCellPatch";
import { recalculateWorkbookFormulas } from "./workbookFormulaEngine";
import { lookupCsdlValue } from "./csdlLookupClient";
import { decryptWorkbookBytes, encryptWorkbookBytes } from "./passwordProtectionClient";
import { saveFile } from "../../core/files/UniversalFileSave";

interface Props {
    onClose: () => void;
}

type PasswordDialogMode = "open" | "save";

interface WorksheetSnapshot {
    id: number;
    name: string;
    rowCount: number;
    columnCount: number;
    visibleRows: number[];
    visibleColumns: number[];
    values: unknown[][];
    formattedDates: Record<string, string>;
    columnWidths: Record<number, number>;
    rowHeights: Record<number, number>;
    cellBorders: Record<string, CSSProperties>;
    cellStyles: Record<string, CSSProperties>;
    mergedCells: string[];
    leftColumnSpacerWidth: number;
    rightColumnSpacerWidth: number;
}

interface CsdlFormulaMatch {
    lookupAddress: string;
    range: string;
    columnIndex: number;
}

interface CsdlLookupJob {
    worksheet: ExcelJS.Worksheet;
    cell: ExcelJS.Cell;
    lookupValue: string | number | boolean;
    range: string;
    columnIndex: number;
    formula: string;
}

interface CellHistoryChange {
    address: string;
    before: ExcelJS.CellValue;
    after: ExcelJS.CellValue;
}

interface CellHistoryAction {
    sheetId: number;
    changes: CellHistoryChange[];
}

interface ResizeDrag {
    axis: "column" | "row";
    sheetId: number;
    index: number;
    startCoordinate: number;
    startSize: number;
}

function cloneUnknownValue(value: unknown): unknown {
    if (value instanceof Date) return new Date(value.getTime());

    if (Array.isArray(value)) {
        return value.map(item => cloneUnknownValue(item));
    }

    if (value && typeof value === "object") {
        return Object.fromEntries(
            Object.entries(value).map(([key, item]) => [
                key,
                cloneUnknownValue(item)
            ])
        );
    }

    return value;
}

function cloneCellValue(value: ExcelJS.CellValue): ExcelJS.CellValue {
    return cloneUnknownValue(value) as unknown as ExcelJS.CellValue;
}

const MAX_VISIBLE_ROWS = 100;
const MAX_VISIBLE_COLUMNS = 26;

// Excel stores column widths in character units and row heights in points.
// Convert both to CSS pixels so the grid matches Excel at 100% zoom.
function excelColumnWidthToPixels(width: number): number {
    if (!Number.isFinite(width) || width <= 0) return 0;
    return Math.max(1, Math.floor(width * 7 + 5));
}

function excelRowHeightToPixels(height: number): number {
    if (!Number.isFinite(height) || height <= 0) return 0;
    return Math.max(1, height * 4 / 3);
}

const XLSX_MIME =
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

function isOfficeEncryptedContainer(bytes: Uint8Array): boolean {
    const signature = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
    return bytes.length >= signature.length &&
        signature.every((value, index) => bytes[index] === value);
}

function getVisibleIndexes(
    total: number,
    limit: number,
    isHidden: (index: number) => boolean,
    startIndex = 1
): number[] {
    const visible: number[] = [];

    for (let index = Math.max(1, startIndex); index <= total && visible.length < limit; index++) {
        if (!isHidden(index)) visible.push(index);
    }

    return visible;
}

function getFirstVisibleColumn(
    worksheet: ExcelJS.Worksheet,
    scrollLeft: number
): number {
    if (scrollLeft <= 0) return 1;

    let accumulatedWidth = 0;
    let firstVisibleColumn = 1;

    for (let index = 1; index <= worksheet.columnCount; index++) {
        const column = worksheet.getColumn(index);
        if (column.hidden) continue;

        const width = excelColumnWidthToPixels(column.width ?? 8.43);
        if (accumulatedWidth + width >= scrollLeft) {
            firstVisibleColumn = index;
            break;
        }
        accumulatedWidth += width;
        firstVisibleColumn = index + 1;
    }

    return firstVisibleColumn;
}

function getWorksheetMergedRanges(worksheet: ExcelJS.Worksheet): string[] {
    const ranges = new Set<string>();

    // Prefer ExcelJS's public worksheet model when available.
    const modelMerges = worksheet.model.merges;
    if (Array.isArray(modelMerges)) {
        for (const merge of modelMerges) {
            if (typeof merge === "string" && merge.includes(":")) {
                ranges.add(merge);
            }
        }
    }

    // ExcelJS 4.x keeps the authoritative merge registry in _merges.
    // Reading it as a structural type avoids depending on a private
    // declaration while still covering workbooks whose model snapshot
    // does not expose all merge ranges.
    const internalMerges = (
        worksheet as ExcelJS.Worksheet & {
            _merges?: Record<string, {
                range?: string;
                top?: number;
                left?: number;
                bottom?: number;
                right?: number;
            }>;
        }
    )._merges;

    if (internalMerges && typeof internalMerges === "object") {
        for (const merge of Object.values(internalMerges)) {
            if (typeof merge.range === "string" && merge.range.includes(":")) {
                ranges.add(merge.range);
                continue;
            }

            if (
                Number.isInteger(merge.top) &&
                Number.isInteger(merge.left) &&
                Number.isInteger(merge.bottom) &&
                Number.isInteger(merge.right)
            ) {
                const start = columnLabel(merge.left!) + merge.top;
                const end = columnLabel(merge.right!) + merge.bottom;
                ranges.add(start + ":" + end);
            }
        }
    }

    return [...ranges];
}

function formatExcelTimeCell(cell: ExcelJS.Cell): string {
    const value = cell.value;
    if (!(value instanceof Date) || Number.isNaN(value.getTime())) return "";

    const excelFormat = typeof cell.numFmt === "string" ? cell.numFmt : "";
    const cleanFormat = excelFormat
        .replace(/"[^"]*"|\\.|_.|\*./g, "")
        .replace(/\[(?!h+\]|m+\]|s+\])[^\]]*\]/gi, "");
    const hasDateTokens = /[yd]/i.test(cleanFormat);
    const hasTimeTokens = /h|s|am\/pm|a\/p/i.test(cleanFormat);
    const isExcelEpochDate =
        value.getUTCFullYear() === 1899 &&
        value.getUTCMonth() === 11 &&
        value.getUTCDate() === 30;

    // Excel time-only values are often represented by ExcelJS as a Date
    // anchored at 1899-12-30. Format the UTC clock portion so the local
    // machine timezone cannot shift the displayed time.
    if (hasDateTokens || (!hasTimeTokens && !isExcelEpochDate)) {
        return cell.text || value.toISOString();
    }

    const format = (hasTimeTokens ? excelFormat : "hh:mm")
        .replace(/\[\$-[^\]]+\]/g, "")
        .replace(/\[(?!h+\]|m+\]|s+\])[^\]]*\]/gi, "");
    const useAmPm = /am\/pm|a\/p/i.test(format);
    const hour = value.getUTCHours();
    const minute = value.getUTCMinutes();
    const second = value.getUTCSeconds();
    const elapsedHours = Math.floor(
        (value.getTime() - Date.UTC(1899, 11, 30)) / 3_600_000
    );

    return format.replace(
        /"([^"]*)"|\\.|(\[h+\]|\[m+\]|\[s+\]|am\/pm|a\/p|h+|m+|s+)/gi,
        (match, quoted: string | undefined, token: string | undefined) => {
            if (quoted !== undefined) return quoted;
            if (!token) return match.slice(1);

            const lower = token.toLowerCase();
            if (lower === "am/pm") return hour < 12 ? "AM" : "PM";
            if (lower === "a/p") return hour < 12 ? "A" : "P";

            if (lower.startsWith("[h")) {
                return String(elapsedHours).padStart(
                    token.replace(/[\\[\\]]/g, "").length > 1 ? 2 : 1,
                    "0"
                );
            }
            if (lower.startsWith("[m")) {
                return String(Math.floor((value.getTime() - Date.UTC(1899, 11, 30)) / 60_000));
            }
            if (lower.startsWith("[s")) {
                return String(Math.floor((value.getTime() - Date.UTC(1899, 11, 30)) / 1_000));
            }

            if (lower[0] === "h") {
                const displayHour = useAmPm ? (hour % 12 || 12) : hour;
                return token.length > 1
                    ? String(displayHour).padStart(2, "0")
                    : String(displayHour);
            }
            if (lower[0] === "m") {
                return token.length > 1
                    ? String(minute).padStart(2, "0")
                    : String(minute);
            }
            if (lower[0] === "s") {
                return token.length > 1
                    ? String(second).padStart(2, "0")
                    : String(second);
            }

            return match;
        }
    );
}

function getCellDisplayStyle(cell: ExcelJS.Cell): CSSProperties {
    const fill = cell.fill;
    const font = cell.font;
    const alignment = cell.alignment;
    const result: CSSProperties = {
        backgroundColor: fill?.type === "pattern" && fill.pattern !== "none"
            ? getExcelColor(fill.fgColor, "#ffffff")
            : "#ffffff",
        color: getExcelColor(font?.color, "#000000"),
        fontWeight: font?.bold ? 700 : 400,
        fontStyle: font?.italic ? "italic" : "normal",
        fontSize: typeof font?.size === "number" ? font.size : 12,
        textAlign: alignment?.horizontal === "center" ? "center" :
            alignment?.horizontal === "right" ? "right" :
            alignment?.horizontal === "left" ? "left" : "left",
        verticalAlign: alignment?.vertical === "top" ? "top" :
            alignment?.vertical === "bottom" ? "bottom" : "middle",
        whiteSpace: alignment?.wrapText ? "pre-wrap" : "pre-wrap"
    };
    if (font?.underline) result.textDecoration = "underline";
    if (font?.strike) result.textDecoration = "line-through";
    return result;
}

function getCellBorderStyle(cell: ExcelJS.Cell): CSSProperties {
    const result: CSSProperties = {};
    const border = cell.border;
    const sides = [
        ["top", border?.top],
        ["right", border?.right],
        ["bottom", border?.bottom],
        ["left", border?.left]
    ] as const;

    for (const [sideName, side] of sides) {
        if (!side?.style) continue;

        const width =
            side.style === "hair" ? 1 :
            side.style === "medium" || side.style === "mediumDashed" ||
            side.style === "mediumDashDot" || side.style === "mediumDashDotDot" ? 2 :
            side.style === "thick" ? 3 : 1;
        const lineStyle =
            side.style === "dotted" ? "dotted" :
            side.style === "dashed" || side.style === "mediumDashed" ||
            side.style === "dashDot" || side.style === "dashDotDot" ||
            side.style === "mediumDashDot" || side.style === "mediumDashDotDot" ? "dashed" :
            side.style === "double" ? "double" : "solid";
        const argb = side.color?.argb;
        const color = typeof argb === "string" && /^[0-9A-F]{8}$/i.test(argb)
            ? "#" + argb.slice(2)
            : typeof argb === "string" && /^[0-9A-F]{6}$/i.test(argb)
                ? "#" + argb
                : "#64748b";

        result[("border" + sideName[0].toUpperCase() + sideName.slice(1)) as
            "borderTop" | "borderRight" | "borderBottom" | "borderLeft"] =
            width + "px " + lineStyle + " " + color;
    }

    return result;
}

function getWorksheetPreview(worksheet: ExcelJS.Worksheet, columnStart = 1) {
    // A newly created ExcelJS worksheet has rowCount/columnCount = 0
    // until cells contain values. Keep an editable starter grid visible
    // without writing placeholder cells into the workbook or inflating its
    // used range when the user saves an otherwise empty workbook.
    const visibleRows = getVisibleIndexes(
        Math.max(worksheet.rowCount, 20),
        MAX_VISIBLE_ROWS,
        index => worksheet.getRow(index).hidden
    );
    const visibleColumns = getVisibleIndexes(
        Math.max(worksheet.columnCount, 12),
        MAX_VISIBLE_COLUMNS,
        index => worksheet.getColumn(index).hidden,
        columnStart
    );
    const values: unknown[][] = [];
    const formattedDates: Record<string, string> = {};
    const columnWidths: Record<number, number> = {};
    const rowHeights: Record<number, number> = {};
    const cellBorders: Record<string, CSSProperties> = {};
    const cellStyles: Record<string, CSSProperties> = {};
    for (const columnNumber of visibleColumns) columnWidths[columnNumber] = worksheet.getColumn(columnNumber).width ?? worksheet.properties.defaultColWidth ?? 8.43;
    for (const rowNumber of visibleRows) rowHeights[rowNumber] = worksheet.getRow(rowNumber).height ?? worksheet.properties.defaultRowHeight ?? 15;

    const firstVisibleColumn = visibleColumns[0] ?? 1;
    const lastVisibleColumn = visibleColumns[visibleColumns.length - 1] ?? 0;
    let leftColumnSpacerWidth = 0;
    let rightColumnSpacerWidth = 0;
    for (let columnNumber = 1; columnNumber < firstVisibleColumn; columnNumber++) {
        const column = worksheet.getColumn(columnNumber);
        if (!column.hidden) leftColumnSpacerWidth += excelColumnWidthToPixels(column.width ?? worksheet.properties.defaultColWidth ?? 8.43);
    }
    for (let columnNumber = lastVisibleColumn + 1; columnNumber <= worksheet.columnCount; columnNumber++) {
        const column = worksheet.getColumn(columnNumber);
        if (!column.hidden) rightColumnSpacerWidth += excelColumnWidthToPixels(column.width ?? worksheet.properties.defaultColWidth ?? 8.43);
    }

    // Snapshot only visible cells. Preserve raw values for editing/formulas,
    // but cache ExcelJS's number-format-aware text only for Date cells.
    // This avoids rendering Excel time serials as 1899-12-30 ISO timestamps
    // without invoking formatted text conversion for every cell.
    for (const rowNumber of visibleRows) {
        const rowValues: unknown[] = [];
        for (const columnNumber of visibleColumns) {
            const cell = worksheet.getCell(rowNumber, columnNumber);
            rowValues[columnNumber] = cell.value;
            cellStyles[cell.address] = getCellDisplayStyle(cell);
            const borderStyle = getCellBorderStyle(cell);
            if (Object.keys(borderStyle).length > 0) {
                cellBorders[cell.address] = borderStyle;
            }

            if (cell.value instanceof Date && !Number.isNaN(cell.value.getTime())) {
                formattedDates[columnLabel(columnNumber) + rowNumber] =
                    formatExcelTimeCell(cell);
            }
        }
        values[rowNumber] = rowValues;
    }

    return {
        visibleRows,
        visibleColumns,
        values,
        formattedDates,
        columnWidths,
        rowHeights,
        cellBorders,
        cellStyles,
        mergedCells: getWorksheetMergedRanges(worksheet),
        leftColumnSpacerWidth,
        rightColumnSpacerWidth
    };
}

function buildMergedCellMap(
    mergedCells: string[],
    visibleRows: number[],
    visibleColumns: number[]
): Map<string, { masterAddress: string; rowSpan: number; colSpan: number }> {
    const result = new Map<
        string,
        { masterAddress: string; rowSpan: number; colSpan: number }
    >();

    const parseAddress = (address: string) => {
        const match = /^\$?([A-Z]+)\$?(\d+)$/i.exec(address);
        if (!match) return null;

        const column = [...match[1].toUpperCase()].reduce(
            (value, character) => value * 26 + character.charCodeAt(0) - 64,
            0
        );
        return { row: Number(match[2]), column };
    };

    for (const range of mergedCells) {
        const [startAddress, endAddress] = range.split(":");
        const start = parseAddress(startAddress);
        const end = parseAddress(endAddress);
        if (!start || !end) continue;

        const minRow = Math.min(start.row, end.row);
        const maxRow = Math.max(start.row, end.row);
        const minColumn = Math.min(start.column, end.column);
        const maxColumn = Math.max(start.column, end.column);
        const rows = visibleRows.filter(row => row >= minRow && row <= maxRow);
        const columns = visibleColumns.filter(
            column => column >= minColumn && column <= maxColumn
        );
        const masterAddress = columnLabel(minColumn) + minRow;

        // A merged range is rendered only when its top-left cell is visible.
        if (
            !rows.includes(minRow) ||
            !columns.includes(minColumn) ||
            rows.length === 0 ||
            columns.length === 0
        ) {
            continue;
        }

        for (const row of rows) {
            for (const column of columns) {
                result.set(columnLabel(column) + row, {
                    masterAddress,
                    rowSpan: rows.length,
                    colSpan: columns.length
                });
            }
        }
    }

    return result;
}

function formatExcelEpochTimeString(value: string): string | null {
    const match = /^1899-12-30T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?Z$/.exec(value);
    if (!match) return null;
    return match[1] + ":" + match[2] + (match[3] !== "00" ? ":" + match[3] : "");
}
function isOoxmlCellPrimitive(value: unknown): value is string | number | boolean | null {
    return value === null || typeof value === "string" || typeof value === "number" || typeof value === "boolean";
}

function cellText(value: ExcelJS.CellValue): string {
    if (value === null || value === undefined) return "";

    if (typeof value === "string") {
        return formatExcelEpochTimeString(value) ?? value;
    }

    if (value instanceof Date) {
        if (Number.isNaN(value.getTime())) return "";
        const isExcelEpochDate =
            value.getUTCFullYear() === 1899 &&
            value.getUTCMonth() === 11 &&
            value.getUTCDate() === 30;
        if (isExcelEpochDate) {
            return (
                String(value.getUTCHours()).padStart(2, "0") +
                ":" +
                String(value.getUTCMinutes()).padStart(2, "0") +
                (value.getUTCSeconds() !== 0
                    ? ":" + String(value.getUTCSeconds()).padStart(2, "0")
                    : "")
            );
        }
        return value.toISOString();
    }

    if (typeof value === "object") {
        if ("result" in value) {
            return cellText(value.result as ExcelJS.CellValue);
        }

        if ("text" in value && typeof value.text === "string") {
            return value.text;
        }

        if ("richText" in value && Array.isArray(value.richText)) {
            return value.richText.map(part => part.text).join("");
        }

        if ("formula" in value || "sharedFormula" in value) {
            return "";
        }

        return JSON.stringify(value);
    }

    return String(value);
}

function cellFormulaText(value: ExcelJS.CellValue): string {
    if (!value || typeof value !== "object") return cellText(value);

    if ("formula" in value && typeof value.formula === "string") {
        return `=${value.formula}`;
    }

    if ("sharedFormula" in value && typeof value.sharedFormula === "string") {
        return `=${value.sharedFormula}`;
    }

    return cellText(value);
}

function columnLabel(column: number): string {
    let value = column;
    let label = "";

    while (value > 0) {
        const remainder = (value - 1) % 26;
        label = String.fromCharCode(65 + remainder) + label;
        value = Math.floor((value - 1) / 26);
    }

    return label;
}

function assignRawCellValue(cell: ExcelJS.Cell, raw: string): boolean {
    const value = raw.trim();

    if (value === "") {
        cell.value = null;
        return false;
    }

    if (value.startsWith("=")) {
        cell.value = { formula: value.slice(1) };

        // Excel treats formulas in Text-formatted cells as literal text.
        // Switch only Text cells to General; preserve other number formats.
        if (cell.numFmt === "@") {
            cell.numFmt = "General";
            return true;
        }

        return false;
    }

    if (/^-?(?:\d+\.?\d*|\.\d+)$/.test(value)) {
        cell.value = Number(value);
    } else {
        cell.value = raw;
    }

    return false;
}

/** Translate relative A1 references when a formula is copied to another cell. */
function translateFormulaReferences(formula: string, rowDelta: number, columnDelta: number): string {
    const segments = formula.split(/("(?:[^"]|"")*")/g);
    return segments.map((segment, index) => {
        if (index % 2 === 1) return segment;
        return segment.replace(
            /(^|[^A-Za-z0-9_.])(\$?)([A-Z]{1,3})(\$?)(\d+)(?![A-Za-z0-9_]|\s*\()/gi,
            (_match, prefix: string, absoluteColumn: string, letters: string, absoluteRow: string, rowText: string) => {
                const sourceColumn = [...letters.toUpperCase()].reduce(
                    (value, character) => value * 26 + character.charCodeAt(0) - 64, 0
                );
                const nextColumn = sourceColumn + (absoluteColumn ? 0 : columnDelta);
                const nextRow = Number(rowText) + (absoluteRow ? 0 : rowDelta);
                if (nextColumn < 1 || nextRow < 1) return prefix + "#REF!";
                return prefix + absoluteColumn + columnLabel(nextColumn) + absoluteRow + String(nextRow);
            }
        );
    }).join("");
}

/**
 * Nháº­n diá»‡n cÃ´ng thá»©c:
 * =IFERROR(VLOOKUP(L8,CSDL!$C$1:$N$343,3,0),"")
 *
 * Chá»‰ xá»­ lÃ½ exact-match VLOOKUP trÃªn sheet CSDL.
 */
function parseCsdlVlookupFormula(
    value: ExcelJS.CellValue
): CsdlFormulaMatch | null {
    if (
        !value ||
        typeof value !== "object" ||
        !("formula" in value) ||
        typeof value.formula !== "string"
    ) {
        return null;
    }

    const match =
        /^\s*IFERROR\s*\(\s*VLOOKUP\s*\(\s*(\$?[A-Z]{1,3}\$?\d+)\s*,\s*(?:'CSDL'|CSDL)!\s*(\$?[A-Z]{1,3}\$?\d+:\$?[A-Z]{1,3}\$?\d+)\s*,\s*(\d+)\s*,\s*0\s*\)\s*,\s*""\s*\)\s*$/i.exec(
            value.formula
        );

    if (!match) return null;

    return {
        lookupAddress: match[1].replace(/\$/g, "").toUpperCase(),
        range: match[2],
        columnIndex: Number(match[3])
    };
}

function getFormulaResult(
    value: ExcelJS.CellValue
): unknown {
    if (
        value &&
        typeof value === "object" &&
        "result" in value
    ) {
        return value.result;
    }

    return value;
}

function formulaSignature(
    cell: ExcelJS.Cell
): string | null {
    const value = cell.value;

    if (
        !value ||
        typeof value !== "object" ||
        !("formula" in value) ||
        typeof value.formula !== "string"
    ) {
        return null;
    }

    return value.formula;
}

function setFormulaResult(
    cell: ExcelJS.Cell,
    result: unknown
): void {
    const value = cell.value;

    if (
        !value ||
        typeof value !== "object" ||
        !("formula" in value) ||
        typeof value.formula !== "string"
    ) {
        return;
    }

    const safeResult:
        | string
        | number
        | boolean
        | Date
        | ExcelJS.CellErrorValue =
        result instanceof Date ||
        typeof result === "string" ||
        typeof result === "number" ||
        typeof result === "boolean"
            ? result
            : "";

    cell.value = {
        formula: value.formula,
        result: safeResult
    };
}

export function MysticOSWorkbookEditor({ onClose }: Props) {
    const workbookRef = useRef<ExcelJS.Workbook | null>(null);
    const sourceWorkbookBytesRef = useRef<Uint8Array | null>(null);
    const cellPatchOnlyRef = useRef(false);
    const pendingCellPatchesRef = useRef<Map<string, OoxmlCellPatch>>(new Map());
    const mountedRef = useRef(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [passwordDialogMode, setPasswordDialogMode] = useState<PasswordDialogMode | null>(null);
    const [passwordChoiceDialogOpen, setPasswordChoiceDialogOpen] = useState(false);
    const passwordChoiceResolverRef = useRef<((value: boolean | null) => void) | null>(null);
    const [passwordValue, setPasswordValue] = useState("");
    const [passwordConfirmValue, setPasswordConfirmValue] = useState("");
    const passwordDialogResolverRef = useRef<((value: string | null) => void) | null>(null);
    const [pendingSave, setPendingSave] = useState<{
        blob: Blob;
        fileName: string;
        passwordProtected: boolean;
        sourceBytes: Uint8Array;
    } | null>(null);

    useEffect(() => {
        if (!isFullscreen) return;

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") setIsFullscreen(false);
        };

        window.addEventListener("keydown", handleEscape);
        return () => window.removeEventListener("keydown", handleEscape);
    }, [isFullscreen]);

    function toggleFullscreen() {
        setIsFullscreen(current => !current);
    }

    function handleGridScroll(event: ReactUIEvent<HTMLDivElement>) {
        const currentSheet = sheet
            ? workbookRef.current?.getWorksheet(sheet.id)
            : undefined;
        if (!currentSheet) return;

        const firstVisibleColumn = getFirstVisibleColumn(
            currentSheet,
            event.currentTarget.scrollLeft
        );
        const nearRightEdge =
            firstVisibleColumn >= columnWindowStart + MAX_VISIBLE_COLUMNS - 5;
        const nearLeftEdge = firstVisibleColumn < columnWindowStart + 3;
        if (!nearRightEdge && !nearLeftEdge) return;

        const nextStart = Math.max(1, firstVisibleColumn - 3);
        if (nextStart === columnWindowStart) return;

        setColumnWindowStart(nextStart);
        const nextPreview = getWorksheetPreview(currentSheet, nextStart);
        setWorksheetViews(previous =>
            previous.map(item =>
                item.id === currentSheet.id
                    ? {
                        ...item,
                        rowCount: currentSheet.rowCount,
                        columnCount: currentSheet.columnCount,
                        ...nextPreview
                    }
                    : item
            )
        );
    }

    const calculationGenerationRef = useRef(0);
    const calculationAbortRef = useRef<AbortController | null>(null);
    const pendingCalculationRef = useRef<Promise<void>>(Promise.resolve());
    const undoStackRef = useRef<CellHistoryAction[]>([]);
    const redoStackRef = useRef<CellHistoryAction[]>([]);

    const [historyState, setHistoryState] = useState({
        canUndo: false,
        canRedo: false
    });

    const [fileName, setFileName] = useState("Untitled.xlsx");
    const [sheetName, setSheetName] = useState("");
    const [worksheetViews, setWorksheetViews] =
        useState<WorksheetSnapshot[]>([]);
    const [selectedAddress, setSelectedAddress] = useState("A1");
    // Keep cell drafts outside React state: the grid can contain thousands
    // of controls, so a state update on every keystroke would rerender the
    // entire spreadsheet and block the browser main thread.
    const cellFormulaDraftsRef = useRef<Record<string, string>>({});
    const [formulaBarDraft, setFormulaBarDraft] = useState<string | null>(null);
    const formulaBarDraftRef = useRef<string | null>(null);
    const [addressInput, setAddressInput] = useState("A1");
    const [selectionRange, setSelectionRange] = useState({ start: "A1", end: "A1" });
    const selectionAnchorRef = useRef<string | null>(null);
    const selectingRangeRef = useRef(false);
    const gridViewportRef = useRef<HTMLDivElement | null>(null);
    const selectionPointerRef = useRef({ x: 0, y: 0 });
    const [status, setStatus] = useState(
        "Create a workbook or open an .xlsx file to begin."
    );
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const [dirty, setDirty] = useState(false);
    const [zoom, setZoom] = useState(100);
    const [columnWindowStart, setColumnWindowStart] = useState(1);
    useEffect(() => {
        setAddressInput(selectedAddress);
    }, [selectedAddress]);
    const resizeDragRef = useRef<ResizeDrag | null>(null);

    useEffect(() => {
        let animationFrame = 0;

        const updateSelectionAtPointer = () => {
            if (!selectingRangeRef.current) {
                animationFrame = 0;
                return;
            }

            const viewport = gridViewportRef.current;
            const anchor = selectionAnchorRef.current;
            if (viewport && anchor) {
                const rect = viewport.getBoundingClientRect();
                const pointer = selectionPointerRef.current;
                const edgeSize = 56;
                let scrollDelta = 0;

                if (pointer.y > rect.bottom - edgeSize) {
                    const distance = pointer.y - (rect.bottom - edgeSize);
                    scrollDelta = Math.min(28, Math.max(2, distance * 0.35));
                } else if (pointer.y < rect.top + edgeSize) {
                    const distance = (rect.top + edgeSize) - pointer.y;
                    scrollDelta = -Math.min(28, Math.max(2, distance * 0.35));
                }

                if (scrollDelta !== 0) {
                    viewport.scrollTop += scrollDelta;
                }

                const x = Math.max(rect.left + 2, Math.min(rect.right - 2, pointer.x));
                const y = Math.max(rect.top + 2, Math.min(rect.bottom - 2, pointer.y));
                const target = document.elementFromPoint(x, y)?.closest<HTMLTextAreaElement>(
                    'textarea[aria-label^="Cell "]'
                );
                const address = target?.getAttribute("aria-label")?.replace(/^Cell\s+/, "");
                if (address && parseCellAddress(address)) {
                    setSelectionRange({ start: anchor, end: address });
                    setSelectedAddress(address);
                }
            }

            animationFrame = window.requestAnimationFrame(updateSelectionAtPointer);
        };

        const handlePointerMove = (event: PointerEvent) => {
            selectionPointerRef.current = { x: event.clientX, y: event.clientY };
            if (selectingRangeRef.current && !animationFrame) {
                animationFrame = window.requestAnimationFrame(updateSelectionAtPointer);
            }
        };

        const handlePointerUp = () => {
            selectingRangeRef.current = false;
            selectionAnchorRef.current = null;
            if (animationFrame) {
                window.cancelAnimationFrame(animationFrame);
                animationFrame = 0;
            }
        };

        window.addEventListener("pointermove", handlePointerMove);
        window.addEventListener("pointerup", handlePointerUp);
        window.addEventListener("pointercancel", handlePointerUp);
        return () => {
            window.removeEventListener("pointermove", handlePointerMove);
            window.removeEventListener("pointerup", handlePointerUp);
            window.removeEventListener("pointercancel", handlePointerUp);
            if (animationFrame) window.cancelAnimationFrame(animationFrame);
        };
    }, []);

    function requestPasswordProtectionChoice(): Promise<boolean | null> {
        setPasswordChoiceDialogOpen(true);
        return new Promise(resolve => {
            passwordChoiceResolverRef.current = resolve;
        });
    }

    function finishPasswordProtectionChoice(value: boolean | null) {
        const resolve = passwordChoiceResolverRef.current;
        passwordChoiceResolverRef.current = null;
        setPasswordChoiceDialogOpen(false);
        resolve?.(value);
    }

    function requestPassword(mode: PasswordDialogMode): Promise<string | null> {
        setPasswordValue("");
        setPasswordConfirmValue("");
        setPasswordDialogMode(mode);
        return new Promise(resolve => {
            passwordDialogResolverRef.current = resolve;
        });
    }

    function finishPasswordDialog(value: string | null) {
        const resolve = passwordDialogResolverRef.current;
        passwordDialogResolverRef.current = null;
        setPasswordDialogMode(null);
        setPasswordValue("");
        setPasswordConfirmValue("");
        resolve?.(value);
    }

    function submitPasswordDialog() {
        if (!passwordValue || passwordValue.length > 255) {
            setError("Password must contain between 1 and 255 characters.");
            return;
        }
        if (passwordDialogMode === "save" && passwordValue !== passwordConfirmValue) {
            setError("Password confirmation does not match.");
            return;
        }
        setError("");
        finishPasswordDialog(passwordValue);
    }

    function changeZoom(delta: number) {
        setZoom(current => Math.min(200, Math.max(50, current + delta)));
    }

    function beginResize(
        event: ReactPointerEvent<HTMLSpanElement>,
        axis: "column" | "row",
        index: number
    ) {
        if (!sheet || busy || event.button !== 0) return;
        const currentSheet = workbookRef.current?.getWorksheet(sheet.id);
        if (!currentSheet) return;

        event.preventDefault();
        event.stopPropagation();
        resizeDragRef.current = {
            axis,
            sheetId: sheet.id,
            index,
            startCoordinate: axis === "column" ? event.clientX : event.clientY,
            startSize: axis === "column"
                ? currentSheet.getColumn(index).width ?? currentSheet.properties.defaultColWidth ?? 8.43
                : currentSheet.getRow(index).height ?? currentSheet.properties.defaultRowHeight ?? 15
        };
    }

    useEffect(() => {
        const handlePointerMove = (event: PointerEvent) => {
            const drag = resizeDragRef.current;
            if (!drag) return;
            const currentSheet = workbookRef.current?.getWorksheet(drag.sheetId);
            if (!currentSheet) return;

            const coordinate = drag.axis === "column" ? event.clientX : event.clientY;
            const delta = coordinate - drag.startCoordinate;
            const nextSize = drag.axis === "column"
                ? Math.max(1, Math.min(255, drag.startSize + delta * 100 / zoom / 7))
                : Math.max(1, Math.min(409, drag.startSize + delta * 100 / zoom * 0.75));

            if (drag.axis === "column") {
                currentSheet.getColumn(drag.index).width = nextSize;
            } else {
                currentSheet.getRow(drag.index).height = nextSize;
            }

            setWorksheetViews(previous => previous.map(item => {
                if (item.id !== drag.sheetId) return item;
                return drag.axis === "column"
                    ? { ...item, columnWidths: { ...item.columnWidths, [drag.index]: nextSize } }
                    : { ...item, rowHeights: { ...item.rowHeights, [drag.index]: nextSize } };
            }));
        };

        const handlePointerUp = () => {
            if (!resizeDragRef.current) return;
            resizeDragRef.current = null;
            cellPatchOnlyRef.current = false;
            pendingCellPatchesRef.current.clear();
            setDirty(true);
            setStatus("Row or column size changed. Export to save the workbook.");
        };

        window.addEventListener("pointermove", handlePointerMove);
        window.addEventListener("pointerup", handlePointerUp);
        window.addEventListener("pointercancel", handlePointerUp);
        return () => {
            window.removeEventListener("pointermove", handlePointerMove);
            window.removeEventListener("pointerup", handlePointerUp);
            window.removeEventListener("pointercancel", handlePointerUp);
        };
    }, [zoom]);

    function syncHistoryState() {
        setHistoryState({
            canUndo: undoStackRef.current.length > 0,
            canRedo: redoStackRef.current.length > 0
        });
    }

    function clearHistory() {
        undoStackRef.current = [];
        redoStackRef.current = [];
        syncHistoryState();
    }

    function recordCellHistory(sheetId: number, changes: CellHistoryChange[]) {
        if (changes.length === 0) return;

        undoStackRef.current.push({
            sheetId,
            changes: changes.map(change => ({
                address: change.address,
                before: cloneCellValue(change.before),
                after: cloneCellValue(change.after)
            }))
        });

        if (undoStackRef.current.length > 100) {
            undoStackRef.current.shift();
        }

        redoStackRef.current = [];
        syncHistoryState();
    }

    function applyHistoryAction(action: CellHistoryAction, direction: "undo" | "redo") {
        const current = workbookRef.current;
        const currentSheet = current?.getWorksheet(action.sheetId);
        if (!currentSheet) return false;

        for (const change of action.changes) {
            currentSheet.getCell(change.address).value = cloneCellValue(
                direction === "undo" ? change.before : change.after
            );
        }

        cellPatchOnlyRef.current = false;
        pendingCellPatchesRef.current.clear();
        setDirty(true);
        // Undo/redo only restores cell values. Keep the operation lightweight:
        // a full-workbook recalculation can freeze large workbooks, just like
        // editing or clearing cells. Excel recalculates the exported workbook.
        void refresh(
            direction === "undo"
                ? "Undo completed. Export to save the workbook."
                : "Redo completed. Export to save the workbook.",
            false
        );
        return true;
    }

    function undo() {
        const action = undoStackRef.current.pop();
        if (!action) return;

        if (!applyHistoryAction(action, "undo")) {
            undoStackRef.current.push(action);
            return;
        }

        redoStackRef.current.push(action);
        syncHistoryState();
    }

    function redo() {
        const action = redoStackRef.current.pop();
        if (!action) return;

        if (!applyHistoryAction(action, "redo")) {
            redoStackRef.current.push(action);
            return;
        }

        undoStackRef.current.push(action);
        syncHistoryState();
    }

    useEffect(() => {
        mountedRef.current = true;

        return () => {
            mountedRef.current = false;
            calculationGenerationRef.current++;
            calculationAbortRef.current?.abort();
        };
    }, []);

    const sheet =
        worksheetViews.find(item => item.name === sheetName) ??
        worksheetViews[0] ??
        null;

    const rowCount = sheet ? Math.max(sheet.rowCount, 20) : 20;
    const columnCount = sheet ? Math.max(sheet.columnCount, 12) : 12;
    const sheetValues = sheet?.values ?? [];

    const visibleRowNumbers = sheet?.visibleRows ??
        Array.from({ length: Math.min(rowCount, MAX_VISIBLE_ROWS) }, (_, index) => index + 1);
    const visibleColumnNumbers = sheet?.visibleColumns ??
        Array.from({ length: Math.min(columnCount, MAX_VISIBLE_COLUMNS) }, (_, index) => index + 1);
    const mergedCellMap = buildMergedCellMap(
        sheet?.mergedCells ?? [],
        visibleRowNumbers,
        visibleColumnNumbers
    );

    const selectedValue = sheet
        ? sheet.formattedDates[selectedAddress] ??
            cellFormulaText(
                sheetValues[
                    Number(selectedAddress.match(/\d+$/)?.[0] ?? 0)
                ]?.[
                    (() => {
                        const letters = selectedAddress
                            .replace(/[0-9$]/g, "")
                            .toUpperCase();

                        let column = 0;

                        for (const character of letters) {
                            column =
                                column * 26 +
                                character.charCodeAt(0) - 64;
                        }

                        return column;
                    })()
                ] as ExcelJS.CellValue
            )
        : "";

    /**
     * Refresh:
     * 1. TÃ­nh cÃ´ng thá»©c ná»™i bá»™.
     * 2. Hiá»ƒn thá»‹ snapshot.
     * 3. Tra cá»©u CSDL báº¥t Ä‘á»“ng bá»™.
     * 4. Chá»‰ Ã¡p dá»¥ng káº¿t quáº£ náº¿u váº«n Ä‘Ãºng phiÃªn tÃ­nh toÃ¡n.
     */
    function refresh(
        nextStatus?: string,
        calculate = true,
        visibleColumnStart = columnWindowStart
    ): Promise<void> {
        const generation = ++calculationGenerationRef.current;

        calculationAbortRef.current?.abort();

        const controller = new AbortController();
        calculationAbortRef.current = controller;

        const current = workbookRef.current;

        // Render cached Excel results first; defer expensive full-workbook
        // calculation until a subsequent edit or workbook operation.
        if (calculate) {
            if (current) recalculateWorkbookFormulas(current);
        }

        const snapshots: WorksheetSnapshot[] = current
            ? current.worksheets.map(worksheet => ({
                id: worksheet.id,
                name: worksheet.name,
                rowCount: worksheet.rowCount,
                columnCount: worksheet.columnCount,
                ...getWorksheetPreview(worksheet, visibleColumnStart)
            }))
            : [];

        setWorksheetViews(snapshots);

        if (nextStatus) setStatus(nextStatus);

        const task = (async () => {
            if (!current || !calculate) return;

            const jobs: CsdlLookupJob[] = [];
            const requests = new Map<
                string,
                Promise<Awaited<ReturnType<typeof lookupCsdlValue>>>
            >();

            for (const worksheet of current.worksheets) {
                worksheet.eachRow({ includeEmpty: false }, row => {
                    row.eachCell({ includeEmpty: false }, cell => {
                        const parsed = parseCsdlVlookupFormula(cell.value);
                        if (!parsed) return;

                        const lookupCell = worksheet.getCell(
                            parsed.lookupAddress
                        );

                        const rawLookupValue = getFormulaResult(
                            lookupCell.value
                        );

                        const lookupValue =
                            typeof rawLookupValue === "string"
                                ? rawLookupValue.trim()
                                : rawLookupValue;

                        if (
                            typeof lookupValue !== "string" &&
                            typeof lookupValue !== "number" &&
                            typeof lookupValue !== "boolean"
                        ) {
                            setFormulaResult(cell, "");
                            return;
                        }

                        const formula = formulaSignature(cell);
                        if (!formula) return;

                        const job: CsdlLookupJob = {
                            worksheet,
                            cell,
                            lookupValue,
                            range: parsed.range,
                            columnIndex: parsed.columnIndex,
                            formula
                        };

                        jobs.push(job);

                        const key = JSON.stringify([
                            parsed.range,
                            parsed.columnIndex,
                            lookupValue
                        ]);

                        if (!requests.has(key)) {
                            requests.set(
                                key,
                                lookupCsdlValue({
                                    sheetName: "CSDL",
                                    range: parsed.range,
                                    lookupValue,
                                    columnIndex: parsed.columnIndex
                                }, controller.signal)
                            );
                        }
                    });
                });
            }

            if (requests.size === 0) return;

            const entries = [...requests.entries()];

            const settled = await Promise.allSettled(
                entries.map(([, request]) => request)
            );

            if (
                generation !== calculationGenerationRef.current ||
                controller.signal.aborted ||
                workbookRef.current !== current
            ) {
                return;
            }

            const results = new Map<
                string,
                Awaited<ReturnType<typeof lookupCsdlValue>>
            >();

            const failures: string[] = [];

            settled.forEach((result, index) => {
                const [key] = entries[index];

                if (result.status === "fulfilled") {
                    results.set(key, result.value);
                } else if (
                    !(
                        result.reason instanceof DOMException &&
                        result.reason.name === "AbortError"
                    )
                ) {
                    failures.push(
                        result.reason instanceof Error
                            ? result.reason.message
                            : String(result.reason)
                    );
                }
            });

            let changed = false;

            for (const job of jobs) {
                // KhÃ´ng ghi Ä‘Ã¨ náº¿u cÃ´ng thá»©c Ä‘Ã£ bá»‹ ngÆ°á»i dÃ¹ng sá»­a.
                if (formulaSignature(job.cell) !== job.formula) continue;

                const key = JSON.stringify([
                    job.range,
                    job.columnIndex,
                    job.lookupValue
                ]);

                // A failed network request is not a lookup miss. Keep the
                // workbook's existing cached value instead of overwriting a
                // valid phone number with the synthetic #CONNECT! marker.
                if (!results.has(key)) continue;

                const result = results.get(key)!;
                setFormulaResult(
                    job.cell,
                    result.found ? result.value : ""
                );

                changed = true;
            }

            if (changed) {
                // CSDL lookup results feed the daily sheets, which in turn
                // feed COUNTIFS totals on the attendance summary sheet.
                // Recalculate once more after all lookup values are applied.
                recalculateWorkbookFormulas(current);
                cellPatchOnlyRef.current = false;
                pendingCellPatchesRef.current.clear();
                setDirty(true);
            }

            if (failures.length > 0) {
                setError(
                    `CSDL lookup failed: ${[...new Set(failures)].join("; ")}`
                );
            }

            if (generation === calculationGenerationRef.current) {
                const updatedSnapshots: WorksheetSnapshot[] =
                    current.worksheets.map(worksheet => ({
                        id: worksheet.id,
                        name: worksheet.name,
                        rowCount: worksheet.rowCount,
                        columnCount: worksheet.columnCount,
                        ...getWorksheetPreview(worksheet, visibleColumnStart)
                    }));

                setWorksheetViews(updatedSnapshots);

                if (failures.length === 0) {
                    setError("");
                }

                if (changed) {
                    setStatus("CSDL lookup completed.");
                }
            }
        })();

        pendingCalculationRef.current = task;
        return task;
    }

    function confirmDiscardChanges(): boolean {
        return (
            !dirty ||
            window.confirm(
                "This workbook has unexported changes. Discard them?"
            )
        );
    }

    function createWorkbook() {
        if (!confirmDiscardChanges()) return;

        calculationGenerationRef.current++;
        calculationAbortRef.current?.abort();

        const next = new ExcelJS.Workbook();

        clearHistory();
        sourceWorkbookBytesRef.current = null;
        cellPatchOnlyRef.current = false;
        pendingCellPatchesRef.current.clear();

        next.creator = "MysticOS Excel Center";
        next.addWorksheet("Sheet1");

        workbookRef.current = next;

        setFileName("Untitled.xlsx");
        setSheetName("Sheet1");
        setSelectedAddress("A1");
        setColumnWindowStart(1);
        setZoom(100);
        setError("");
        setDirty(true);

        void refresh(
            "New workbook created. Export the workbook to save it."
        );
    }

    async function openWorkbook(file?: File) {
        if (!file || !confirmDiscardChanges()) return;

        calculationGenerationRef.current++;
        calculationAbortRef.current?.abort();

        setBusy(true);
        setError("");

        try {
            let bytes: Uint8Array<ArrayBufferLike> = new Uint8Array(await file.arrayBuffer());
            if (isOfficeEncryptedContainer(bytes)) {
                const password = await requestPassword("open");
                if (password === null) {
                    setStatus("Open cancelled.");
                    return;
                }
                bytes = await decryptWorkbookBytes(bytes, password);
            }
            const next = await loadXlsxWorkbook(bytes);

            if (!mountedRef.current) return;

            if (next.worksheets.length === 0) {
                throw new Error(
                    "The selected workbook contains no worksheets."
                );
            }

            workbookRef.current = next;
            clearHistory();
            sourceWorkbookBytesRef.current = bytes;
            cellPatchOnlyRef.current = true;
            pendingCellPatchesRef.current.clear();

            setFileName(
                file.name.toLowerCase().endsWith(".xlsx")
                    ? file.name
                    : file.name + ".xlsx"
            );

            setSheetName(next.worksheets[0].name);
            setSelectedAddress("A1");
            setColumnWindowStart(1);
            setZoom(100);
            setDirty(false);

            await refresh(
                `Opened ${file.name} Â· ${next.worksheets.length} worksheet(s). Cached Excel results are shown; recalculation is deferred.`,
                false
            );
        } catch (cause) {
            if (
                cause instanceof DOMException &&
                cause.name === "AbortError"
            ) {
                if (mountedRef.current) {
                    setStatus("Save cancelled.");
                }
            } else if (mountedRef.current) {
                setError(
                    cause instanceof Error ? cause.message : String(cause)
                );
            }
        } finally {
            if (mountedRef.current) setBusy(false);
        }
    }

    function updateCell(address: string, raw: string) {
        if (!sheet) return;

        const currentSheet =
            workbookRef.current?.getWorksheet(sheet.id);

        if (!currentSheet) return;

        const cell = currentSheet.getCell(address);
        const before = cloneCellValue(cell.value);
        const cellStyleChanged = assignRawCellValue(cell, raw);
        const isFormulaEdit = raw.trim().startsWith("=");

        if (cellStyleChanged || isFormulaEdit) {
            // Formula edits use the complete ExcelJS serializer so the formula,
            // cached result, and any adjusted cell style stay in sync.
            cellPatchOnlyRef.current = false;
            pendingCellPatchesRef.current.clear();
        }

        if (cellPatchOnlyRef.current && sourceWorkbookBytesRef.current) {
            const value = cell.value;
            let patchValue: OoxmlCellValue | undefined;

            if (isOoxmlCellPrimitive(value)) {
                patchValue = value;
            } else if (
                value &&
                typeof value === "object" &&
                "formula" in value &&
                typeof value.formula === "string"
            ) {
                const hasResult = "result" in value;
                // Dates and Excel error objects need ExcelJS serialization;
                // never silently drop their cached formula result.
                if (!hasResult) {
                    patchValue = { formula: value.formula };
                } else if (isOoxmlCellPrimitive(value.result)) {
                    patchValue = { formula: value.formula, result: value.result };
                }
            }

            if (patchValue !== undefined) {
                pendingCellPatchesRef.current.set(`${currentSheet.name}!${address.toUpperCase()}`, {
                    sheetName: currentSheet.name,
                    address: address.toUpperCase(),
                    value: patchValue
                });
            } else {
                cellPatchOnlyRef.current = false;
                pendingCellPatchesRef.current.clear();
            }
        }
        recordCellHistory(sheet.id, [{
            address,
            before,
            after: cloneCellValue(cell.value)
        }]);

        setSelectedAddress(address);
        setDirty(true);

        // Keep cell commits lightweight: a full refresh recalculates every
        // formula and scans every worksheet for CSDL lookups, which can
        // freeze the browser on large workbooks. Preserve cached formula
        // results while editing; workbook-level operations can recalculate.
        void refresh(
            "Cell updated. Full formula recalculation is deferred until a workbook operation or export.",
            false
        );
    }

    function parseCellAddress(address: string): { row: number; column: number } | null {
        const match = /^\$?([A-Z]+)\$?(\d+)$/i.exec(address);
        if (!match) return null;
        const column = [...match[1].toUpperCase()].reduce(
            (value, character) => value * 26 + character.charCodeAt(0) - 64,
            0
        );
        return { row: Number(match[2]), column };
    }

    async function copySelectionAsImage() {
        if (!sheet) return;
        const currentSheet = workbookRef.current?.getWorksheet(sheet.id);
        if (!currentSheet) return;

        const first = parseCellAddress(selectionRange.start);
        const last = parseCellAddress(selectionRange.end);
        if (!first || !last) return;

        const minRow = Math.min(first.row, last.row);
        const maxRow = Math.max(first.row, last.row);
        const minColumn = Math.min(first.column, last.column);
        const maxColumn = Math.max(first.column, last.column);
        const columnWidths = new Map<number, number>();
        const rowHeights = new Map<number, number>();
        for (let column = minColumn; column <= maxColumn; column++) {
            const item = currentSheet.getColumn(column);
            columnWidths.set(column, item.hidden ? 0 : excelColumnWidthToPixels(item.width ?? currentSheet.properties.defaultColWidth ?? 8.43));
        }
        for (let row = minRow; row <= maxRow; row++) {
            const item = currentSheet.getRow(row);
            rowHeights.set(row, item.hidden ? 0 : excelRowHeightToPixels(item.height ?? currentSheet.properties.defaultRowHeight ?? 15));
        }

        const xAt = (column: number) => {
            let x = 0;
            for (let index = minColumn; index < column; index++) x += columnWidths.get(index) ?? 0;
            return x;
        };
        const yAt = (row: number) => {
            let y = 0;
            for (let index = minRow; index < row; index++) y += rowHeights.get(index) ?? 0;
            return y;
        };
        const width = Array.from(columnWidths.values()).reduce((a, b) => a + b, 0);
        const height = Array.from(rowHeights.values()).reduce((a, b) => a + b, 0);
        if (!width || !height || width * 2 > 16000 || height * 2 > 16000) {
            setError("Vùng chọn quá lớn để tạo ảnh. Hãy sao chép một vùng nhỏ hơn.");
            return;
        }

        const scale = 2;
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(width * scale);
        canvas.height = Math.ceil(height * scale);
        const context = canvas.getContext("2d");
        if (!context) {
            setError("Trình duyệt không hỗ trợ tạo ảnh từ vùng Excel.");
            return;
        }
        context.scale(scale, scale);
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, width, height);

        const colorOf = (color: Partial<ExcelJS.Color> | undefined, fallback: string) => {
            const argb = color?.argb;
            return typeof argb === "string" && /^[0-9A-F]{8}$/i.test(argb)
                ? "#" + argb.slice(2)
                : typeof argb === "string" && /^[0-9A-F]{6}$/i.test(argb)
                    ? "#" + argb
                    : fallback;
        };
        const merged = new Map<string, { master: string; bottom: number; right: number }>();
        for (const range of getWorksheetMergedRanges(currentSheet)) {
            const [startAddress, endAddress] = range.split(":");
            const start = parseCellAddress(startAddress);
            const end = parseCellAddress(endAddress);
            if (!start || !end) continue;
            const top = Math.min(start.row, end.row);
            const bottom = Math.max(start.row, end.row);
            const left = Math.min(start.column, end.column);
            const right = Math.max(start.column, end.column);
            if (top < minRow || bottom > maxRow || left < minColumn || right > maxColumn) continue;
            const master = columnLabel(left) + top;
            for (let row = top; row <= bottom; row++) {
                for (let column = left; column <= right; column++) {
                    merged.set(columnLabel(column) + row, { master, bottom, right });
                }
            }
        }

        for (let row = minRow; row <= maxRow; row++) {
            for (let column = minColumn; column <= maxColumn; column++) {
                if ((columnWidths.get(column) ?? 0) === 0 || (rowHeights.get(row) ?? 0) === 0) continue;
                const address = columnLabel(column) + row;
                const merge = merged.get(address);
                if (merge && merge.master !== address) continue;

                const cell = currentSheet.getCell(row, column);
                const cellMerge = merge;
                const cellWidth = cellMerge
                    ? Array.from({ length: cellMerge.right - column + 1 }, (_, offset) => columnWidths.get(column + offset) ?? 0).reduce((a, b) => a + b, 0)
                    : columnWidths.get(column) ?? 0;
                const cellHeight = cellMerge
                    ? Array.from({ length: cellMerge.bottom - row + 1 }, (_, offset) => rowHeights.get(row + offset) ?? 0).reduce((a, b) => a + b, 0)
                    : rowHeights.get(row) ?? 0;
                const x = xAt(column);
                const y = yAt(row);

                const fill = cell.fill;
                if (fill && fill.type === "pattern" && fill.pattern !== "none") {
                    context.fillStyle = colorOf(fill.fgColor, "#ffffff");
                    context.fillRect(x, y, cellWidth, cellHeight);
                }

                const font = cell.font;
                const fontSize = Math.max(8, Math.min(48, Number(font?.size ?? 11)));
                context.font = `${font?.italic ? "italic " : ""}${font?.bold ? "bold " : ""}${fontSize}px ${font?.name ?? "Arial"}`;
                context.fillStyle = colorOf(font?.color, "#1f2937");
                context.textBaseline = "middle";
                const alignment = cell.alignment;
                context.textAlign = alignment?.horizontal === "center" ? "center" :
                    alignment?.horizontal === "right" ? "right" : "left";
                const padding = 5;
                const textX = context.textAlign === "center" ? x + cellWidth / 2 :
                    context.textAlign === "right" ? x + cellWidth - padding : x + padding;
                const rawValue = cell.value && typeof cell.value === "object" && "result" in cell.value
                    ? cellText(cell.value.result as ExcelJS.CellValue)
                    : cellText(cell.value);
                const lines = rawValue.split(/\\r?\\n/);
                const lineHeight = fontSize * 1.25;
                const maxLines = Math.max(1, Math.floor((cellHeight - 4) / lineHeight));
                lines.slice(0, maxLines).forEach((line, index) => {
                    context.fillText(line, textX, y + Math.min(cellHeight - lineHeight / 2, lineHeight * (index + 0.5) + 2), Math.max(0, cellWidth - padding * 2));
                });

                const border = cell.border;
                const drawSide = (side: Partial<ExcelJS.Border> | undefined, x1: number, y1: number, x2: number, y2: number) => {
                    if (!side?.style) return;
                    context.strokeStyle = colorOf(side.color, "#64748b");
                    context.lineWidth = side.style === "thick" ? 3 : side.style === "medium" ? 2 : 1;
                    context.setLineDash(side.style.toLowerCase().includes("dash") ? [5, 3] : side.style === "dotted" ? [1, 2] : []);
                    context.beginPath();
                    context.moveTo(x1, y1);
                    context.lineTo(x2, y2);
                    context.stroke();
                    context.setLineDash([]);
                };
                drawSide(border?.top, x, y, x + cellWidth, y);
                drawSide(border?.left, x, y, x, y + cellHeight);
                const rightCell = cellMerge ? currentSheet.getCell(row, cellMerge.right) : cell;
                const bottomCell = cellMerge ? currentSheet.getCell(cellMerge.bottom, column) : cell;
                drawSide(rightCell.border?.right, x + cellWidth, y, x + cellWidth, y + cellHeight);
                drawSide(bottomCell.border?.bottom, x, y + cellHeight, x + cellWidth, y + cellHeight);
            }
        }

        try {
            const blob = await new Promise<Blob>((resolve, reject) => {
                canvas.toBlob(value => value ? resolve(value) : reject(new Error("Không thể tạo ảnh PNG.")), "image/png");
            });
            if (!navigator.clipboard?.write || typeof ClipboardItem === "undefined") {
                throw new Error("Trình duyệt chưa hỗ trợ sao chép ảnh trực tiếp. Hãy dùng Chrome/Edge trên HTTPS hoặc localhost.");
            }
            await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
            setError("");
            setStatus("Đã sao chép vùng Excel thành ảnh PNG. Bạn có thể dán trực tiếp vào Zalo.");
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : String(cause));
        }
    }

    function handleGridCopy(
        event: ReactClipboardEvent<HTMLTextAreaElement>,
        cut = false
    ) {
        if (!sheet) return;
        const currentSheet = workbookRef.current?.getWorksheet(sheet.id);
        if (!currentSheet) return;
        const first = parseCellAddress(selectionRange.start);
        const last = parseCellAddress(selectionRange.end);
        if (!first || !last) return;
        const minRow = Math.min(first.row, last.row);
        const maxRow = Math.max(first.row, last.row);
        const minColumn = Math.min(first.column, last.column);
        const maxColumn = Math.max(first.column, last.column);
        const clipboardRows: string[][] = [];
        for (let row = minRow; row <= maxRow; row++) {
            const values: string[] = [];
            for (let column = minColumn; column <= maxColumn; column++) {
                values.push(cellText(currentSheet.getCell(row, column).value));
            }
            clipboardRows.push(values);
        }

        const escapeHtml = (value: string) =>
            value
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#39;");

        // Keep merged cells in the HTML clipboard representation when the
        // complete merged range is included in the copied selection.
        const mergedClipboardMap = new Map<
            string,
            { masterAddress: string; rowSpan: number; colSpan: number }
        >();
        for (const range of getWorksheetMergedRanges(currentSheet)) {
            const [startAddress, endAddress] = range.split(":");
            const start = parseCellAddress(startAddress);
            const end = parseCellAddress(endAddress);
            if (!start || !end) continue;

            const top = Math.min(start.row, end.row);
            const bottom = Math.max(start.row, end.row);
            const left = Math.min(start.column, end.column);
            const right = Math.max(start.column, end.column);

            // Partial selections are exported as ordinary cells to avoid
            // producing malformed spans that extend beyond the copied range.
            if (
                top < minRow || bottom > maxRow ||
                left < minColumn || right > maxColumn
            ) continue;

            const masterAddress = columnLabel(left) + top;
            for (let row = top; row <= bottom; row++) {
                for (let column = left; column <= right; column++) {
                    mergedClipboardMap.set(columnLabel(column) + row, {
                        masterAddress,
                        rowSpan: bottom - top + 1,
                        colSpan: right - left + 1
                    });
                }
            }
        }

        // Zalo's composer often treats pasted content as plain text rather
        // than importing spreadsheet HTML/TSV. Use a readable row format:
        // keep each spreadsheet row on its own line, separate columns with
        // visible delimiters, and normalize embedded tabs/newlines so they
        // cannot split or swallow neighboring cells.
        const plainText = clipboardRows
            .map((row, rowOffset) => row.map((value, columnOffset) => {
                const address =
                    columnLabel(minColumn + columnOffset) +
                    (minRow + rowOffset);
                const merged = mergedClipboardMap.get(address);
                if (merged && merged.masterAddress !== address) return "";
                return value
                    .replace(/[\\t\\r\\n]+/g, " ")
                    .replace(/\\s{2,}/g, " ")
                    .trim();
            }).join("  |  "))
            .join("\\r\\n");

        // HTML table preserves merged ranges using rowspan/colspan.
        const htmlRows = clipboardRows.map((row, rowOffset) => {
            const absoluteRow = minRow + rowOffset;
            const cells: string[] = [];
            row.forEach((value, columnOffset) => {
                const absoluteColumn = minColumn + columnOffset;
                const address = columnLabel(absoluteColumn) + absoluteRow;
                const merged = mergedClipboardMap.get(address);
                if (merged && merged.masterAddress !== address) return;

                const spanAttributes = merged
                    ? ` rowspan="${merged.rowSpan}" colspan="${merged.colSpan}"`
                    : "";

                const sourceCell = currentSheet.getCell(
                    absoluteRow,
                    absoluteColumn
                );
                const sourceValue = sourceCell.value;
                const sourceFormula = sourceValue && typeof sourceValue === "object" &&
                    "formula" in sourceValue && typeof sourceValue.formula === "string"
                    ? sourceValue.formula
                    : "";
                const formulaAttribute = sourceFormula
                    ? ` data-mysticos-formula="${escapeHtml(sourceFormula)}" data-mysticos-row="${absoluteRow}" data-mysticos-column="${absoluteColumn}"`
                    : "";
                const borderStyles: CSSProperties = {
                    ...getCellBorderStyle(sourceCell)
                };

                // Excel may store the bottom/right edges of a merged range
                // on its perimeter cells rather than on the master cell.
                if (merged) {
                    const top = absoluteRow;
                    const left = absoluteColumn;
                    const bottom = top + merged.rowSpan - 1;
                    const right = left + merged.colSpan - 1;
                    const rightBorder = getCellBorderStyle(
                        currentSheet.getCell(top, right)
                    ).borderRight;
                    const bottomBorder = getCellBorderStyle(
                        currentSheet.getCell(bottom, left)
                    ).borderBottom;
                    if (rightBorder) borderStyles.borderRight = rightBorder;
                    if (bottomBorder) borderStyles.borderBottom = bottomBorder;
                }

                const inlineStyle = Object.entries(borderStyles)
                    .map(([property, border]) => {
                        const cssProperty = property.replace(
                            /[A-Z]/g,
                            letter => `-${letter.toLowerCase()}`
                        );
                        return `${cssProperty}:${String(border)}`;
                    })
                    .join(";");

                const styleAttribute = inlineStyle
                    ? ` style="${inlineStyle}"`
                    : "";

                cells.push(
                    `<td${spanAttributes}${styleAttribute}${formulaAttribute}>${escapeHtml(value).replace(/\\r?\\n/g, "<br>")}</td>`
                );
            });
            return `<tr>${cells.join("")}</tr>`;
        });
        const htmlTable = `<html><head><meta charset="utf-8"><style>table{border-collapse:collapse;}td{padding:3px 6px;vertical-align:top;white-space:pre-wrap;}</style></head><body><table><tbody>${htmlRows.join("")}</tbody></table></body></html>`;

        event.clipboardData.setData("text/plain", plainText);
        event.clipboardData.setData("text/html", htmlTable);
        event.preventDefault();
        if (cut) {
            const changes: CellHistoryChange[] = [];
            for (let row = minRow; row <= maxRow; row++) {
                for (let column = minColumn; column <= maxColumn; column++) {
                    const cell = currentSheet.getCell(row, column);
                    changes.push({
                        address: cell.address,
                        before: cloneCellValue(cell.value),
                        after: null
                    });
                    cell.value = null;
                }
            }
            recordCellHistory(sheet.id, changes);
            cellPatchOnlyRef.current = false;
            pendingCellPatchesRef.current.clear();
            setDirty(true);
            void refresh("Cut selected cells. Export to save the workbook.");
        } else {
            setStatus("Copied " + (maxRow - minRow + 1) + " row(s) × " + (maxColumn - minColumn + 1) + " column(s).");
        }
    }

    
function handleCellKeyDown(
    event: ReactKeyboardEvent<HTMLTextAreaElement>,
    address: string
) {
    const match = /^(\$?)([A-Z]+)(\$?)(\d+)$/.exec(address);

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
        return;
    }

    if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "y"
    ) {
        event.preventDefault();
        redo();
        return;
    }

    if (
        (event.ctrlKey || event.metaKey) &&
        ["c", "x"].includes(event.key.toLowerCase())
    ) return;

    if (!match || !sheet) return;

    // Delete: xóa nội dung ô hoặc vùng đang chọn.
    if (event.key === "Delete") {
        event.preventDefault();

        const currentSheet = workbookRef.current?.getWorksheet(sheet.id);
        if (!currentSheet) return;

        const first = parseCellAddress(selectionRange.start);
        const last = parseCellAddress(selectionRange.end);
        if (!first || !last) return;

        const minRow = Math.min(first.row, last.row);
        const maxRow = Math.max(first.row, last.row);
        const minColumn = Math.min(first.column, last.column);
        const maxColumn = Math.max(first.column, last.column);

        const changes: CellHistoryChange[] = [];
        for (let row = minRow; row <= maxRow; row++) {
            for (let column = minColumn; column <= maxColumn; column++) {
                const cell = currentSheet.getCell(row, column);
                changes.push({
                    address: cell.address,
                    before: cloneCellValue(cell.value),
                    after: null
                });
                cell.value = null;
            }
        }

        recordCellHistory(sheet.id, changes);
        cellPatchOnlyRef.current = false;
        pendingCellPatchesRef.current.clear();
        setDirty(true);
        // Clearing cell contents should stay lightweight. Do not trigger a
        // full-workbook formula recalculation or CSDL lookup scan on Delete;
        // the exported workbook is configured to recalculate when opened in Excel.
        void refresh("Cleared selected cell contents. Export to save a file.", false);
        return;
    }

    // Backspace: để input xử lý xóa ký tự như bình thường.

    const column = [...match[2]].reduce(
        (value, character) =>
            value * 26 + character.charCodeAt(0) - 64,
        0
    );

    const row = Number(match[4]);

    let nextRow = row;
    let nextColumn = column;

    if (event.key === "ArrowUp") {
        nextRow--;
    } else if (
        event.key === "ArrowDown" ||
        event.key === "Enter"
    ) {
        nextRow++;
    } else if (event.key === "ArrowLeft") {
        nextColumn--;
    } else if (
        event.key === "ArrowRight" ||
        event.key === "Tab"
    ) {
        nextColumn += event.shiftKey ? -1 : 1;
    } else {
        return;
    }

    if (nextRow < 1 || nextColumn < 1) return;

    event.preventDefault();

    const nextAddress = `${columnLabel(nextColumn)}${nextRow}`;

    setSelectedAddress(nextAddress);
    setSelectionRange({ start: nextAddress, end: nextAddress });

    document
        .querySelector<HTMLInputElement>(
            `[aria-label="Cell ${nextAddress}"]`
        )
        ?.focus();
}

    function handleCellPaste(
        event: ReactClipboardEvent<HTMLTextAreaElement>,
        address: string
    ) {
        if (!sheet) return;
        const text = event.clipboardData.getData("text/plain");
        const html = event.clipboardData.getData("text/html");
        const hasTableData = text.includes("\t") || text.includes("\n");
        if (!text && !html) return;
        event.preventDefault();

        const match = /^(\$?)([A-Z]+)(\$?)(\d+)$/i.exec(address);
        if (!match) return;
        const currentSheet = workbookRef.current?.getWorksheet(sheet.id);
        if (!currentSheet) return;
        const startColumn = [...match[2].toUpperCase()].reduce(
            (value, character) => value * 26 + character.charCodeAt(0) - 64, 0
        );
        const startRow = Number(match[4]);

        type PastedCell = {
            value: string;
            formula?: string;
            sourceRow?: number;
            sourceColumn?: number;
            style?: CSSStyleDeclaration;
            rowSpan: number;
            colSpan: number;
            columnOffset: number;
        };
        let pastedRows: PastedCell[][] = [];

        // Excel's HTML clipboard contains rich cell formatting and merged spans.
        const MAX_CLIPBOARD_HTML_CHARS = 1_500_000;
        const MAX_PASTE_ROWS = 200;
        const MAX_PASTE_COLUMNS = 100;
        const MAX_PASTE_CELLS = 5_000;
        if (html && html.length <= MAX_CLIPBOARD_HTML_CHARS && typeof DOMParser !== "undefined") {
            try {
                const parsed = new DOMParser().parseFromString(html, "text/html");
                const table = parsed.querySelector("table");
                const htmlRows = table
                    ? Array.from(table.querySelectorAll("tr")).slice(0, MAX_PASTE_ROWS)
                    : [];
                const occupied = new Set<string>();
                pastedRows = htmlRows.map((tr, rowIndex) => {
                    const row: PastedCell[] = [];
                    let columnIndex = 0;
                    for (const element of Array.from(tr.querySelectorAll(":scope > td, :scope > th")).slice(0, MAX_PASTE_COLUMNS)) {
                        if (pastedRows.reduce((total, existingRow) => total + existingRow.length, row.length) >= MAX_PASTE_CELLS) break;
                        while (occupied.has(rowIndex + ":" + columnIndex)) columnIndex++;
                        const sourceCell = element as HTMLTableCellElement;
                        const rowSpan = Math.max(1, sourceCell.rowSpan || 1);
                        const colSpan = Math.max(1, sourceCell.colSpan || 1);
                        const childStyle = sourceCell.querySelector<HTMLElement>("span, div")?.style;
                        const combined = parsed.createElement("span");
                        combined.style.cssText = sourceCell.style.cssText + ";" + (childStyle?.cssText ?? "");
                        const value = (sourceCell.innerText || sourceCell.textContent || "")
                            .replace(/\u00a0/g, " ")
                            .replace(/\r/g, "");
                        row.push({
                            value,
                            formula: sourceCell.getAttribute("data-mysticos-formula") ?? undefined,
                            sourceRow: Number(sourceCell.getAttribute("data-mysticos-row")) || undefined,
                            sourceColumn: Number(sourceCell.getAttribute("data-mysticos-column")) || undefined,
                            style: combined.style,
                            rowSpan,
                            colSpan,
                            columnOffset: columnIndex
                        });
                        for (let r = rowIndex; r < rowIndex + rowSpan; r++) {
                            for (let c = columnIndex; c < columnIndex + colSpan; c++) {
                                if (r !== rowIndex || c !== columnIndex) occupied.add(r + ":" + c);
                            }
                        }
                        columnIndex += colSpan;
                    }
                    return row;
                });
            } catch {
                pastedRows = [];
            }
        }

        if (pastedRows.length === 0 && hasTableData) {
            const rows = text.replace(/\r/g, "").split("\n");
            if (rows.at(-1) === "") rows.pop();
            pastedRows = rows.map(line =>
                line.split("\t").map((value, columnOffset) => ({
                    value, rowSpan: 1, colSpan: 1, columnOffset
                }))
            );
        }
        if (pastedRows.length === 0) {
            pastedRows = [[{ value: text, rowSpan: 1, colSpan: 1, columnOffset: 0 }]];
        }

        const parseCssColor = (value: string): string | undefined => {
            const color = value.trim();
            if (!color || color === "transparent" || color === "inherit") return undefined;
            if (/^#[0-9a-f]{6}$/i.test(color)) return color.slice(1).toUpperCase();
            if (/^#[0-9a-f]{3}$/i.test(color)) return color.slice(1).split("").map(part => part + part).join("").toUpperCase();
            const rgb = color.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
            if (rgb) return [rgb[1], rgb[2], rgb[3]].map(part => Number(part).toString(16).padStart(2, "0")).join("").toUpperCase();
            return undefined;
        };
        const cssBorder = (value: string): ExcelJS.Border | undefined => {
            if (!value || value === "none" || value === "0px none") return undefined;
            const width = value.match(/(thin|medium|thick|\d+(?:\.\d+)?px)/i)?.[0] ?? "thin";
            const style = /double/i.test(value) ? "double" :
                /dotted/i.test(value) ? "dotted" :
                /dashed/i.test(value) ? "dashed" :
                width === "thick" || parseFloat(width) >= 3 ? "thick" :
                width === "medium" || parseFloat(width) >= 2 ? "medium" : "thin";
            const colorText = value.match(/(#[0-9a-f]{3,8}|rgba?\([^)]*\))/i)?.[0] ?? "";
            const argb = parseCssColor(colorText);
            return { style, ...(argb ? { color: { argb: "FF" + argb } } : {}) } as ExcelJS.Border;
        };

        const changes: CellHistoryChange[] = [];
        const newMerges: string[] = [];
        const existingMergedRanges = getWorksheetMergedRanges(currentSheet).map(range => {
            const [firstAddress, lastAddress] = range.split(":");
            return {
                first: parseCellAddress(firstAddress),
                last: parseCellAddress(lastAddress)
            };
        });
        pastedRows.forEach((row, rowOffset) => {
            row.forEach(item => {
                const targetRow = startRow + rowOffset;
                const targetColumn = startColumn + item.columnOffset;
                const cell = currentSheet.getCell(targetRow, targetColumn);
                const before = cloneCellValue(cell.value);
                if (item.formula) {
                    const formulaOriginRow = item.sourceRow ?? (startRow + rowOffset);
                    const formulaOriginColumn = item.sourceColumn ?? (startColumn + item.columnOffset);
                    const rowDelta = targetRow - formulaOriginRow;
                    const columnDelta = targetColumn - formulaOriginColumn;
                    cell.value = {
                        formula: translateFormulaReferences(item.formula, rowDelta, columnDelta)
                    };
                } else {
                    assignRawCellValue(cell, item.value);
                }
                changes.push({
                    address: cell.address,
                    before,
                    after: cloneCellValue(cell.value)
                });

                const style = item.style;
                if (style) {
                    const background = parseCssColor(style.backgroundColor || style.background);
                    const color = parseCssColor(style.color);
                    const fontFamily = style.fontFamily.replace(/["']/g, "").split(",")[0].trim();
                    const fontSize = Number.parseFloat(style.fontSize);
                    const font: Partial<ExcelJS.Font> = { ...cell.font };
                    if (color) font.color = { argb: "FF" + color };
                    if (fontFamily) font.name = fontFamily;
                    if (Number.isFinite(fontSize) && fontSize > 0) font.size = fontSize;
                    if (style.fontWeight) font.bold = style.fontWeight === "bold" || Number(style.fontWeight) >= 600;
                    if (style.fontStyle) font.italic = style.fontStyle === "italic";
                    if (style.textDecoration) {
                        font.underline = style.textDecoration.includes("underline");
                        font.strike = style.textDecoration.includes("line-through");
                    }
                    cell.font = font;
                    if (background) {
                        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF" + background } };
                    }

                    const horizontal = style.textAlign;
                    const vertical = style.verticalAlign;
                    if (horizontal || vertical || style.whiteSpace) {
                        cell.alignment = {
                            ...cell.alignment,
                            ...(horizontal === "center" || horizontal === "right" || horizontal === "left" ? { horizontal } : {}),
                            ...(vertical === "top" || vertical === "middle" || vertical === "bottom" ? { vertical } : {}),
                            ...(style.whiteSpace ? { wrapText: style.whiteSpace !== "nowrap" } : {})
                        };
                    }

                    const border: Partial<ExcelJS.Borders> = { ...cell.border };
                    const borderMap = [
                        ["borderTop", "top"], ["borderRight", "right"],
                        ["borderBottom", "bottom"], ["borderLeft", "left"]
                    ] as const;
                    for (const [cssName, sideName] of borderMap) {
                        const parsedBorder = cssBorder(style[cssName as keyof CSSStyleDeclaration] as string);
                        if (parsedBorder) border[sideName] = parsedBorder;
                    }
                    if (Object.keys(border).length) cell.border = border as ExcelJS.Borders;
                }

                if (item.rowSpan > 1 || item.colSpan > 1) {
                    const endRow = targetRow + item.rowSpan - 1;
                    const endColumn = targetColumn + item.colSpan - 1;
                    const range = cell.address + ":" + currentSheet.getCell(endRow, endColumn).address;
                    const overlapsExisting = existingMergedRanges.some(({ first, last }) =>
                        !!first && !!last &&
                        targetRow <= Math.max(first.row, last.row) &&
                        endRow >= Math.min(first.row, last.row) &&
                        targetColumn <= Math.max(first.column, last.column) &&
                        endColumn >= Math.min(first.column, last.column)
                    );
                    if (!overlapsExisting) newMerges.push(range);
                }
            });
        });

        for (const range of newMerges) {
            try { currentSheet.mergeCells(range); } catch { /* Ignore invalid clipboard merges. */ }
        }
        recordCellHistory(sheet.id, changes);
        cellPatchOnlyRef.current = false;
        pendingCellPatchesRef.current.clear();
        setSelectedAddress(address);
        setSelectionRange({ start: address, end: address });
        setDirty(true);
        void refresh("Pasted Excel cells with available formatting. Export to save the workbook.", false);
    }

    async function exportWorkbook() {
        const current = workbookRef.current;

        if (!current) {
            setError("Create or open a workbook before exporting.");
            return;
        }

        setBusy(true);
        setError("");

        try {
            // Refresh cached results for formulas supported by the local engine.
            // Unsupported formulas retain their existing cached results and are
            // still marked for recalculation by Excel when the file is opened.
            recalculateWorkbookFormulas(current);

            // Preserve formulas and ask Excel-compatible spreadsheet apps
            // to recalculate the workbook when the exported file is opened.
            current.calcProperties.calcMode = "auto";
            current.calcProperties.fullCalcOnLoad = true;
            current.calcProperties.forceFullCalc = true;

            // Export must not wait for remote CSDL lookups. Those lookups are
            // optional enrichments and can stall indefinitely in embedded browsers.
            // Formula results already available in the workbook are serialized as-is.
            if (!mountedRef.current) return;

            // Ask about password protection before the potentially expensive
            // XLSX inspection/serialization. This keeps the dialog responsive
            // even when a formula-heavy workbook takes time to export.
            const protectWithPassword = await requestPasswordProtectionChoice();
            if (protectWithPassword === null) {
                setStatus("Save cancelled.");
                return;
            }

            const password = protectWithPassword
                ? await requestPassword("save")
                : null;
            if (protectWithPassword && password === null) {
                setStatus("Save cancelled.");
                return;
            }

            if (!mountedRef.current) return;

            setStatus("Đang tạo dữ liệu file Excel (.xlsx)...");
            setError("");

            const originalBytes = sourceWorkbookBytesRef.current;
            const cellPatches = [...pendingCellPatchesRef.current.values()];
            const buffer =
                originalBytes && !dirty
                    ? await markXlsxForRecalculation(originalBytes)
                    : originalBytes && cellPatchOnlyRef.current && cellPatches.length > 0
                        ? await patchXlsxCellValues(originalBytes, cellPatches)
                        : await serializeXlsxWorkbook(
                            current,
                            originalBytes ?? undefined
                        );

            if (!mountedRef.current) return;

            let outputBytes = buffer;
            let passwordProtected = false;
            if (protectWithPassword && password !== null) {
                outputBytes = await encryptWorkbookBytes(buffer, password);
                passwordProtected = true;
            }

            const blobBytes = new ArrayBuffer(outputBytes.byteLength);
            new Uint8Array(blobBytes).set(outputBytes);
            const blob = new Blob([blobBytes], { type: XLSX_MIME });
            const downloadName = fileName.toLowerCase().endsWith(".xlsx")
                ? fileName
                : fileName + ".xlsx";

            // showSaveFilePicker requires a fresh user activation. Password
            // entry and encryption are asynchronous, so defer the picker to
            // a dedicated button click after the file is prepared.
            setPendingSave({
                blob,
                fileName: downloadName,
                passwordProtected,
                sourceBytes: buffer
            });
            setStatus("Đã tạo file Excel. Chọn vị trí để lưu.");
        } catch (cause) {
            if (mountedRef.current) {
                const message =
                    cause instanceof Error ? cause.message : String(cause);
                setError(message);
                setStatus("Không thể tạo file Excel. Xem thông báo lỗi trên màn hình.");
            }
        } finally {
            if (mountedRef.current) setBusy(false);
        }
    }

    async function savePendingWorkbook() {
        const pending = pendingSave;
        if (!pending || busy) return;

        setBusy(true);
        setError("");

        try {
            // The shared Save Engine owns destination selection and browser
            // download fallback. This editor only prepares the XLSX payload.
            await saveFile({
                blob: pending.blob,
                fileName: pending.fileName,
                mimeType: XLSX_MIME,
                description: "Excel Workbook"
            });

            sourceWorkbookBytesRef.current = pending.sourceBytes;
            cellPatchOnlyRef.current = true;
            pendingCellPatchesRef.current.clear();
            setDirty(false);
            setPendingSave(null);
            setStatus(pending.passwordProtected
                ? `Saved password-protected workbook ${pending.fileName}.`
                : `Saved ${pending.fileName}.`);
        } catch (cause) {
            if (mountedRef.current) {
                if (cause instanceof DOMException && cause.name === "AbortError") {
                    setStatus("Save cancelled. Choose a location to try again.");
                } else {
                    setError(
                        cause instanceof Error ? cause.message : String(cause)
                    );
                }
            }
        } finally {
            if (mountedRef.current) setBusy(false);
        }
    }

    function autoFitWorksheet() {
        const currentSheet = sheet ? workbookRef.current?.getWorksheet(sheet.id) : undefined;
        if (!currentSheet || busy) return;

        const maxColumn = Math.min(Math.max(currentSheet.columnCount, 1), MAX_VISIBLE_COLUMNS);
        const maxRow = Math.min(Math.max(currentSheet.rowCount, 1), MAX_VISIBLE_ROWS);
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        const widths: Record<number, number> = {};
        const fontForCell = (cell: ExcelJS.Cell) => {
            const font = cell.font;
            const size = typeof font?.size === "number" ? font.size : 11;
            const family = typeof font?.name === "string" ? font.name : "Arial";
            const weight = font?.bold ? "bold " : "";
            const italic = font?.italic ? "italic " : "";
            return { size, css: `${italic}${weight}${size * 4 / 3}px "${family}"` };
        };
        const measure = (value: string, cell: ExcelJS.Cell) => {
            if (!context) return value.length * 7;
            context.font = fontForCell(cell).css;
            return context.measureText(value).width;
        };
        const wrappedLineCount = (value: string, availableWidth: number, cell: ExcelJS.Cell) => {
            const explicitLines = value.split(/\r?\n/);
            if (!cell.alignment?.wrapText) return explicitLines.length;
            let count = 0;
            for (const explicitLine of explicitLines) {
                if (!explicitLine) {
                    count++;
                    continue;
                }
                const words = explicitLine.split(/\s+/);
                let line = "";
                for (const word of words) {
                    const candidate = line ? `${line} ${word}` : word;
                    if (line && measure(candidate, cell) > availableWidth) {
                        count++;
                        line = word;
                    } else {
                        line = candidate;
                    }
                    if (measure(line, cell) > availableWidth) {
                        let fragment = "";
                        for (const character of line) {
                            if (fragment && measure(fragment + character, cell) > availableWidth) {
                                count++;
                                fragment = character;
                            } else {
                                fragment += character;
                            }
                        }
                        line = fragment;
                    }
                }
                count++;
            }
            return Math.max(1, count);
        };

        // Measure rendered text with each cell's actual font instead of character counts.
        for (let columnNumber = 1; columnNumber <= maxColumn; columnNumber++) {
            let widestPixels = 0;
            for (let rowNumber = 1; rowNumber <= maxRow; rowNumber++) {
                const cell = currentSheet.getCell(rowNumber, columnNumber);
                const value = String(cell.text ?? cellText(cell.value) ?? "");
                for (const line of value.split(/\r?\n/)) {
                    widestPixels = Math.max(widestPixels, measure(line, cell));
                }
            }
            const width = Math.max(10, Math.min(60, (widestPixels + 18 - 5) / 7));
            widths[columnNumber] = width;
            currentSheet.getColumn(columnNumber).width = width;
        }

        for (let rowNumber = 1; rowNumber <= maxRow; rowNumber++) {
            const row = currentSheet.getRow(rowNumber);
            let requiredHeight = 22;
            for (let columnNumber = 1; columnNumber <= maxColumn; columnNumber++) {
                const cell = currentSheet.getCell(rowNumber, columnNumber);
                const value = String(cell.text ?? cellText(cell.value) ?? "");
                if (!value) continue;
                const font = fontForCell(cell);
                const availableWidth = Math.max(24, widths[columnNumber] * 7 - 18);
                if (value.split(/\r?\n/).some(line => measure(line, cell) > availableWidth)) {
                    cell.alignment = { ...cell.alignment, wrapText: true, vertical: "middle" };
                }
                const lines = wrappedLineCount(value, availableWidth, cell);
                const cellHeight = lines * font.size * 1.35 + 8;
                requiredHeight = Math.max(requiredHeight, cellHeight);
            }
            row.height = requiredHeight * 0.75;
        }

        cellPatchOnlyRef.current = false;
        pendingCellPatchesRef.current.clear();
        setDirty(true);
        void refresh("AutoFit applied using measured text widths and wrapped row heights.");
    }

    function addWorksheet() {
        const current = workbookRef.current;

        if (!current) {
            createWorkbook();
            return;
        }

        let index = current.worksheets.length + 1;
        let name = `Sheet${index}`;

        while (current.getWorksheet(name)) {
            name = `Sheet${++index}`;
        }

        current.addWorksheet(name);

        cellPatchOnlyRef.current = false;
        pendingCellPatchesRef.current.clear();
        setDirty(true);
        setSheetName(name);
        setSelectedAddress("A1");

        void refresh(`Added worksheet ${name}.`);
    }

    function renameWorksheet() {
        const current = workbookRef.current;

        const currentSheet = sheet
            ? current?.getWorksheet(sheet.id)
            : undefined;

        if (!current || !currentSheet) return;

        const oldName = currentSheet.name;

        const nextName = window
            .prompt("New worksheet name", oldName)
            ?.trim();

        if (!nextName || nextName === oldName) return;

        if (current.getWorksheet(nextName)) {
            setError(
                `A worksheet named "${nextName}" already exists.`
            );
            return;
        }

        try {
            currentSheet.name = nextName;

            cellPatchOnlyRef.current = false;
            pendingCellPatchesRef.current.clear();
            setDirty(true);
            setSheetName(nextName);

            void refresh(`Renamed ${oldName} to ${nextName}.`);
            setError("");
        } catch (cause) {
            setError(
                cause instanceof Error ? cause.message : String(cause)
            );
        }
    }

    function deleteWorksheet() {
        const current = workbookRef.current;

        const currentSheet = sheet
            ? current?.getWorksheet(sheet.id)
            : undefined;

        if (!current || !currentSheet) return;

        if (current.worksheets.length <= 1) {
            setError(
                "A workbook must contain at least one worksheet."
            );
            return;
        }

        const deletedName = currentSheet.name;

        const index = current.worksheets.findIndex(
            item => item.id === currentSheet.id
        );

        current.removeWorksheet(currentSheet.id);
        cellPatchOnlyRef.current = false;
        pendingCellPatchesRef.current.clear();
        setDirty(true);

        const next =
            current.worksheets[Math.max(0, index - 1)] ??
            current.worksheets[0];

        setSheetName(next.name);
        setSelectedAddress("A1");
        setError("");

        // Deleting a sheet only needs a fresh UI snapshot. Avoid
        // recalculating every formula and scanning CSDL lookups here;
        // Excel will recalculate formulas when the exported workbook opens.
        void refresh(`Deleted worksheet ${deletedName}.`, false);
    }

    return (
        <section
            aria-label="MysticOS Workbook Editor"
            style={isFullscreen ? { ...rootStyle, ...fullscreenRootStyle } : rootStyle}
        >
            <div style={isFullscreen ? { ...editorContainerStyle, ...fullscreenEditorContainerStyle } : editorContainerStyle}>
                {isFullscreen && (
                    <button
                        type="button"
                        onClick={toggleFullscreen}
                        style={fullscreenExitButtonStyle}
                        title="Exit spreadsheet fullscreen (Esc)"
                    >
                        Thu nhỏ ✕
                    </button>
                )}
                <header style={{ ...headerStyle, ...(isFullscreen ? fullscreenHiddenStyle : {}) }}>
                    <div>
                        <div style={eyebrowStyle}>
                            MYSTICOS / WORKBOOK EDITOR
                        </div>

                        <h1 style={headingStyle}>Excel Center</h1>

                        <div style={mutedStyle}>
                            Edit workbook cells locally, then export an .xlsx file.
                            Supported formulas are calculated in MysticOS.
                            Unsupported Excel formulas are preserved for Excel.
                            Operational data is not changed by this editor.
                        </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                        <button
                            type="button"
                            onClick={() => void toggleFullscreen()}
                            style={buttonStyle}
                            title={isFullscreen ? "Exit fullscreen (Esc)" : "Enter fullscreen"}
                        >
                            {isFullscreen ? "Thu nhỏ" : "⛶ Toàn màn hình"}
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                if (confirmDiscardChanges()) onClose();
                            }}
                            style={buttonStyle}
                        >
                            Back
                        </button>
                    </div>
                </header>

                <div style={{ ...toolbarStyle, ...(isFullscreen ? fullscreenHiddenStyle : {}) }}>
                    <button
                        type="button"
                        disabled={busy || !historyState.canUndo}
                        onClick={undo}
                        style={{
                            ...buttonStyle,
                            opacity: historyState.canUndo ? 1 : 0.45
                        }}
                        title="Undo (Ctrl+Z)"
                    >
                        ↶ Undo
                    </button>

                    <button
                        type="button"
                        disabled={busy || !historyState.canRedo}
                        onClick={redo}
                        style={{
                            ...buttonStyle,
                            opacity: historyState.canRedo ? 1 : 0.45
                        }}
                        title="Redo (Ctrl+Y)"
                    >
                        ↷ Redo
                    </button>

                    <button
                        type="button"
                        disabled={busy}
                        onClick={createWorkbook}
                        style={buttonStyle}
                    >
                        New
                    </button>

                    <label style={buttonStyle}>
                        {busy ? "Workingâ€¦" : "Open .xlsx"}

                        <input
                            aria-label="Open workbook file"
                            type="file"
                            accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                            disabled={busy}
                            onChange={event => {
                                void openWorkbook(event.target.files?.[0]);
                                event.currentTarget.value = "";
                            }}
                            style={{ display: "none" }}
                        />
                    </label>

                    <button
                        type="button"
                        disabled={!worksheetViews.length || busy}
                        onClick={() => void exportWorkbook()}
                        style={primaryButtonStyle}
                    >
                        Lưu file .xlsx
                    </button>

                    <button
                        type="button"
                        disabled={!sheet || busy}
                        onClick={() => void copySelectionAsImage()}
                        style={buttonStyle}
                        title="Copy vùng đang chọn thành ảnh PNG để dán vào Zalo"
                    >
                        Copy as Image
                    </button>

                    <input
                        aria-label="Workbook file name"
                        value={fileName}
                        onChange={event => setFileName(event.target.value)}
                        style={nameInputStyle}
                    />

                    <span style={mutedStyle}>
                        {sheet
                            ? `${sheet.rowCount} rows Â· ${sheet.columnCount} columns${dirty ? " Â· Unsaved changes" : ""}`
                            : "No workbook open"}
                    </span>
                </div>

                <div style={isFullscreen ? { ...formulaStyle, marginTop: 2, padding: "3px 8px", gap: 8, borderRadius: 5 } : formulaStyle}>
                    <input
                        aria-label="Cell address"
                        title="Nhập địa chỉ ô, ví dụ A1 hoặc C25, rồi nhấn Enter"
                        value={addressInput}
                        onChange={event => setAddressInput(event.target.value.toUpperCase())}
                        onBlur={() => setAddressInput(selectedAddress)}
                        onKeyDown={event => {
                            if (event.key !== "Enter") return;
                            const parsed = parseCellAddress(addressInput.trim());
                            if (!parsed || !sheet) {
                                setAddressInput(selectedAddress);
                                return;
                            }
                            const address = columnLabel(parsed.column) + parsed.row;
                            setSelectedAddress(address);
                            setSelectionRange({ start: address, end: address });
                            setAddressInput(address);
                            if (parsed.column < columnWindowStart || parsed.column >= columnWindowStart + MAX_VISIBLE_COLUMNS) {
                                const nextStart = Math.max(1, parsed.column - MAX_VISIBLE_COLUMNS + 1);
                                setColumnWindowStart(nextStart);
                                void refresh(undefined, false, nextStart);
                            }
                        }}
                        style={{ ...formulaInputStyle, flex: "0 0 76px", width: 76, textAlign: "center", fontWeight: 700 }}
                    />

                    <span style={{ color: "#8ea0bd" }}>fx</span>

                    <input
                        aria-label="Selected cell value"
                        value={formulaBarDraft ?? selectedValue}
                        disabled={!sheet || busy}
                        onFocus={() => {
                            formulaBarDraftRef.current = selectedValue;
                            setFormulaBarDraft(selectedValue);
                        }}
                        onChange={event => {
                            const raw = event.target.value;
                            if (formulaBarDraftRef.current !== null || raw.startsWith("=")) {
                                formulaBarDraftRef.current = raw;
                                setFormulaBarDraft(raw);
                            } else {
                                updateCell(selectedAddress, raw);
                            }
                        }}
                        onBlur={event => {
                            // Read the committed text from the input itself. This is
                            // authoritative even if React has not flushed the latest
                            // controlled-state update before the blur event.
                            const draft = event.currentTarget.value;
                            formulaBarDraftRef.current = null;
                            setFormulaBarDraft(null);
                            const currentValue = sheet
                                ? cellText(
                                    workbookRef.current
                                        ?.getWorksheet(sheet.id)
                                        ?.getCell(selectedAddress).value ?? null
                                )
                                : "";
                            if (draft !== currentValue) {
                                updateCell(selectedAddress, draft);
                            }
                        }}
                        onKeyDown={event => {
                            if (event.key === "Enter") event.currentTarget.blur();
                        }}
                        placeholder="Select a cell and enter a value"
                        style={formulaInputStyle}
                    />
                </div>

                <div style={{ ...sheetTabsStyle, ...(isFullscreen ? fullscreenHiddenStyle : {}) }}>
                    {worksheetViews.map(item => (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                                setSheetName(item.name);
                                setSelectedAddress("A1");
                                setColumnWindowStart(1);
                            }}
                            style={
                                item.name === sheet?.name
                                    ? activeTabStyle
                                    : tabStyle
                            }
                        >
                            {item.name}
                        </button>
                    ))}

                    <button
                        type="button"
                        disabled={!sheet || busy}
                        onClick={autoFitWorksheet}
                        style={buttonStyle}
                        title="Automatically fit visible row heights and column widths"
                    >
                        AutoFit rows + columns
                    </button>

                    <button
                        type="button"
                        disabled={!worksheetViews.length}
                        onClick={addWorksheet}
                        style={tabStyle}
                    >
                        ＋ Sheet
                    </button>

                    <button
                        type="button"
                        disabled={!sheet}
                        onClick={renameWorksheet}
                        style={tabStyle}
                    >
                        Rename
                    </button>

                    <button
                        type="button"
                        disabled={!sheet}
                        onClick={deleteWorksheet}
                        style={tabStyle}
                    >
                        Delete
                    </button>
                </div>

                <div style={{ ...zoomToolbarStyle, ...(isFullscreen ? fullscreenHiddenStyle : {}) }}>
                    <span style={zoomLabelStyle}>ZOOM</span>

                    <button
                        type="button"
                        onClick={() => changeZoom(-10)}
                        disabled={zoom <= 50}
                        style={{
                            ...zoomButtonStyle,
                            opacity: zoom <= 50 ? 0.4 : 1
                        }}
                        aria-label="Zoom out"
                        title="Zoom out"
                    >
                        âˆ’
                    </button>

                    <span style={zoomValueStyle}>{zoom}%</span>

                    <button
                        type="button"
                        onClick={() => changeZoom(10)}
                        disabled={zoom >= 200}
                        style={{
                            ...zoomButtonStyle,
                            opacity: zoom >= 200 ? 0.4 : 1
                        }}
                        aria-label="Zoom in"
                        title="Zoom in"
                    >
                        +
                    </button>

                    <button
                        type="button"
                        onClick={() => setZoom(100)}
                        style={zoomResetStyle}
                        title="Reset zoom to 100 percent"
                    >
                        100%
                    </button>
                </div>

                <div
                    ref={gridViewportRef}
                    style={isFullscreen
                        ? { ...gridViewportStyle, flex: "1 1 0", height: "auto", maxHeight: "none", minHeight: 0, marginTop: 4 }
                        : gridViewportStyle}
                    onScroll={handleGridScroll}
                >
                    {sheet ? (
                        <table
                            style={{
                                ...gridStyle,
                                zoom: zoom / 100
                            }}
                        >
                            <thead>
                                <tr>
                                    <th style={cornerStyle}></th>

                                    <th aria-hidden="true" style={{ width: sheet.leftColumnSpacerWidth, minWidth: sheet.leftColumnSpacerWidth, padding: 0, border: 0 }} />
                                    {Array.from(
                                        { length: visibleColumnNumbers.length },
                                        (_, index) => (
                                            <th
                                                key={index}
                                                style={{
                                                    ...columnHeaderStyle,
                                                    position: "relative",
                                                    width: excelColumnWidthToPixels(sheet?.columnWidths[visibleColumnNumbers[index]] ?? 8.43),
                                                    minWidth: excelColumnWidthToPixels(sheet?.columnWidths[visibleColumnNumbers[index]] ?? 8.43),
                                                    boxSizing: "border-box",
                                                    padding: "2px 3px"
                                                }}
                                            >
                                                {columnLabel(visibleColumnNumbers[index])}
                                                <span
                                                    role="separator"
                                                    aria-label={`Resize column ${columnLabel(visibleColumnNumbers[index])}`}
                                                    onPointerDown={event => beginResize(event, "column", visibleColumnNumbers[index])}
                                                    style={columnResizeHandleStyle}
                                                />
                                            </th>
                                        )
                                    )}
                                    <th aria-hidden="true" style={{ width: sheet.rightColumnSpacerWidth, minWidth: sheet.rightColumnSpacerWidth, padding: 0, border: 0 }} />
                                </tr>
                            </thead>

                            <tbody>
                                {Array.from(
                                    { length: visibleRowNumbers.length },
                                    (_, rowIndex) => (
                                        <tr key={rowIndex} style={{ height: excelRowHeightToPixels(sheet?.rowHeights[visibleRowNumbers[rowIndex]] ?? 15) }}>
                                            <th style={{ ...rowHeaderStyle, position: "relative" }}>
                                                {visibleRowNumbers[rowIndex]}
                                                <span
                                                    role="separator"
                                                    aria-label={`Resize row ${visibleRowNumbers[rowIndex]}`}
                                                    onPointerDown={event => beginResize(event, "row", visibleRowNumbers[rowIndex])}
                                                    style={rowResizeHandleStyle}
                                                />
                                            </th>
                                            <td aria-hidden="true" style={{ width: sheet.leftColumnSpacerWidth, minWidth: sheet.leftColumnSpacerWidth, padding: 0, border: 0 }} />

                                            {Array.from(
                                                { length: visibleColumnNumbers.length },
                                                (_, columnIndex) => {
                                                    const address =
                                                        `${columnLabel(visibleColumnNumbers[columnIndex])}${visibleRowNumbers[rowIndex]}`;

                                                    const value =
                                                        sheetValues[visibleRowNumbers[rowIndex]]?.[
                                                            visibleColumnNumbers[columnIndex]
                                                        ] as ExcelJS.CellValue;

                                                    const active =
                                                        selectedAddress === address;
                                                    const rangeStart = parseCellAddress(selectionRange.start);
                                                    const rangeEnd = parseCellAddress(selectionRange.end);
                                                    const currentPosition = parseCellAddress(address);
                                                    const inSelection = Boolean(
                                                        rangeStart && rangeEnd && currentPosition &&
                                                        currentPosition.row >= Math.min(rangeStart.row, rangeEnd.row) &&
                                                        currentPosition.row <= Math.max(rangeStart.row, rangeEnd.row) &&
                                                        currentPosition.column >= Math.min(rangeStart.column, rangeEnd.column) &&
                                                        currentPosition.column <= Math.max(rangeStart.column, rangeEnd.column)
                                                    );

                                                    const merged = mergedCellMap.get(address);

                                                    if (
                                                        merged &&
                                                        merged.masterAddress !== address
                                                    ) {
                                                        return null;
                                                    }

                                                    return (
                                                        <td
                                                            key={address}
                                                            rowSpan={merged?.rowSpan}
                                                            colSpan={merged?.colSpan}
                                                            style={{
                                                                ...(active ? activeCellStyle : inSelection ? selectedRangeCellStyle : cellStyle),
                                                                ...(sheet?.cellStyles[address] ?? {}),
                                                                ...(sheet?.cellBorders[address] ?? {}),
                                                                width: excelColumnWidthToPixels(sheet?.columnWidths[visibleColumnNumbers[columnIndex]] ?? 8.43),
                                                                minWidth: excelColumnWidthToPixels(sheet?.columnWidths[visibleColumnNumbers[columnIndex]] ?? 8.43),
                                                                height: excelRowHeightToPixels(sheet?.rowHeights[visibleRowNumbers[rowIndex]] ?? 15)
                                                            }}
                                                        >
                                                            <textarea
                                                                aria-label={`Cell ${address}`}
                                                                key={`${address}:${sheet?.formattedDates[address] ?? cellFormulaText(value)}`}
                                                                defaultValue={sheet?.formattedDates[address] ?? cellFormulaText(value)}
                                                                style={{
                                                                    ...cellInputStyle,
                                                                    color: (sheet?.cellStyles[address]?.color as string) ?? "#000000",
                                                                    fontWeight: (sheet?.cellStyles[address]?.fontWeight as CSSProperties["fontWeight"]) ?? 400,
                                                                    fontStyle: (sheet?.cellStyles[address]?.fontStyle as CSSProperties["fontStyle"]) ?? "normal",
                                                                    fontSize: (sheet?.cellStyles[address]?.fontSize as number) ?? 12,
                                                                    textAlign: (sheet?.cellStyles[address]?.textAlign as CSSProperties["textAlign"]) ?? "left",
                                                                    // Keep the editable control on the same opaque fill as its cell.
                                                                    // A transparent textarea can expose the browser's dark form-control
                                                                    // surface when the app is running with color-scheme: light dark.
                                                                    backgroundColor: (sheet?.cellStyles[address]?.backgroundColor as string) ?? "#ffffff",
                                                                    colorScheme: "light",
                                                                    height: "100%",
                                                                    minHeight: 0,
                                                                    whiteSpace: "pre-wrap",
                                                                    overflow: "hidden",
                                                                    resize: "none"
                                                                }}
                                                                disabled={busy}
                                                                onFocus={() => {
                                                                    setSelectedAddress(address);
                                                                    if (!selectingRangeRef.current) setSelectionRange({ start: address, end: address });
                                                                }}
                                                                onMouseDown={event => {
                                                                   if (event.button !== 0) return;
                                                                   selectingRangeRef.current = true;
                                                                   selectionAnchorRef.current = address;
                                                                   setSelectedAddress(address);
                                                                   setSelectionRange({ start: address, end: address });
                                                                }}
                                                                onMouseEnter={() => {
                                                                    if (selectingRangeRef.current && selectionAnchorRef.current) {
                                                                        setSelectionRange({ start: selectionAnchorRef.current, end: address });
                                                                    }
                                                                }}
                                                                onCopy={event => handleGridCopy(event)}
                                                                onCut={event => handleGridCopy(event, true)}
                                                                onChange={event => {
                                                                    // The textarea is uncontrolled. Typing updates only this DOM
                                                                    // element and a ref, never the large React spreadsheet tree.
                                                                    cellFormulaDraftsRef.current[address] = event.currentTarget.value;
                                                                }}
                                                                onBlur={() => {
                                                                    if (Object.prototype.hasOwnProperty.call(cellFormulaDraftsRef.current, address)) {
                                                                        const draft = cellFormulaDraftsRef.current[address];
                                                                        delete cellFormulaDraftsRef.current[address];
                                                                        updateCell(address, draft);
                                                                    }
                                                                }}
                                                                onKeyDown={event =>
                                                                    handleCellKeyDown(
                                                                        event,
                                                                        address
                                                                    )
                                                                }
                                                                onPaste={event =>
                                                                    handleCellPaste(
                                                                        event,
                                                                        address
                                                                    )
                                                                }
                                                            />
                                                        </td>
                                                    );
                                                }
                                            )}
                                            <td aria-hidden="true" style={{ width: sheet.rightColumnSpacerWidth, minWidth: sheet.rightColumnSpacerWidth, padding: 0, border: 0 }} />
                                        </tr>
                                    )
                                )}
                            </tbody>
                        </table>
                    ) : (
                        <div style={emptyStateStyle}>
                            Create a workbook or open an existing .xlsx file.
                        </div>
                    )}
                </div>

                <footer style={{ ...footerStyle, ...(isFullscreen ? fullscreenHiddenStyle : {}) }}>
                    <span aria-live="polite">{status}</span>

                    {error && (
                        <span role="status" aria-live="polite" style={errorStyle}>
                            {error}
                        </span>
                    )}


                </footer>
            </div>
        {(busy || error) && (
            <div
                role={error ? "alert" : "status"}
                aria-live="polite"
                style={{
                    position: "fixed",
                    left: 16,
                    right: 16,
                    bottom: 16,
                    zIndex: 2147483645,
                    maxWidth: 760,
                    margin: "0 auto",
                    padding: "12px 16px",
                    borderRadius: 10,
                    border: error ? "1px solid #f87171" : "1px solid #60a5fa",
                    background: error ? "#451a1a" : "#172554",
                    color: "#fff",
                    boxShadow: "0 8px 32px rgba(0,0,0,.35)",
                    whiteSpace: "pre-wrap",
                    overflowWrap: "anywhere"
                }}
            >
                {error || status || "Đang xử lý..."}
            </div>
        )}
        {passwordChoiceDialogOpen && (
            <div
                role="presentation"
                style={{ position: "fixed", inset: 0, zIndex: 2147483646, display: "grid", placeItems: "center", padding: 20, background: "rgba(2, 6, 23, .78)" }}
            >
                <div role="dialog" aria-modal="true" aria-labelledby="excel-password-choice-title" style={{ width: "min(440px, 100%)", padding: 20, borderRadius: 12, border: "1px solid rgba(148,163,184,.35)", background: "#111c30", color: "#eef2ff", boxShadow: "0 24px 80px rgba(0,0,0,.5)" }}>
                    <h2 id="excel-password-choice-title" style={{ margin: "0 0 8px", fontSize: 18 }}>Password protection</h2>
                    <p style={{ margin: "0 0 16px", color: "#aab5cc", fontSize: 13, lineHeight: 1.5 }}>Bạn có muốn đặt mật khẩu để yêu cầu nhập mật khẩu khi mở file Excel không?</p>
                    <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, flexWrap: "wrap" }}>
                        <button type="button" onClick={() => finishPasswordProtectionChoice(null)} style={buttonStyle}>Hủy</button>
                        <button type="button" onClick={() => finishPasswordProtectionChoice(false)} style={buttonStyle}>Không đặt mật khẩu</button>
                        <button type="button" onClick={() => finishPasswordProtectionChoice(true)} style={primaryButtonStyle}>Đặt mật khẩu</button>
                    </div>
                </div>
            </div>
        )}

        {passwordDialogMode && (
            <div
                role="presentation"
                onMouseDown={event => {
                    if (event.target === event.currentTarget) finishPasswordDialog(null);
                }}
                style={{
                    position: "fixed", inset: 0, zIndex: 2147483647,
                    display: "grid", placeItems: "center", padding: 20,
                    background: "rgba(2, 6, 23, .78)"
                }}
            >
                <form
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="excel-password-title"
                    onSubmit={event => { event.preventDefault(); submitPasswordDialog(); }}
                    style={{
                        width: "min(420px, 100%)", padding: 22, borderRadius: 12,
                        border: "1px solid rgba(148,163,184,.35)", background: "#111c30",
                        color: "#eef2ff", boxShadow: "0 24px 80px rgba(0,0,0,.5)"
                    }}
                >
                    <h2 id="excel-password-title" style={{ margin: "0 0 8px", fontSize: 18 }}>
                        {passwordDialogMode === "open" ? "Unlock Excel workbook" : "Set workbook password"}
                    </h2>
                    <p style={{ margin: "0 0 16px", color: "#aab5cc", fontSize: 12, lineHeight: 1.5 }}>
                        {passwordDialogMode === "open"
                            ? "Enter the password to decrypt and open this workbook."
                            : "This password will be required to open the saved .xlsx file. MysticOS will not store it."}
                    </p>
                    <label htmlFor="excel-open-password" style={{ display: "block", marginBottom: 6, fontSize: 12 }}>
                        Password
                    </label>
                    <input
                        id="excel-open-password"
                        type="password"
                        autoComplete="new-password"
                        autoFocus
                        value={passwordValue}
                        onChange={event => setPasswordValue(event.target.value)}
                        style={{ width: "100%", boxSizing: "border-box", padding: 10, borderRadius: 6, border: "1px solid #52627b", color: "#eef2ff", background: "#0b1322" }}
                    />
                    {passwordDialogMode === "save" && (
                        <>
                            <label htmlFor="excel-confirm-password" style={{ display: "block", margin: "12px 0 6px", fontSize: 12 }}>
                                Confirm password
                            </label>
                            <input
                                id="excel-confirm-password"
                                type="password"
                                autoComplete="new-password"
                                value={passwordConfirmValue}
                                onChange={event => setPasswordConfirmValue(event.target.value)}
                                style={{ width: "100%", boxSizing: "border-box", padding: 10, borderRadius: 6, border: "1px solid #52627b", color: "#eef2ff", background: "#0b1322" }}
                            />
                        </>
                    )}
                    <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 18 }}>
                        <button type="button" onClick={() => finishPasswordDialog(null)} style={buttonStyle}>Cancel</button>
                        <button type="submit" style={primaryButtonStyle}>
                            {passwordDialogMode === "open" ? "Open workbook" : "Encrypt and save"}
                        </button>
                    </div>
                </form>
            </div>
        )}
        {pendingSave && (
            <div
                role="presentation"
                style={{
                    position: "fixed", inset: 0, zIndex: 2147483647,
                    display: "grid", placeItems: "center", padding: 20,
                    background: "rgba(2, 6, 23, .78)"
                }}
            >
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="excel-save-location-title"
                    style={{
                        width: "min(420px, 100%)", padding: 22, borderRadius: 12,
                        border: "1px solid rgba(148,163,184,.35)", background: "#111c30",
                        color: "#eef2ff", boxShadow: "0 24px 80px rgba(0,0,0,.5)"
                    }}
                >
                    <h2 id="excel-save-location-title" style={{ margin: "0 0 8px", fontSize: 18 }}>
                        Choose save location
                    </h2>
                    <p style={{ margin: "0 0 16px", color: "#aab5cc", fontSize: 12, lineHeight: 1.5 }}>
                        {pendingSave.passwordProtected
                            ? "The password-protected workbook is ready. Choose where to save the .xlsx file."
                            : "Your workbook is ready. Choose where to save the .xlsx file."}
                    </p>
                    <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                        <button
                            type="button"
                            disabled={busy}
                            onClick={() => {
                                setPendingSave(null);
                                setStatus("Save cancelled.");
                            }}
                            style={buttonStyle}
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            disabled={busy}
                            onClick={() => void savePendingWorkbook()}
                            style={primaryButtonStyle}
                        >
                            Choose location and save
                        </button>
                    </div>
                </div>
            </div>
        )}
        </section>
    );
}

const rootStyle: CSSProperties = {
    position: "absolute",
    inset: 0,
    zIndex: 600,
    pointerEvents: "auto",
    overflowX: "hidden",
    overflowY: "auto",
    padding: "clamp(14px, 2vw, 28px)",
    boxSizing: "border-box",
    color: "#eef2ff",
    background: "#080d19"
};

const fullscreenRootStyle: CSSProperties = {
    position: "fixed",
    inset: 0,
    width: "100vw",
    height: "100vh",
    minHeight: 0,
    zIndex: 2147483647,
    overflow: "hidden",
    padding: 8,
    boxSizing: "border-box",
    background: "#080d19"
};

const fullscreenEditorContainerStyle: CSSProperties = {
    maxWidth: "none",
    width: "100%",
    height: "100%",
    minHeight: 0,
    margin: 0
};

const fullscreenHiddenStyle: CSSProperties = {
    display: "none"
};

const editorContainerStyle: CSSProperties = {
    maxWidth: 1500,
    minHeight: "100%",
    height: "auto",
    margin: "0 auto",
    display: "flex",
    flexDirection: "column"
};

const headerStyle: CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 20,
    marginBottom: 18
};

const headingStyle: CSSProperties = {
    margin: "7px 0",
    fontSize: 26
};

const eyebrowStyle: CSSProperties = {
    color: "#91a4c8",
    fontSize: 10,
    letterSpacing: ".18em"
};

const mutedStyle: CSSProperties = {
    color: "#aab5cc",
    fontSize: 12,
    lineHeight: 1.5
};

const toolbarStyle: CSSProperties = {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
    padding: 10,
    border: "1px solid rgba(148,163,184,.2)",
    borderRadius: 10,
    background: "#121c30"
};

const formulaStyle: CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginTop: 10,
    padding: "8px 12px",
    border: "1px solid rgba(148,163,184,.2)",
    borderRadius: 8,
    background: "#111a2b"
};

const formulaInputStyle: CSSProperties = {
    flex: 1,
    minWidth: 0,
    padding: 7,
    color: "#eef2ff",
    background: "#0b1322",
    border: "1px solid rgba(148,163,184,.25)",
    borderRadius: 5
};

const nameInputStyle: CSSProperties = {
    width: 180,
    padding: 8,
    color: "#eef2ff",
    background: "#0b1322",
    border: "1px solid rgba(148,163,184,.25)",
    borderRadius: 6
};

const buttonStyle: CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    padding: "8px 12px",
    color: "#e2e8f0",
    background: "rgba(255,255,255,.06)",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(148,163,184,.3)",
    borderRadius: 7,
    cursor: "pointer",
    fontSize: 12
};

const fullscreenExitButtonStyle: CSSProperties = {
    position: "fixed",
    top: 10,
    right: 14,
    zIndex: 2147483647,
    ...buttonStyle,
    background: "#263650",
    border: "1px solid #64748b"
};

const primaryButtonStyle: CSSProperties = {
    ...buttonStyle,
    color: "#07111f",
    background: "#b8d5ff",
    borderColor: "#b8d5ff",
    fontWeight: 700
};

const sheetTabsStyle: CSSProperties = {
    display: "flex",
    flexWrap: "wrap",
    gap: 5,
    alignItems: "center",
    marginTop: 10,
    padding: 7,
    background: "#111a2b",
    borderRadius: 8
};

const tabStyle: CSSProperties = {
    ...buttonStyle,
    padding: "6px 10px",
    fontSize: 11
};

const activeTabStyle: CSSProperties = {
    ...tabStyle,
    color: "#07111f",
    background: "#b8d5ff",
    borderColor: "#b8d5ff"
};

const zoomToolbarStyle: CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 9,
    marginTop: 10,
    padding: "7px 12px",
    background: "#111a2b",
    border: "1px solid rgba(148,163,184,.2)",
    borderRadius: 8
};

const zoomLabelStyle: CSSProperties = {
    color: "#91a4c8",
    fontSize: 10,
    letterSpacing: ".12em",
    marginRight: 5
};

const zoomButtonStyle: CSSProperties = {
    ...buttonStyle,
    width: 32,
    height: 30,
    justifyContent: "center",
    padding: 0,
    fontSize: 18
};

const zoomValueStyle: CSSProperties = {
    minWidth: 48,
    color: "#eef2ff",
    textAlign: "center",
    fontSize: 12,
    fontWeight: 700,
    fontVariantNumeric: "tabular-nums"
};

const zoomResetStyle: CSSProperties = {
    ...buttonStyle,
    padding: "6px 10px",
    fontSize: 11
};

const gridViewportStyle: CSSProperties = {
    // Keep the grid viewport bounded so its own vertical scrollbar remains
    // available instead of allowing the worksheet table to expand the page.
    flex: "0 1 55vh",
    height: "55vh",
    minHeight: 260,
    maxHeight: "calc(100vh - 300px)",
    minWidth: 0,
    overflowX: "auto",
    overflowY: "scroll",
    overscrollBehavior: "contain",
    marginTop: 10,
    border: "1px solid rgba(148,163,184,.25)",
    borderRadius: 8,
    background: "#0b1322"
};

const gridStyle: CSSProperties = {
    borderCollapse: "separate",
    borderSpacing: 0,
    tableLayout: "fixed",
    minWidth: "100%",
    fontSize: 12
};

const cornerStyle: CSSProperties = {
    position: "sticky",
    top: 0,
    left: 0,
    zIndex: 3,
    width: 42,
    background: "#263650",
    borderRight: "1px solid #40516b",
    borderBottom: "1px solid #40516b"
};

const columnHeaderStyle: CSSProperties = {
    position: "sticky",
    top: 0,
    zIndex: 2,
    minWidth: 0,
    boxSizing: "border-box",
    padding: "2px 3px",
    color: "#cbd5e1",
    background: "#263650",
    borderRight: "1px solid #40516b",
    borderBottom: "1px solid #40516b",
    textAlign: "center"
};

const rowHeaderStyle: CSSProperties = {
    position: "sticky",
    left: 0,
    zIndex: 1,
    minWidth: 42,
    boxSizing: "border-box",
    padding: "2px 3px",
    color: "#aab5cc",
    background: "#1b2940",
    borderRight: "1px solid #40516b",
    borderBottom: "1px solid #263650",
    textAlign: "center",
    fontWeight: 500
};

const columnResizeHandleStyle: CSSProperties = {
    position: "absolute",
    top: 0,
    right: -3,
    bottom: 0,
    width: 8,
    cursor: "col-resize",
    touchAction: "none",
    zIndex: 5
};

const rowResizeHandleStyle: CSSProperties = {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: -3,
    height: 8,
    cursor: "row-resize",
    touchAction: "none",
    zIndex: 5
};

const cellStyle: CSSProperties = {
    padding: 0,
    minWidth: 0,
    border: 0
};

const activeCellStyle: CSSProperties = {
    ...cellStyle,
    outline: "2px solid #7fb3ff",
    outlineOffset: -2
};

const selectedRangeCellStyle: CSSProperties = {
    ...cellStyle,
    background: "rgba(83, 145, 235, .28)",
    outline: "1px solid rgba(127, 179, 255, .7)",
    outlineOffset: -1
};

const cellInputStyle: CSSProperties = {
    width: "100%",
    height: "100%",
    minHeight: 0,
    boxSizing: "border-box",
    padding: "2px 4px",
    fontFamily: "inherit",
    whiteSpace: "pre-wrap",
    color: "#e2e8f0",
    background: "transparent",
    border: 0,
    outline: 0,
    fontSize: 12
};

const emptyStateStyle: CSSProperties = {
    padding: 48,
    textAlign: "center",
    color: "#aab5cc"
};

const errorStyle: CSSProperties = {
    color: "#fca5a5"
};

const footerStyle: CSSProperties = {
    display: "flex",
    flexWrap: "wrap",
    gap: 12,
    justifyContent: "space-between",
    padding: "10px 2px",
    color: "#aab5cc",
    fontSize: 11
};
