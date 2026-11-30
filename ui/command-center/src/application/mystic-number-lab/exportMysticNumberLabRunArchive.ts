import { saveFile } from "../../core/files/UniversalFileSave";
import type { ExperimentRunRecord } from "../../features/mystic-number-lab/research/ExperimentRunContracts";
import type { ExperimentSnapshot } from "../../features/mystic-number-lab/research/ImmutableSnapshotStore";
import {
    createSnapshotArchive,
    type SnapshotArchive
} from "../../features/mystic-number-lab/research/SnapshotRetentionPolicy";
import {
    exportVerifiedSnapshotArchive,
    type SnapshotArchiveExportResult,
    type SnapshotArchiveSave
} from "../../features/mystic-number-lab/research/SnapshotArchiveExport";

export interface MysticNumberLabArchiveRuntimePort {
    getRun(runId: string): Promise<ExperimentRunRecord | undefined>;
    listSnapshots(runId: string): Promise<readonly ExperimentSnapshot[]>;
}

export interface ExportMysticNumberLabRunArchiveInput {
    readonly runtime: MysticNumberLabArchiveRuntimePort;
    readonly runId: string;
    readonly save?: SnapshotArchiveSave;
    readonly archiveId?: string;
    readonly exportedAt?: string;
}

/**
 * Host-application entry point for exporting one terminal research run.
 * Reads the immutable run and snapshots from the feature runtime, builds and
 * verifies the archive, then delegates destination handling to UniversalFileSave.
 *
 * Save acceptance is not independent read-back. Source records remain retained.
 */
export async function exportMysticNumberLabRunArchive(
    input: ExportMysticNumberLabRunArchiveInput
): Promise<SnapshotArchiveExportResult> {
    if (!input.runId.trim()) {
        throw new Error("A Mystic Number Lab runId is required for archive export.");
    }

    const run = await input.runtime.getRun(input.runId);
    if (!run) {
        throw new Error(`Mystic Number Lab run ${input.runId} was not found.`);
    }
    if (run.status !== "completed" && run.status !== "partial" && run.status !== "failed") {
        throw new Error("Only terminal Mystic Number Lab runs can be exported as verified archives.");
    }

    const snapshots = await input.runtime.listSnapshots(input.runId);
    const archive: SnapshotArchive = await createSnapshotArchive({
        archiveId: input.archiveId ?? globalThis.crypto.randomUUID(),
        exportedAt: input.exportedAt ?? new Date().toISOString(),
        run,
        snapshots
    });

    return exportVerifiedSnapshotArchive(archive, input.save ?? saveFile);
}
