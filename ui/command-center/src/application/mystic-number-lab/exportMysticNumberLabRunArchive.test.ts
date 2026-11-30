import { describe, expect, it, vi } from "vitest";
import type { ExperimentRunRecord } from "../../features/mystic-number-lab/research/ExperimentRunContracts";
import { hashExperimentSnapshotPayload, type ExperimentSnapshot } from "../../features/mystic-number-lab/research/ImmutableSnapshotStore";
import type { SnapshotArchiveSave, SnapshotArchiveSaveResult } from "../../features/mystic-number-lab/research/SnapshotArchiveExport";
import {
    exportMysticNumberLabRunArchive,
    type MysticNumberLabArchiveRuntimePort
} from "./exportMysticNumberLabRunArchive";

const runId = "application-export-run";
const completedRun: ExperimentRunRecord = {
    schemaVersion: 1,
    runId,
    experimentId: "application-export-experiment",
    status: "completed",
    createdAt: "2026-11-29T03:00:00.000Z",
    startedAt: "2026-11-29T03:00:01.000Z",
    completedAt: "2026-11-29T03:00:10.000Z",
    dataset: {
        datasetVersion: "dataset-v1",
        lotteryTypeId: "lotto",
        regionId: "north",
        definitionVersion: "1",
        drawCount: 1,
        contentHash: "sha256:" + "a".repeat(64)
    },
    codeVersion: { gitSha: "a".repeat(40), applicationVersion: "1.0.0" },
    runtime: {
        runtimeName: "browser",
        runtimeVersion: "1.0.0",
        dependencyLockHash: "sha256:" + "c".repeat(64)
    },
    configuration: {
        window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 1 },
        methods: [{ methodId: "csi", methodVersion: "1.0.0" }],
        nullModels: [],
        hypothesis: { hypothesisId: "hypothesis-1", hypothesisVersion: "1" }
    },
    artifacts: []
};

async function createRuntimeFixture(): Promise<{
    runtime: MysticNumberLabArchiveRuntimePort;
    snapshot: ExperimentSnapshot;
}> {
    const payload = { measurement: { score: 0.42 } };
    const snapshot: ExperimentSnapshot = {
        snapshotId: "application-export-snapshot",
        runId,
        createdAt: "2026-11-29T03:00:11.000Z",
        contentHash: await hashExperimentSnapshotPayload(payload),
        payload
    };
    const run: ExperimentRunRecord = {
        ...completedRun,
        artifacts: [{
            artifactId: snapshot.snapshotId,
            stage: "p3_measurement",
            methodId: "csi",
            methodVersion: "1.0.0",
            contentHash: snapshot.contentHash,
            mediaType: "application/json"
        }]
    };
    return {
        runtime: {
            getRun: vi.fn(async requestedRunId => requestedRunId === runId ? run : undefined),
            listSnapshots: vi.fn(async requestedRunId => requestedRunId === runId ? [snapshot] : [])
        },
        snapshot
    };
}

describe("Mystic Number Lab application archive export", () => {
    it("loads a terminal run and its snapshots, verifies the archive, and saves it", async () => {
        const { runtime } = await createRuntimeFixture();
        const save: SnapshotArchiveSave = vi.fn(async (): Promise<SnapshotArchiveSaveResult> => ({
            method: "download",
            fileName: "application-export.mnl-archive.json"
        }));

        const result = await exportMysticNumberLabRunArchive({
            runtime,
            runId,
            archiveId: "application-archive-001",
            exportedAt: "2026-11-30T10:00:00.000Z",
            save
        });

        expect(runtime.getRun).toHaveBeenCalledWith(runId);
        expect(runtime.listSnapshots).toHaveBeenCalledWith(runId);
        expect(save).toHaveBeenCalledOnce();
        expect(result).toMatchObject({
            archiveId: "application-archive-001",
            runId,
            method: "download",
            fileName: "application-export.mnl-archive.json"
        });
        expect(result.contentHash).toMatch(/^sha256:[a-f0-9]{64}$/);
        expect(result.byteLength).toBeGreaterThan(0);
    });

    it("does not read snapshots or save when the run is not terminal", async () => {
        const { runtime } = await createRuntimeFixture();
        vi.mocked(runtime.getRun).mockResolvedValue({
            ...completedRun,
            status: "running",
            startedAt: "2026-11-29T03:00:01.000Z",
            completedAt: undefined,
            artifacts: []
        });
        const save: SnapshotArchiveSave = vi.fn(async (): Promise<SnapshotArchiveSaveResult> => ({
            method: "download",
            fileName: "unused.json"
        }));

        await expect(exportMysticNumberLabRunArchive({ runtime, runId, save }))
            .rejects.toThrow(/Only terminal/i);
        expect(runtime.listSnapshots).not.toHaveBeenCalled();
        expect(save).not.toHaveBeenCalled();
    });

    it("does not read snapshots or save when the run does not exist", async () => {
        const { runtime } = await createRuntimeFixture();
        const save: SnapshotArchiveSave = vi.fn(async (): Promise<SnapshotArchiveSaveResult> => ({
            method: "download",
            fileName: "unused.json"
        }));

        await expect(exportMysticNumberLabRunArchive({
            runtime,
            runId: "missing-run",
            save
        })).rejects.toThrow(/was not found/i);
        expect(runtime.listSnapshots).not.toHaveBeenCalled();
        expect(save).not.toHaveBeenCalled();
    });
});
