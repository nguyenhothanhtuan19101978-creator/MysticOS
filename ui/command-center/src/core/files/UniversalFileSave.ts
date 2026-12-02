import JSZip from "jszip";

export interface SaveFileRequest {
    blob: Blob;
    fileName: string;
    mimeType: string;
    description?: string;
}

export interface SaveFileResult {
    method: "picker" | "download";
    fileName: string;
}

interface SavePickerHandle {
    createWritable(): Promise<{
        write(data: Blob): Promise<void>;
        close(): Promise<void>;
    }>;
}

interface SavePickerOptions {
    suggestedName: string;
    types: Array<{
        description: string;
        accept: Record<string, string[]>;
    }>;
}

type SavePicker = (options: SavePickerOptions) => Promise<SavePickerHandle>;

function getSavePicker(): SavePicker | undefined {
    return (
        window as Window & { showSaveFilePicker?: SavePicker }
    ).showSaveFilePicker;
}

function isAbortError(error: unknown): boolean {
    return error instanceof DOMException && error.name === "AbortError";
}

/**
 * Shared browser file-save boundary for every MysticOS feature.
 * The caller owns file serialization; this module owns destination selection,
 * browser download fallback, and consistent error/cancellation behavior.
 */
export async function saveFile(
    request: SaveFileRequest
): Promise<SaveFileResult> {
    if (!request.fileName.trim()) {
        throw new Error("A file name is required.");
    }

    const picker = getSavePicker();
    if (picker) {
        try {
            const handle = await picker({
                suggestedName: request.fileName,
                types: [{
                    description: request.description ?? "File",
                    accept: { [request.mimeType]: [`.${extensionOf(request.fileName)}`] }
                }]
            });
            const writable = await handle.createWritable();
            await writable.write(request.blob);
            await writable.close();

            return { method: "picker", fileName: request.fileName };
        } catch (error) {
            // Cancellation is a user decision, not a reason to trigger a
            // surprise download. Other picker failures use the safe fallback.
            if (isAbortError(error)) throw error;
        }
    }

    const url = URL.createObjectURL(request.blob);
    try {
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = request.fileName;
        anchor.style.display = "none";
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
    } finally {
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    return { method: "download", fileName: request.fileName };
}

/**
 * Save a group of generated files as one ZIP archive. Each source file keeps
 * its own name and bytes; ZIP packaging does not reinterpret its format.
 */
export async function saveFilesAsZip(
    files: SaveFileRequest[],
    zipFileName = "MysticOS-Export.zip"
): Promise<SaveFileResult> {
    if (files.length === 0) {
        throw new Error("Select at least one file to save.");
    }

    const archive = new JSZip();
    const usedNames = new Set<string>();

    for (const file of files) {
        const safeName = uniqueArchiveName(file.fileName, usedNames);
        archive.file(safeName, file.blob);
    }

    const blob = await archive.generateAsync({
        type: "blob",
        compression: "DEFLATE",
        compressionOptions: { level: 6 }
    });

    return saveFile({
        blob,
        fileName: zipFileName.toLowerCase().endsWith(".zip")
            ? zipFileName
            : `${zipFileName}.zip`,
        mimeType: "application/zip",
        description: "ZIP archive"
    });
}

function extensionOf(fileName: string): string {
    const index = fileName.lastIndexOf(".");
    return index >= 0 && index < fileName.length - 1
        ? fileName.slice(index + 1).toLowerCase()
        : "bin";
}

function uniqueArchiveName(fileName: string, usedNames: Set<string>): string {
    const normalized = fileName
        .replace(/\\/g, "/")
        .split("/")
        .filter(Boolean)
        .pop()
        ?.replace(/[<>:"|?*]/g, "_")
        .split("")
        .map(character => character.charCodeAt(0) <= 0x1f ? "_" : character)
        .join("") || "file";
    if (!usedNames.has(normalized.toLowerCase())) {
        usedNames.add(normalized.toLowerCase());
        return normalized;
    }

    const dot = normalized.lastIndexOf(".");
    const base = dot > 0 ? normalized.slice(0, dot) : normalized;
    const extension = dot > 0 ? normalized.slice(dot) : "";
    let index = 2;
    let candidate = `${base} (${index})${extension}`;
    while (usedNames.has(candidate.toLowerCase())) {
        index++;
        candidate = `${base} (${index})${extension}`;
    }
    usedNames.add(candidate.toLowerCase());
    return candidate;
}
