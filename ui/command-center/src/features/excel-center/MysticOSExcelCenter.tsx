import {
    useEffect,
    useMemo,
    useRef,
    useState,
    useSyncExternalStore
} from "react";
import type { CSSProperties } from "react";
import { MysticOSWorkbookEditor } from "./MysticOSWorkbookEditor";
import { MysticOSGeneralWorkbookImport } from "./MysticOSGeneralWorkbookImport";

import type { ExcelImportRequest } from "../../core/integration/excel/contracts/ExcelImportContract";
import type { OperationalAssignmentExcelRow } from "../../core/integration/excel/operation/contracts/OperationalAssignmentExcelContract";
import { operationalAssignmentRuntime } from "../../core/integration/excel/operation/OperationalAssignmentApplicationRuntime";

interface Props {
    onClose: () => void;
}

export function MysticOSExcelCenter({ onClose }: Props) {
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<OperationalAssignmentExcelRow[]>([]);
    const [errors, setErrors] = useState<string[]>([]);
    const [status, setStatus] = useState<string>("");
    const [busy, setBusy] = useState(false);
    const [validated, setValidated] = useState(false);
    const [workbookEditorOpen, setWorkbookEditorOpen] = useState(false);
    const [generalImportOpen, setGeneralImportOpen] = useState(false);

    const mountedRef = useRef(false);
    const exportResourcesRef = useRef(
    new Map<string, number>()
    );

    useEffect(() => {
        mountedRef.current = true;

        return () => {
            mountedRef.current = false;

            for (const [url, timer] of exportResourcesRef.current) {
                window.clearTimeout(timer);
                URL.revokeObjectURL(url);
            }

            exportResourcesRef.current.clear();
        };
    }, []);

    useSyncExternalStore(
        operationalAssignmentRuntime.subscribe,
        operationalAssignmentRuntime.getRevision,
        operationalAssignmentRuntime.getRevision
    );

    const assignments = operationalAssignmentRuntime.getAssignments();
    const evidence = operationalAssignmentRuntime.getAllEvidence();

    const recentEvidence = useMemo(
        () => [...evidence].sort(
            (a, b) => b.timestamp.localeCompare(a.timestamp)
        ).slice(0, 12),
        [evidence]
    );

    async function handlePreview() {
        if (!file) {
            setErrors(["Choose an .xlsx workbook first."]);
            return;
        }

        setBusy(true);
        setErrors([]);
        setStatus("");
        setValidated(false);

        try {
            const workbook = await file.arrayBuffer();

            if (!mountedRef.current) return;

            const request: ExcelImportRequest = {
                source: file.name,
                workbook: new Uint8Array(workbook)
            };

            const result = await operationalAssignmentRuntime.previewWorkbook(request);

            if (!mountedRef.current) return;

            if (!result.success) {
                setPreview([]);
                setErrors(result.errors);
                return;
            }

            setPreview(result.rows);
            setValidated(true);
            setStatus(`Validation passed: ${result.rows.length} row(s) ready for import.`);
        } catch (error) {
            if (!mountedRef.current) return;

            setPreview([]);
            setErrors([error instanceof Error ? error.message : String(error)]);
        } finally {
            if (mountedRef.current) {
                setBusy(false);
            }
        }
    }

    async function handleImport() {
        if (!file || !validated) return;

        setBusy(true);
        setErrors([]);
        setStatus("");

        try {
            const workbook = await file.arrayBuffer();

            if (!mountedRef.current) return;

            const request: ExcelImportRequest = {
                source: file.name,
                workbook: new Uint8Array(workbook)
            };

            // Once Runtime accepts the import, let the domain transaction finish.
            // Unmount only prevents subsequent UI updates.
            const result = await operationalAssignmentRuntime.importWorkbook(request);

            if (!mountedRef.current) return;

            if (!result.success) {
                setErrors(result.errors);
                setStatus("Import was not committed.");
                return;
            }

            setStatus(`Import committed: ${result.count} assignment(s). Evidence and Reality synchronization completed.`);
            setPreview([]);
            setValidated(false);
            setFile(null);
        } catch (error) {
            if (!mountedRef.current) return;

            setErrors([error instanceof Error ? error.message : String(error)]);
            setStatus("Import failed; the runtime did not report a successful commit.");
        } finally {
            if (mountedRef.current) {
                setBusy(false);
            }
        }
    }

    async function handleExport() {
        setBusy(true);
        setErrors([]);
        setStatus("");

        try {
            const result = await operationalAssignmentRuntime.exportWorkbook();

            if (!mountedRef.current) return;

            if (!result.success || !result.output) {
                setErrors(result.errors.length ? result.errors : ["XLSX export returned no file bytes."]);
                return;
            }

            const bytes = new ArrayBuffer(result.output.byteLength);
            new Uint8Array(bytes).set(result.output);

            const blob = new Blob([bytes], {
                type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            });

            const url = URL.createObjectURL(blob);
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = result.file;
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();

            const timer = window.setTimeout(() => {
                URL.revokeObjectURL(url);
                exportResourcesRef.current.delete(url);
            }, 1000);

            exportResourcesRef.current.set(url, timer);

            setStatus(`Export prepared: ${result.file} (${assignments.length} assignment(s)).`);
        } catch (error) {
            if (!mountedRef.current) return;

            setErrors([error instanceof Error ? error.message : String(error)]);
        } finally {
            if (mountedRef.current) {
                setBusy(false);
            }
        }
    }

    if (generalImportOpen) {
        return <MysticOSGeneralWorkbookImport onClose={() => setGeneralImportOpen(false)} />;
    }

    if (workbookEditorOpen) {
        return <MysticOSWorkbookEditor onClose={() => setWorkbookEditorOpen(false)} />;
    }

    return (
        <section
            aria-label="MysticOS Excel Center"
            data-mysticos-excel-center="true"
            style={{
                position: "absolute",
                inset: 0,
                zIndex: 500,
                pointerEvents: "auto",
                overflowY: "auto",
                padding: "clamp(18px, 3vw, 36px)",
                boxSizing: "border-box",
                color: "#eef2ff",
                background: "rgba(7, 10, 22, 0.97)",
                backdropFilter: "blur(18px)"
            }}
        >
            <div style={{ maxWidth: 1180, margin: "0 auto" }}>
                <header style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "flex-start" }}>
                    <div>
                        <div style={{ color: "#91a4c8", fontSize: 11, letterSpacing: "0.18em" }}>MYSTICOS / DATA EXCHANGE</div>
                        <h1 style={{ margin: "8px 0", fontSize: 28 }}>Excel Center</h1>
                        <p style={{ margin: 0, color: "#aab5cc" }}>Edit general .xlsx workbooks or exchange validated Operational Assignments.</p>
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                        <button type="button" onClick={() => setGeneralImportOpen(true)} style={primaryButtonStyle}>Import General Workbook</button>
                        <button type="button" onClick={() => setWorkbookEditorOpen(true)} style={buttonStyle}>Open Workbook Editor</button>
                        <button type="button" onClick={onClose} style={buttonStyle}>Close</button>
                    </div>
                </header>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 12, margin: "24px 0" }}>
                    <Metric label="Canonical assignments" value={assignments.length} />
                    <Metric label="Evidence records" value={evidence.length} />
                    <Metric label="Supported format" value="XLSX" />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))", gap: 16 }}>
                    <section style={panelStyle}>
                        <h2 style={headingStyle}>Import workbook</h2>
                        <p style={mutedStyle}>Select an XLSX file. Validation and preview do not mutate the canonical store.</p>
                        <input
                            aria-label="Select an XLSX file"
                            type="file"
                            disabled={busy}
                            accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                            onChange={(event) => {
                                setFile(event.target.files?.[0] ?? null);
                                setPreview([]);
                                setErrors([]);
                                setStatus("");
                                setValidated(false);
                            }}
                            style={{ display: "block", width: "100%", margin: "16px 0", color: "#dbe4f5" }}
                        />
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                            <button type="button" disabled={!file || busy} onClick={handlePreview} style={buttonStyle}>
                                {busy ? "Working…" : "Validate & preview"}
                            </button>
                            <button type="button" disabled={!validated || busy} onClick={handleImport} style={primaryButtonStyle}>
                                Commit import
                            </button>
                        </div>
                        {preview.length > 0 && (
                            <div style={{ overflowX: "auto", marginTop: 18 }}>
                                <div style={mutedStyle}>Preview · {preview.length} row(s)</div>
                                <table style={tableStyle}>
                                    <thead><tr>{["ID", "Journey", "Objective", "Owner", "Domain", "Status"].map(label => <th key={label} style={cellStyle}>{label}</th>)}</tr></thead>
                                    <tbody>{preview.slice(0, 8).map((row, index) => (
                                        <tr key={row.id || index}>
                                            {[row.id, row.journey, row.objective, row.owner, row.domain, row.status].map((value, cell) => <td key={cell} style={cellStyle}>{value}</td>)}
                                        </tr>
                                    ))}</tbody>
                                </table>
                                {preview.length > 8 && <p style={mutedStyle}>Showing first 8 rows.</p>}
                            </div>
                        )}
                    </section>

                    <section style={panelStyle}>
                        <h2 style={headingStyle}>Export canonical snapshot</h2>
                        <p style={mutedStyle}>Generate an XLSX workbook from the same application-scoped assignment runtime used by imports.</p>
                        <p style={{ fontSize: 30, margin: "22px 0 14px" }}>{assignments.length} <span style={{ fontSize: 14, color: "#aab5cc" }}>assignments ready</span></p>
                        <button type="button" disabled={busy} onClick={handleExport} style={primaryButtonStyle}>Export OperationalAssignment.xlsx</button>
                    </section>
                </div>

                {(status || errors.length > 0) && (
                    <section aria-live="polite" style={{ ...panelStyle, marginTop: 16, borderColor: errors.length ? "rgba(248, 113, 113, .45)" : "rgba(74, 222, 128, .35)" }}>
                        {status && <p style={{ margin: 0 }}>{status}</p>}
                        {errors.map((error, index) => <p key={index} style={{ color: "#fca5a5", margin: "8px 0 0" }}>{error}</p>)}
                    </section>
                )}

                <section style={{ ...panelStyle, marginTop: 16 }}>
                    <h2 style={headingStyle}>Exchange history</h2>
                    <p style={mutedStyle}>Evidence-backed records from the Operational Assignment runtime. This view does not fabricate export history.</p>
                    {recentEvidence.length === 0 ? (
                        <p style={mutedStyle}>No exchange evidence recorded yet.</p>
                    ) : (
                        <div style={{ overflowX: "auto" }}>
                            <table style={tableStyle}>
                                <thead><tr>{["Time", "Assignment", "Action", "Source", "Details"].map(label => <th key={label} style={cellStyle}>{label}</th>)}</tr></thead>
                                <tbody>{recentEvidence.map(item => (
                                    <tr key={item.id}>
                                        <td style={cellStyle}>{new Date(item.timestamp).toLocaleString()}</td>
                                        <td style={cellStyle}>{item.assignmentId}</td>
                                        <td style={cellStyle}>{item.action}</td>
                                        <td style={cellStyle}>{item.source}</td>
                                        <td style={cellStyle}>{item.details}</td>
                                    </tr>
                                ))}</tbody>
                            </table>
                        </div>
                    )}
                </section>

                <p style={{ ...mutedStyle, marginTop: 18 }}>Workbook Editor and Operational Assignment Exchange are separate workflows. The editor keeps changes in memory until exported; imports into the canonical Runtime still require validation and explicit commit.</p>
            </div>
        </section>
    );
}

