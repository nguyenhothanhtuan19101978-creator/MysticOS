import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ClipboardEvent as ReactClipboardEvent, KeyboardEvent as ReactKeyboardEvent } from "react";
import ExcelJS from "exceljs";
import { loadXlsxWorkbook, serializeXlsxWorkbook } from "./workbookIO";

interface Props {
    onClose: () => void;
}

interface WorksheetSnapshot {
    id: number;
    name: string;
    rowCount: number;
    columnCount: number;
    values: unknown[][];
}

const MAX_VISIBLE_ROWS = 100;
const MAX_VISIBLE_COLUMNS = 26;
const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

function cellText(value: ExcelJS.CellValue): string {
    if (value === null || value === undefined) return "";
    if (value instanceof Date) return value.toISOString();
    if (typeof value === "object") {
        if ("text" in value && typeof value.text === "string") return value.text;
        if ("formula" in value && typeof value.formula === "string") return `=${value.formula}`;
        if ("sharedFormula" in value && typeof value.sharedFormula === "string") return `=${value.sharedFormula}`;
        if ("richText" in value && Array.isArray(value.richText)) {
            return value.richText.map(part => part.text).join("");
        }
        if ("result" in value) return String(value.result ?? "");
        return JSON.stringify(value);
    }
    return String(value);
}

