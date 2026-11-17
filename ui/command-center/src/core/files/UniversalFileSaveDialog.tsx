import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";

import {
    saveFile,
    saveFilesAsZip
} from "./UniversalFileSave";
import type { SaveFileRequest } from "./UniversalFileSave";

interface Props {
    files: SaveFileRequest[];
    zipFileName?: string;
    onClose?: () => void;
}

export function UniversalFileSaveDialog({
    files,
    zipFileName = "MysticOS-Export.zip",
    onClose
}: Props) {
    const [selected, setSelected] = useState<number[]>(
        () => files.map((_, index) => index)
    );
    const [busy, setBusy] = useState(false);
    const [status, setStatus] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        setSelected(files.map((_, index) => index));
    }, [files]);

    const selectedFiles = useMemo(
        () => selected
            .filter(index => Number.isInteger(index) && index >= 0 && index < files.length)
            .map(index => files[index]),
        [files, selected]
    );

    async function handleSave() {
        if (busy || selectedFiles.length === 0) return;

        setBusy(true);
        setError("");
        setStatus("");

        try {
            if (selectedFiles.length === 1) {
                const file = selectedFiles[0];
                await saveFile(file);
                setStatus(`Saved ${file.fileName}.`);
            } else {
                await saveFilesAsZip(selectedFiles, zipFileName);
                setStatus(`Prepared ZIP archive with ${selectedFiles.length} files.`);
            }
        } catch (cause) {
            if (cause instanceof DOMException && cause.name === "AbortError") {
                setStatus("Save cancelled. Your files are still available.");
            } else {
                setError(cause instanceof Error ? cause.message : String(cause));
            }
        } finally {
            setBusy(false);
        }
    }

    function toggle(index: number, checked: boolean) {
        setSelected(current => checked
            ? [...new Set([...current, index])].sort((a, b) => a - b)
            : current.filter(item => item !== index)
        );
    }

    const buttonStyle: CSSProperties = {
        border: "1px solid rgba(148, 163, 184, .35)",
        borderRadius: 8,
        padding: "9px 14px",
        color: "#e2e8f0",
        background: "#1e293b",
        cursor: busy ? "wait" : "pointer",
        font: "inherit"
    };

    return (
        <section
            role="dialog"
            aria-modal="true"
            aria-label="Universal file save"
            style={{
                width: "min(560px, calc(100vw - 32px))",
                maxHeight: "min(80vh, 720px)",
                overflowY: "auto",
                padding: 20,
                border: "1px solid rgba(148, 163, 184, .3)",
                borderRadius: 14,
                color: "#e2e8f0",
                background: "#0f172a",
                boxShadow: "0 24px 80px rgba(0, 0, 0, .4)"
            }}
        >
            <header style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
                <div>
                    <h2 style={{ margin: 0, fontSize: 18 }}>Save files</h2>
                    <p style={{ margin: "5px 0 0", color: "#94a3b8", fontSize: 13 }}>
                        Choose one file or package several files into a ZIP archive.
                    </p>
                </div>
                {onClose && (
                    <button type="button" onClick={onClose} disabled={busy} style={buttonStyle}>
                        Close
                    </button>
                )}
            </header>

            <div style={{ display: "grid", gap: 8, margin: "18px 0" }}>
                {files.length === 0 ? (
                    <p style={{ color: "#94a3b8" }}>No files are available to save.</p>
                ) : files.map((file, index) => (
                    <label
                        key={`${index}:${file.fileName}`}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                            padding: 10,
                            border: "1px solid rgba(148, 163, 184, .2)",
                            borderRadius: 8
                        }}
                    >
                        <input
                            type="checkbox"
                            checked={selected.includes(index)}
                            disabled={busy}
                            onChange={event => toggle(index, event.target.checked)}
                        />
                        <span style={{ minWidth: 0, flex: 1 }}>
                            <span style={{ display: "block", overflowWrap: "anywhere" }}>{file.fileName}</span>
                            <span style={{ color: "#94a3b8", fontSize: 12 }}>{file.mimeType}</span>
                        </span>
                    </label>
                ))}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                <span style={{ color: "#94a3b8", fontSize: 13 }}>
                    {selectedFiles.length} of {files.length} selected
                </span>
                <button
                    type="button"
                    disabled={busy || selectedFiles.length === 0}
                    onClick={() => void handleSave()}
                    style={{ ...buttonStyle, background: "#1d4ed8", opacity: busy || selectedFiles.length === 0 ? .55 : 1 }}
                >
                    {busy ? "Preparing…" : selectedFiles.length > 1 ? "Save selected as ZIP" : "Save file"}
                </button>
            </div>

            {(status || error) && (
                <p role="status" aria-live="polite" style={{ marginBottom: 0, color: error ? "#fca5a5" : "#86efac" }}>
                    {error || status}
                </p>
            )}
        </section>
    );
}
