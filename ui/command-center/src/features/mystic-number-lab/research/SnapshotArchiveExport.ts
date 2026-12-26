import {
    verifySnapshotArchive,
    type SnapshotArchive
} from "./SnapshotRetentionPolicy";

export const SNAPSHOT_ARCHIVE_EXPORT_MIME_TYPE = "application/vnd.mysticos.mnl-run-archive+json";
export const SNAPSHOT_ARCHIVE_EXPORT_EXTENSION = ".mnl-archive.json";

export interface SnapshotArchiveSaveRequest {
    readonly blob: Blob;
    readonly fileName: string;
    readonly mimeType: string;
    readonly description: string;
}

export interface SnapshotArchiveSaveResult {
    readonly method: "picker" | "download";
    readonly fileName: string;
    readonly readBackVerified?: boolean;
}

export type SnapshotArchiveSave = (
    request: SnapshotArchiveSaveRequest
) => Promise<SnapshotArchiveSaveResult>;

export interface SnapshotArchiveExportResult extends SnapshotArchiveSaveResult {
    readonly archiveId: string;
    readonly runId: string;
    readonly contentHash: string;
    readonly byteLength: number;
}

/**
 * Serialize only a fully verified archive. JSON is the portable interchange
 * representation; its embedded archive hash remains independently verifiable.
 */
export async function serializeVerifiedSnapshotArchive(input: unknown): Promise<{
    readonly archive: SnapshotArchive;
    readonly blob: Blob;
    readonly fileName: string;
}> {
    const archive = await verifySnapshotArchive(input);
    const serialized = JSON.stringify(archive, null, 2) + "\n";
    const blob = new Blob([serialized], { type: SNAPSHOT_ARCHIVE_EXPORT_MIME_TYPE });
    return Object.freeze({
        archive,
        blob,
        fileName: `mnl-${archive.run.runId}-${archive.archiveId}${SNAPSHOT_ARCHIVE_EXPORT_EXTENSION}`
    });
}

/** Parse and cryptographically re-verify bytes obtained from an exported file. */
export async function verifySnapshotArchiveExport(input: Blob | ArrayBuffer | string): Promise<SnapshotArchive> {
    let serialized: string;
    if (typeof input === "string") serialized = input;
    else if (input instanceof Blob) serialized = await input.text();
    else serialized = new TextDecoder().decode(input);

    let parsed: unknown;
    try {
        parsed = JSON.parse(serialized) as unknown;
    } catch {
        throw new Error("Snapshot archive export is not valid JSON.");
    }
    return verifySnapshotArchive(parsed);
}

/**
 * Save a verified archive through an application-provided file-save boundary.
 * A successful save reports host acceptance, not independent read-back or
 * proof that the user retained the file; callers must not release source data.
 *
 * The application layer can pass MysticOS' UniversalFileSave.saveFile here
 * without coupling this research module to the application TypeScript project.
 */
export async function exportVerifiedSnapshotArchive(
    input: unknown,
    save: SnapshotArchiveSave
): Promise<SnapshotArchiveExportResult> {
    if (typeof save !== "function") {
        throw new Error("A file-save adapter is required to export a snapshot archive.");
    }
    const { archive, blob, fileName } = await serializeVerifiedSnapshotArchive(input);
    const saveResult = await save({
        blob,
        fileName,
        mimeType: SNAPSHOT_ARCHIVE_EXPORT_MIME_TYPE,
        description: "Mystic Number Lab verified run archive"
    });
    return Object.freeze({
        ...saveResult,
        archiveId: archive.archiveId,
        runId: archive.run.runId,
        contentHash: archive.contentHash,
        byteLength: blob.size
    });
}