function valueAtAddress(values: unknown[][], address: string): string {
    const match = /^(\$?)([A-Z]+)(\$?)(\d+)$/.exec(address.toUpperCase());
    if (!match) return "";
    let column = 0;
    for (const character of match[2]) column = column * 26 + character.charCodeAt(0) - 64;
    const row = Number(match[4]);
    return cellText(values[row]?.[column] as ExcelJS.CellValue);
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

function assignRawCellValue(cell: ExcelJS.Cell, raw: string): void {
    const value = raw.trim();
    if (value === "") cell.value = null;
    else if (value.startsWith("=")) cell.value = { formula: value.slice(1) };
    else if (/^-?(?:\d+\.?\d*|\.\d+)$/.test(value)) cell.value = Number(value);
    else cell.value = raw;
}

export function MysticOSWorkbookEditor({ onClose }: Props) {
    const workbookRef = useRef<ExcelJS.Workbook | null>(null);
    const sourceWorkbookBytesRef = useRef<Uint8Array | null>(null);
    const mountedRef = useRef(false);
    const [fileName, setFileName] = useState("Untitled.xlsx");
    const [sheetName, setSheetName] = useState("");
    const [worksheetViews, setWorksheetViews] = useState<WorksheetSnapshot[]>([]);
    const [selectedAddress, setSelectedAddress] = useState("A1");
    const [status, setStatus] = useState("Create a workbook or open an .xlsx file to begin.");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const [dirty, setDirty] = useState(false);

    useEffect(() => {
        mountedRef.current = true;
        return () => { mountedRef.current = false; };
    }, []);

    const sheet = worksheetViews.find(item => item.name === sheetName) ?? worksheetViews[0] ?? null;
    const rowCount = sheet ? Math.max(sheet.rowCount, 20) : 20;
    const columnCount = sheet ? Math.max(sheet.columnCount, 12) : 12;
    const sheetValues = sheet?.values ?? [];
    const visibleRows = Math.min(rowCount, MAX_VISIBLE_ROWS);
    const visibleColumns = Math.min(columnCount, MAX_VISIBLE_COLUMNS);
    const selectedValue = sheet ? valueAtAddress(sheetValues, selectedAddress) : "";

    function refresh(nextStatus?: string) {
        const current = workbookRef.current;
        const snapshots: WorksheetSnapshot[] = current
            ? current.worksheets.map(worksheet => ({
                id: worksheet.id,
                name: worksheet.name,
                rowCount: worksheet.rowCount,
                columnCount: worksheet.columnCount,
                values: worksheet.getSheetValues() as unknown[][] ?? [],
            }))
            : [];
        setWorksheetViews(snapshots);
        if (nextStatus) setStatus(nextStatus);
    }

    function confirmDiscardChanges(): boolean {
        return !dirty || window.confirm("This workbook has unexported changes. Discard them?");
    }

    function createWorkbook() {
        if (!confirmDiscardChanges()) return;
        const next = new ExcelJS.Workbook();
        sourceWorkbookBytesRef.current = null;
        next.creator = "MysticOS Excel Center";
        next.addWorksheet("Sheet1");
        workbookRef.current = next;
        setFileName("Untitled.xlsx");
        setSheetName("Sheet1");
        setSelectedAddress("A1");
        setError("");
        setDirty(true);
        refresh("New workbook created. Export the workbook to save it.");
    }

    async function openWorkbook(file?: File) {
        if (!file || !confirmDiscardChanges()) return;
        setBusy(true);
        setError("");
        try {
            const bytes = new Uint8Array(await file.arrayBuffer());
            const next = await loadXlsxWorkbook(bytes);
            if (!mountedRef.current) return;
            if (next.worksheets.length === 0) {
                throw new Error("The selected workbook contains no worksheets.");
            }
            workbookRef.current = next;
            sourceWorkbookBytesRef.current = bytes;
            setFileName(file.name.toLowerCase().endsWith(".xlsx") ? file.name : file.name + ".xlsx");
            setSheetName(next.worksheets[0].name);
            setSelectedAddress("A1");
            setDirty(false);
            refresh(`Opened ${file.name} · ${next.worksheets.length} worksheet(s).`);
        } catch (cause) {
            if (mountedRef.current) setError(cause instanceof Error ? cause.message : String(cause));
        } finally {
            if (mountedRef.current) setBusy(false);
        }
    }

    function updateCell(address: string, raw: string) {
        if (!sheet) return;
        const currentSheet = workbookRef.current?.getWorksheet(sheet.id);
        if (!currentSheet) return;
        assignRawCellValue(currentSheet.getCell(address), raw);
        setSelectedAddress(address);
        setDirty(true);
        refresh("Cell updated in the in-memory workbook. Export to save a file.");
    }

    function handleCellKeyDown(event: ReactKeyboardEvent<HTMLInputElement>, address: string) {
        const match = /^(\$?)([A-Z]+)(\$?)(\d+)$/.exec(address);
        if (!match || !sheet) return;
        const column = [...match[2]].reduce((value, character) => value * 26 + character.charCodeAt(0) - 64, 0);
        const row = Number(match[4]);
        let nextRow = row;
        let nextColumn = column;
        if (event.key === "ArrowUp") nextRow--;
        else if (event.key === "ArrowDown" || event.key === "Enter") nextRow++;
        else if (event.key === "ArrowLeft") nextColumn--;
        else if (event.key === "ArrowRight" || event.key === "Tab") nextColumn += event.shiftKey ? -1 : 1;
        else return;
        if (nextRow < 1 || nextColumn < 1) return;
        event.preventDefault();
        const nextAddress = `${columnLabel(nextColumn)}${nextRow}`;
        setSelectedAddress(nextAddress);
        document.querySelector<HTMLInputElement>(`[aria-label="Cell ${nextAddress}"]`)?.focus();
    }

    function handleCellPaste(event: ReactClipboardEvent<HTMLInputElement>, address: string) {
        const text = event.clipboardData.getData("text/plain");
        if (!sheet || (!text.includes("\t") && !text.includes("\n"))) return;
        event.preventDefault();
        const match = /^(\$?)([A-Z]+)(\$?)(\d+)$/.exec(address);
        if (!match) return;
        const currentSheet = workbookRef.current?.getWorksheet(sheet.id);
        if (!currentSheet) return;
        const startColumn = [...match[2]].reduce((value, character) => value * 26 + character.charCodeAt(0) - 64, 0);
        const startRow = Number(match[4]);
        const rows = text.replace(/\r/g, "").split("\n");
        if (rows.at(-1) === "") rows.pop();
        rows.forEach((line, rowOffset) => {
            line.split("\t").forEach((value, columnOffset) => {
                assignRawCellValue(currentSheet.getCell(startRow + rowOffset, startColumn + columnOffset), value);
            });
        });
        setSelectedAddress(address);
        setDirty(true);
        refresh("Pasted tabular data into the in-memory workbook. Export to save a file.");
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
            const originalBytes = sourceWorkbookBytesRef.current;
            const buffer = originalBytes && !dirty
                ? originalBytes
                : await serializeXlsxWorkbook(current, originalBytes ?? undefined);
            if (!mountedRef.current) return;
            const blobBytes = new ArrayBuffer(buffer.byteLength);
            new Uint8Array(blobBytes).set(buffer);
            const blob = new Blob([blobBytes], { type: XLSX_MIME });
            const url = URL.createObjectURL(blob);
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = fileName.toLowerCase().endsWith(".xlsx") ? fileName : fileName + ".xlsx";
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();
            window.setTimeout(() => URL.revokeObjectURL(url), 1000);
            sourceWorkbookBytesRef.current = buffer;
            setDirty(false);
            setStatus(`Exported ${anchor.download}.`);
        } catch (cause) {
            if (mountedRef.current) setError(cause instanceof Error ? cause.message : String(cause));
        } finally {
            if (mountedRef.current) setBusy(false);
        }
    }

    function addWorksheet() {
        const current = workbookRef.current;
        if (!current) {
            createWorkbook();
            return;
        }
        let index = current.worksheets.length + 1;
        let name = `Sheet${index}`;
        while (current.getWorksheet(name)) name = `Sheet${++index}`;
        current.addWorksheet(name);
        setDirty(true);
        setSheetName(name);
        setSelectedAddress("A1");
        refresh(`Added worksheet ${name}.`);
    }

    function renameWorksheet() {
        const current = workbookRef.current;
        const currentSheet = sheet ? current?.getWorksheet(sheet.id) : undefined;
        if (!current || !currentSheet) return;
        const oldName = currentSheet.name;
        const nextName = window.prompt("New worksheet name", oldName)?.trim();
        if (!nextName || nextName === oldName) return;
        if (current.getWorksheet(nextName)) {
            setError(`A worksheet named "${nextName}" already exists.`);
            return;
        }
        try {
            currentSheet.name = nextName;
            setDirty(true);
            setSheetName(nextName);
            refresh(`Renamed ${oldName} to ${nextName}.`);
            setError("");
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : String(cause));
        }
    }

    function deleteWorksheet() {
        const current = workbookRef.current;
        const currentSheet = sheet ? current?.getWorksheet(sheet.id) : undefined;
        if (!current || !currentSheet) return;
        if (current.worksheets.length <= 1) {
            setError("A workbook must contain at least one worksheet.");
            return;
        }
        const deletedName = currentSheet.name;
        const index = current.worksheets.findIndex(item => item.id === currentSheet.id);
        current.removeWorksheet(currentSheet.id);
        setDirty(true);
        const next = current.worksheets[Math.max(0, index - 1)] ?? current.worksheets[0];
        setSheetName(next.name);
        setSelectedAddress("A1");
        setError("");
        refresh(`Deleted worksheet ${deletedName}.`);
    }

    return (
        <section aria-label="MysticOS Workbook Editor" style={rootStyle}>
            <div style={{ maxWidth: 1500, margin: "0 auto", display: "flex", flexDirection: "column", minHeight: "100%" }}>
                <header style={headerStyle}>
                    <div>
                        <div style={eyebrowStyle}>MYSTICOS / WORKBOOK EDITOR</div>
                        <h1 style={{ margin: "7px 0", fontSize: 26 }}>Excel Center</h1>
                        <div style={mutedStyle}>Edit workbook cells locally, then export an .xlsx file. Formula expressions are stored for Excel to calculate when opened. Operational data is not changed by this editor.</div>
                    </div>
                    <button type="button" onClick={() => { if (confirmDiscardChanges()) onClose(); }} style={buttonStyle}>Back</button>
                </header>

                <div style={toolbarStyle}>
                    <button type="button" disabled={busy} onClick={createWorkbook} style={buttonStyle}>New</button>
                    <label style={buttonStyle}>
                        {busy ? "Working…" : "Open .xlsx"}
                        <input aria-label="Open workbook file" type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" disabled={busy} onChange={event => { void openWorkbook(event.target.files?.[0]); event.currentTarget.value = ""; }} style={{ display: "none" }} />
                    </label>
                    <button type="button" disabled={!worksheetViews.length || busy} onClick={() => void exportWorkbook()} style={primaryButtonStyle}>Export .xlsx</button>
                    <input aria-label="Workbook file name" value={fileName} onChange={event => setFileName(event.target.value)} style={nameInputStyle} />
                    <span style={mutedStyle}>{sheet ? `${sheet.rowCount} rows · ${sheet.columnCount} columns${dirty ? " · Unsaved changes" : ""}` : "No workbook open"}</span>
                </div>

                <div style={formulaStyle}>
                    <strong style={{ minWidth: 52 }}>{selectedAddress}</strong>
                    <span style={{ color: "#8ea0bd" }}>fx</span>
                    <input aria-label="Selected cell value" value={selectedValue} disabled={!sheet || busy} onChange={event => updateCell(selectedAddress, event.target.value)} placeholder="Select a cell and enter a value" style={formulaInputStyle} />
                </div>

                <div style={sheetTabsStyle}>
                    {worksheetViews.map(item => (
                        <button key={item.id} type="button" onClick={() => { setSheetName(item.name); setSelectedAddress("A1"); }} style={item.name === sheet?.name ? activeTabStyle : tabStyle}>{item.name}</button>
                    ))}
                    <button type="button" disabled={!worksheetViews.length} onClick={addWorksheet} style={tabStyle}>＋ Sheet</button>
                    <button type="button" disabled={!sheet} onClick={renameWorksheet} style={tabStyle}>Rename</button>
                    <button type="button" disabled={!sheet} onClick={deleteWorksheet} style={tabStyle}>Delete</button>
                </div>

                <div style={gridViewportStyle}>
                    {sheet ? (
                        <table style={gridStyle}>
                            <thead><tr><th style={cornerStyle}></th>{Array.from({ length: visibleColumns }, (_, index) => <th key={index} style={columnHeaderStyle}>{columnLabel(index + 1)}</th>)}</tr></thead>
                            <tbody>
                                {Array.from({ length: visibleRows }, (_, rowIndex) => (
                                    <tr key={rowIndex}>
                                        <th style={rowHeaderStyle}>{rowIndex + 1}</th>
                                        {Array.from({ length: visibleColumns }, (_, columnIndex) => {
                                            const address = `${columnLabel(columnIndex + 1)}${rowIndex + 1}`;
                                            const value = sheetValues[rowIndex + 1]?.[columnIndex + 1] as ExcelJS.CellValue;
                                            const active = selectedAddress === address;
                                            return <td key={address} style={active ? activeCellStyle : cellStyle}><input aria-label={`Cell ${address}`} value={cellText(value)} disabled={busy} onFocus={() => setSelectedAddress(address)} onChange={event => updateCell(address, event.target.value)} onKeyDown={event => handleCellKeyDown(event, address)} onPaste={event => handleCellPaste(event, address)} style={cellInputStyle} /></td>;
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div style={{ padding: 48, textAlign: "center", color: "#aab5cc" }}>Create a workbook or open an existing .xlsx file.</div>
                    )}
                </div>

                <footer style={footerStyle}>
                    <span aria-live="polite">{status}</span>
                    {error && <span role="alert" style={{ color: "#fca5a5" }}>{error}</span>}
                    {sheet && (rowCount > MAX_VISIBLE_ROWS || columnCount > MAX_VISIBLE_COLUMNS) && <span>Grid preview limited to {MAX_VISIBLE_ROWS} rows × {MAX_VISIBLE_COLUMNS} columns; workbook data beyond the visible area is preserved on export.</span>}
                </footer>
            </div>
        </section>
    );
}

const rootStyle: CSSProperties = { position: "absolute", inset: 0, zIndex: 600, overflow: "auto", padding: "clamp(14px, 2vw, 28px)", boxSizing: "border-box", color: "#eef2ff", background: "#080d19" };
const headerStyle: CSSProperties = { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, marginBottom: 18 };
const eyebrowStyle: CSSProperties = { color: "#91a4c8", fontSize: 10, letterSpacing: ".18em" };
const mutedStyle: CSSProperties = { color: "#aab5cc", fontSize: 12, lineHeight: 1.5 };
const toolbarStyle: CSSProperties = { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, padding: 10, border: "1px solid rgba(148,163,184,.2)", borderRadius: 10, background: "#121c30" };
const formulaStyle: CSSProperties = { display: "flex", alignItems: "center", gap: 12, marginTop: 10, padding: "8px 12px", border: "1px solid rgba(148,163,184,.2)", borderRadius: 8, background: "#111a2b" };
const formulaInputStyle: CSSProperties = { flex: 1, minWidth: 0, padding: 7, color: "#eef2ff", background: "#0b1322", border: "1px solid rgba(148,163,184,.25)", borderRadius: 5 };
const nameInputStyle: CSSProperties = { width: 180, padding: 8, color: "#eef2ff", background: "#0b1322", border: "1px solid rgba(148,163,184,.25)", borderRadius: 6 };
const buttonStyle: CSSProperties = { display: "inline-flex", alignItems: "center", padding: "8px 12px", color: "#e2e8f0", background: "rgba(255,255,255,.06)", borderWidth: 1, borderStyle: "solid", borderColor: "rgba(148,163,184,.3)", borderRadius: 7, cursor: "pointer", fontSize: 12 };
const primaryButtonStyle: CSSProperties = { ...buttonStyle, color: "#07111f", background: "#b8d5ff", borderColor: "#b8d5ff", fontWeight: 700 };
const sheetTabsStyle: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 5, alignItems: "center", marginTop: 10, padding: 7, background: "#111a2b", borderRadius: 8 };
const tabStyle: CSSProperties = { ...buttonStyle, padding: "6px 10px", fontSize: 11 };
const activeTabStyle: CSSProperties = { ...tabStyle, color: "#07111f", background: "#b8d5ff", borderColor: "#b8d5ff" };
const gridViewportStyle: CSSProperties = { flex: 1, minHeight: 320, overflow: "auto", marginTop: 10, border: "1px solid rgba(148,163,184,.25)", borderRadius: 8, background: "#0b1322" };
const gridStyle: CSSProperties = { borderCollapse: "separate", borderSpacing: 0, tableLayout: "fixed", minWidth: "100%", fontSize: 12 };
const cornerStyle: CSSProperties = { position: "sticky", top: 0, left: 0, zIndex: 3, width: 42, background: "#263650", borderRight: "1px solid #40516b", borderBottom: "1px solid #40516b" };
const columnHeaderStyle: CSSProperties = { position: "sticky", top: 0, zIndex: 2, minWidth: 120, padding: 7, color: "#cbd5e1", background: "#263650", borderRight: "1px solid #40516b", borderBottom: "1px solid #40516b", textAlign: "center" };
const rowHeaderStyle: CSSProperties = { position: "sticky", left: 0, zIndex: 1, minWidth: 42, padding: 5, color: "#aab5cc", background: "#1b2940", borderRight: "1px solid #40516b", borderBottom: "1px solid #263650", textAlign: "center", fontWeight: 500 };
const cellStyle: CSSProperties = { padding: 0, minWidth: 120, height: 30, borderRight: "1px solid rgba(148,163,184,.14)", borderBottom: "1px solid rgba(148,163,184,.14)" };
const activeCellStyle: CSSProperties = { ...cellStyle, outline: "2px solid #7fb3ff", outlineOffset: -2 };
const cellInputStyle: CSSProperties = { width: "100%", height: 30, boxSizing: "border-box", padding: "5px 7px", color: "#e2e8f0", background: "transparent", border: 0, outline: 0, fontSize: 12 };
const footerStyle: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "space-between", padding: "10px 2px", color: "#aab5cc", fontSize: 11 };
