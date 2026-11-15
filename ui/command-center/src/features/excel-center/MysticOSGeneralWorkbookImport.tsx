import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import ExcelJS from "exceljs";
import { loadXlsxWorkbook } from "./workbookIO";
import type { WorkbookImportReceipt } from "./workbookArchiveStore";
import { secureWorkbookArchiveStore } from "./workbookArchiveSecureStore";

interface Props {
    onClose: () => void;
}

interface PreviewSheet {
    name: string;
    rows: number;
    columns: number;
    cells: number;
}

const XLSX_ACCEPT = ".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

function countCells(worksheet: ExcelJS.Worksheet): number {
    let count = 0;
    worksheet.eachRow({ includeEmpty: false }, row => {
        row.eachCell({ includeEmpty: false }, cell => {
            if (cell.value !== null && cell.value !== undefined) count += 1;
        });
    });
    return count;
}

function downloadArchive(receipt: WorkbookImportReceipt, bytes: ArrayBuffer): void {
    const copy = new ArrayBuffer(bytes.byteLength);
    new Uint8Array(copy).set(new Uint8Array(bytes));
    const blob = new Blob([copy], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = receipt.fileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function MysticOSGeneralWorkbookImport({ onClose }: Props) {
    const mountedRef = useRef(false);
    const [file, setFile] = useState<File | null>(null);
    const [bytes, setBytes] = useState<Uint8Array | null>(null);
    const [sheets, setSheets] = useState<PreviewSheet[]>([]);
    const [archives, setArchives] = useState<WorkbookImportReceipt[]>([]);
    const [busy, setBusy] = useState(false);
    const [status, setStatus] = useState("Choose any .xlsx workbook. No business-specific columns are required.");
    const [error, setError] = useState("");
    const [committed, setCommitted] = useState<WorkbookImportReceipt | null>(null);
    const [vaultReady, setVaultReady] = useState(false);
    const [vaultExists, setVaultExists] = useState(false);
    const [vaultUnlocked, setVaultUnlocked] = useState(false);
    const [passphrase, setPassphrase] = useState("");
    const [passphraseConfirmation, setPassphraseConfirmation] = useState("");

    useEffect(() => {
        mountedRef.current = true;
        void (async () => {
            try {
                const exists = await secureWorkbookArchiveStore.hasVault();
                if (mountedRef.current) {
                    setVaultExists(exists);
                    setVaultReady(true);
                }
            } catch (cause) {
                if (mountedRef.current) {
                    setError(cause instanceof Error ? cause.message : String(cause));
                    setVaultReady(true);
                }
            }
        })();
        return () => {
            mountedRef.current = false;
            secureWorkbookArchiveStore.lock();
        };
    }, []);

    async function unlockVault() {
        if (!passphrase) return;
        if (!vaultExists && passphrase !== passphraseConfirmation) {
            setError("Passphrases do not match. Confirm the new vault passphrase.");
            return;
        }
        setBusy(true);
        setError("");
        try {
            if (vaultExists) {
                await secureWorkbookArchiveStore.unlock(passphrase);
            } else {
                await secureWorkbookArchiveStore.initializeVault(passphrase);
                setVaultExists(true);
            }
            setVaultUnlocked(true);
            setPassphrase("");
            setPassphraseConfirmation("");
            try {
                const migration = await secureWorkbookArchiveStore.migrateLegacyArchives();
                setStatus(migration.migrated > 0
                    ? `Vault unlocked. Encrypted and verified ${migration.migrated} legacy workbook(s). Original legacy records were retained.`
                    : "Vault unlocked. No unmigrated legacy workbooks were found.");
            } catch (migrationCause) {
                setStatus("Vault unlocked. Legacy migration stopped safely; original records were retained.");
                setError(migrationCause instanceof Error ? migrationCause.message : String(migrationCause));
            }
            await refreshArchives();
        } catch (cause) {
            secureWorkbookArchiveStore.lock();
            setVaultUnlocked(false);
            setError(cause instanceof Error ? cause.message : String(cause));
        } finally {
            if (mountedRef.current) setBusy(false);
        }
    }

    function lockVault() {
        secureWorkbookArchiveStore.lock();
        setVaultUnlocked(false);
        setArchives([]);
        setFile(null);
        setBytes(null);
        setSheets([]);
        setCommitted(null);
        setStatus("Vault locked. Encrypted workbook data is inaccessible until the next unlock.");
    }

    async function refreshArchives() {
        try {
            const result = await secureWorkbookArchiveStore.listWorkbooks();
            if (mountedRef.current) setArchives(result);
        } catch (cause) {
            if (mountedRef.current) setError(cause instanceof Error ? cause.message : String(cause));
        }
    }

    async function inspectFile(nextFile: File | null) {
        setFile(nextFile);
        setBytes(null);
        setSheets([]);
        setCommitted(null);
        setError("");
        setStatus("");
        if (!nextFile) return;

        setBusy(true);
        try {
            const content = new Uint8Array(await nextFile.arrayBuffer());
            const workbook = await loadXlsxWorkbook(content);
            if (!mountedRef.current) return;
            if (workbook.worksheets.length === 0) throw new Error("The workbook contains no worksheets.");
            const preview = workbook.worksheets.map(worksheet => ({
                name: worksheet.name,
                rows: worksheet.rowCount,
                columns: worksheet.columnCount,
                cells: countCells(worksheet)
            }));
            setBytes(content);
            setSheets(preview);
            setStatus(`Preview ready: ${preview.length} worksheet(s), ${preview.reduce((sum, item) => sum + item.cells, 0)} populated cell(s).`);
        } catch (cause) {
            if (mountedRef.current) {
                setError(cause instanceof Error ? cause.message : String(cause));
                setStatus("Preview failed. Nothing has been stored.");
            }
        } finally {
            if (mountedRef.current) setBusy(false);
        }
    }

    async function commitImport() {
        if (!file || !bytes || sheets.length === 0) return;
        setBusy(true);
        setError("");
        setStatus("Committing original workbook and worksheet data in one IndexedDB transaction…");
        try {
            const receipt = await secureWorkbookArchiveStore.importWorkbook(file.name, bytes);
            if (!mountedRef.current) return;
            setCommitted(receipt);
            setStatus(`Import committed: ${receipt.sheetCount} worksheet(s), ${receipt.rowCount} row(s), ${receipt.cellCount} populated cell(s). Original workbook archived.`);
            setFile(null);
            setBytes(null);
            setSheets([]);
            await refreshArchives();
        } catch (cause) {
            if (mountedRef.current) {
                setError(cause instanceof Error ? cause.message : String(cause));
                setStatus("Import failed. The archive and worksheet records were not committed.");
            }
        } finally {
            if (mountedRef.current) setBusy(false);
        }
    }

    async function exportOriginal(workbookId: string) {
        setBusy(true);
        setError("");
        try {
            const archive = await secureWorkbookArchiveStore.getWorkbookArchive(workbookId);
            if (!archive) throw new Error("The original workbook archive was not found.");
            const receipt = archives.find(item => item.workbookId === workbookId);
            if (!receipt) throw new Error("Workbook archive metadata is unavailable.");
            downloadArchive(receipt, archive.bytes);
            setStatus(`Original workbook exported: ${archive.fileName}.`);
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : String(cause));
        } finally {
            if (mountedRef.current) setBusy(false);
        }
    }

    return (
        <section aria-label="General Workbook Import" style={rootStyle}>
            <div style={{ maxWidth: 1180, margin: "0 auto" }}>
                <header style={headerStyle}>
                    <div>
                        <div style={eyebrowStyle}>MYSTICOS / GENERAL DATA EXCHANGE</div>
                        <h1 style={{ margin: "7px 0", fontSize: 26 }}>Import general workbook</h1>
                        <p style={mutedStyle}>Import arbitrary .xlsx workbooks. Sheet names, column names and header positions are unrestricted. The original file and normalized worksheet data are stored together.</p>
                    </div>
                    {vaultUnlocked && <button type="button" disabled={busy} onClick={lockVault} style={buttonStyle}>Lock vault</button>}
                    <button type="button" disabled={busy} onClick={onClose} style={buttonStyle}>Back to Excel Center</button>
                </header>

                {!vaultReady ? <section style={panelStyle}><p style={mutedStyle}>Checking secure vault…</p></section> : !vaultUnlocked ? (
                    <section style={panelStyle}>
                        <h2 style={headingStyle}>{vaultExists ? "Unlock Excel Center vault" : "Create Excel Center vault"}</h2>
                        <p style={mutedStyle}>{vaultExists
                            ? "Enter the vault passphrase. It is used only in memory for this session and is never stored."
                            : "Create a unique passphrase of at least 12 characters. This vault protects workbook contents and worksheet data."}</p>
                        <form onSubmit={event => { event.preventDefault(); void unlockVault(); }} style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                            <input aria-label="Vault passphrase" type="password" autoComplete={vaultExists ? "current-password" : "new-password"} minLength={12} value={passphrase} disabled={busy} onChange={event => setPassphrase(event.target.value)} style={{ minWidth: 260, padding: 10, color: "#eef2ff", background: "#080d19", border: "1px solid rgba(148,163,184,.3)", borderRadius: 7 }} />
                            {!vaultExists && <input aria-label="Confirm vault passphrase" type="password" autoComplete="new-password" minLength={12} value={passphraseConfirmation} disabled={busy} onChange={event => setPassphraseConfirmation(event.target.value)} placeholder="Confirm passphrase" style={{ minWidth: 260, padding: 10, color: "#eef2ff", background: "#080d19", border: "1px solid rgba(148,163,184,.3)", borderRadius: 7 }} />}
                            <button type="submit" disabled={busy || passphrase.length < 12 || (!vaultExists && passphrase !== passphraseConfirmation)} style={primaryButtonStyle}>{busy ? "Working…" : vaultExists ? "Unlock vault" : "Create vault and migrate"}</button>
                        </form>
                        {error && <p role="alert" style={{ color: "#fca5a5" }}>{error}</p>}
                    </section>
                ) : (
                <>
                <section style={panelStyle}>
                    <h2 style={headingStyle}>1. Select workbook</h2>
                    <input aria-label="Select general workbook" type="file" accept={XLSX_ACCEPT} disabled={busy} onChange={event => { void inspectFile(event.target.files?.[0] ?? null); event.currentTarget.value = ""; }} style={{ display: "block", margin: "14px 0", color: "#dbe4f5" }} />
                    {file && <p style={mutedStyle}>Selected: <strong>{file.name}</strong> · {(file.size / 1024).toFixed(1)} KB</p>}
                    {sheets.length > 0 && (
                        <>
                            <h3 style={subheadingStyle}>2. Preview all worksheets</h3>
                            <div style={{ overflowX: "auto" }}>
                                <table style={tableStyle}>
                                    <thead><tr>{["Worksheet", "Rows", "Columns", "Populated cells"].map(label => <th key={label} style={cellStyle}>{label}</th>)}</tr></thead>
                                    <tbody>{sheets.map(item => <tr key={item.name}><td style={cellStyle}>{item.name}</td><td style={cellStyle}>{item.rows}</td><td style={cellStyle}>{item.columns}</td><td style={cellStyle}>{item.cells}</td></tr>)}</tbody>
                                </table>
                            </div>
                            <p style={mutedStyle}>Preview inspects the entire workbook. It does not require a header row, a fixed schema, or Operational Assignment columns.</p>
                            <button type="button" disabled={busy || !bytes} onClick={() => void commitImport()} style={primaryButtonStyle}>{busy ? "Working…" : "Commit general workbook import"}</button>
                        </>
                    )}
                </section>

                {(status || error) && <section aria-live="polite" style={{ ...panelStyle, marginTop: 14, borderColor: error ? "rgba(248,113,113,.5)" : "rgba(74,222,128,.35)" }}>
                    {status && <p style={{ margin: 0 }}>{status}</p>}
                    {error && <p role="alert" style={{ color: "#fca5a5", margin: "8px 0 0" }}>{error}</p>}
                </section>}

                {committed && <section style={{ ...panelStyle, marginTop: 14 }}>
                    <h2 style={headingStyle}>Import receipt</h2>
                    <p style={mutedStyle}>Workbook ID: {committed.workbookId}</p>
                    <p style={mutedStyle}>Archive and worksheet data committed atomically.</p>
                </section>}

                <section style={{ ...panelStyle, marginTop: 14 }}>
                    <h2 style={headingStyle}>Stored workbooks</h2>
                    {archives.length === 0 ? <p style={mutedStyle}>No general workbooks have been archived in this browser profile.</p> : (
                        <div style={{ overflowX: "auto" }}>
                            <table style={tableStyle}>
                                <thead><tr>{["Workbook", "Imported", "Sheets", "Rows", "Cells", "Original"].map(label => <th key={label} style={cellStyle}>{label}</th>)}</tr></thead>
                                <tbody>{archives.map(item => <tr key={item.workbookId}>
                                    <td style={cellStyle}>{item.fileName}</td>
                                    <td style={cellStyle}>{new Date(item.importedAt).toLocaleString()}</td>
                                    <td style={cellStyle}>{item.sheetCount}</td>
                                    <td style={cellStyle}>{item.rowCount}</td>
                                    <td style={cellStyle}>{item.cellCount}</td>
                                    <td style={cellStyle}><button type="button" disabled={busy} onClick={() => void exportOriginal(item.workbookId)} style={buttonStyle}>Download original</button></td>
                                </tr>)}</tbody>
                            </table>
                        </div>
                    )}
                </section>
                </>
                )}
            </div>
        </section>
    );
}

const rootStyle: CSSProperties = { position: "absolute", inset: 0, zIndex: 650, pointerEvents: "auto", overflow: "auto", padding: "clamp(18px, 3vw, 36px)", boxSizing: "border-box", color: "#eef2ff", background: "#080d19" };
const headerStyle: CSSProperties = { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, marginBottom: 18 };
const eyebrowStyle: CSSProperties = { color: "#91a4c8", fontSize: 10, letterSpacing: ".18em" };
const mutedStyle: CSSProperties = { color: "#aab5cc", fontSize: 12, lineHeight: 1.5 };
const panelStyle: CSSProperties = { border: "1px solid rgba(148,163,184,.2)", borderRadius: 12, padding: 18, background: "#121c30" };
const headingStyle: CSSProperties = { margin: "0 0 10px", fontSize: 17 };
const subheadingStyle: CSSProperties = { margin: "18px 0 8px", fontSize: 14 };
const buttonStyle: CSSProperties = { padding: "8px 12px", color: "#e2e8f0", background: "rgba(255,255,255,.06)", border: "1px solid rgba(148,163,184,.3)", borderRadius: 7, cursor: "pointer", fontSize: 12 };
const primaryButtonStyle: CSSProperties = { ...buttonStyle, color: "#07111f", background: "#b8d5ff", borderColor: "#b8d5ff", fontWeight: 700 };
const tableStyle: CSSProperties = { width: "100%", borderCollapse: "collapse", marginTop: 8, fontSize: 12, textAlign: "left" };
const cellStyle: CSSProperties = { padding: "9px 10px", borderBottom: "1px solid rgba(148,163,184,.16)", whiteSpace: "nowrap" };