function Metric({ label, value }: { label: string; value: string | number }) {
    return (
        <div style={panelStyle}>
            <div style={mutedStyle}>{label}</div>
            <div style={{ fontSize: 24, fontWeight: 650, marginTop: 8 }}>{value}</div>
        </div>
    );
}

const panelStyle: CSSProperties = {
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(148, 163, 184, .2)",
    borderRadius: 14,
    padding: 18,
    background: "rgba(20, 29, 51, .76)"
};

const headingStyle: CSSProperties = {
    margin: "0 0 8px",
    fontSize: 17,
    fontWeight: 650
};

const mutedStyle: CSSProperties = {
    color: "#aab5cc",
    fontSize: 13,
    lineHeight: 1.55
};

const buttonStyle: CSSProperties = {
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(148, 163, 184, .35)",
    borderRadius: 8,
    padding: "9px 13px",
    color: "#e2e8f0",
    background: "rgba(255,255,255,.06)",
    cursor: "pointer"
};

const primaryButtonStyle: CSSProperties = {
    ...buttonStyle,
    color: "#07111f",
    background: "#b8d5ff",
    borderColor: "#b8d5ff",
    fontWeight: 650
};

const tableStyle: CSSProperties = {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: 10,
    fontSize: 12,
    textAlign: "left"
};

const cellStyle: CSSProperties = {
    padding: "9px 10px",
    borderBottom: "1px solid rgba(148, 163, 184, .16)",
    verticalAlign: "top",
    whiteSpace: "nowrap"
};
