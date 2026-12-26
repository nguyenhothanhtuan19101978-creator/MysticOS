import { describe, expect, it, vi, afterEach } from "vitest";
import {
    createSnapshotArchive,
    type SnapshotArchive
} from "./SnapshotRetentionPolicy";
import { hashExperimentSnapshotPayload } from "./ImmutableSnapshotStore";
import {
    exportVerifiedSnapshotArchive,
    serializeVerifiedSnapshotArchive,
    verifySnapshotArchiveExport
} from "./SnapshotArchiveExport";
import type { ExperimentRunRecord } from "./ExperimentRunContracts";

const runId = "run-export-001";
const run: ExperimentRunRecord = {
    schemaVersion: 1,
    runId,
    experimentId: "experiment-export",
    status: "completed",
    createdAt: "2026-11-29T03:00:00.000Z",
    startedAt: "2026-11-29T03:00:01.000Z",
    completedAt: "2026-11-29T03:00:10.000Z",
    dataset: {
        datasetVersion: "dataset-v1", lotteryTypeId: "lotto", regionId: "north",
        definitionVersion: "1", drawCount: 1, contentHash: "sha256:" + "a".repeat(64)
    },
    codeVersion: { gitSha: "a".repeat(40), applicationVersion: "1.0.0" },
    runtime: {
        runtimeName: "node", runtimeVersion: "24.18.0",
        dependencyLockHash: "sha256:" + "c".repeat(64)
    },
    configuration: {
        window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 1 },
        methods: [{ methodId: "csi", methodVersion: "1.0.0" }],
        nullModels: [],
        hypothesis: { hypothesisId: "hypothesis-1", hypothesisVersion: "1" }
    },
    artifacts: [{
        artifactId: "snapshot-export",
        stage: "p3_measurement",
        methodId: "csi",
        methodVersion: "1.0.0",
        contentHash: "sha256:644852ec32ca15bd03a7cb45085c23a5a7381e4dc863a5dbdd7dab989dc81868",
        mediaType: "application/json"
    }]
};

async function makeArchive(): Promise<SnapshotArchive> {
    const payload = { measurement: { score: 0.42 } };
    const snapshot = {
        snapshotId: "snapshot-export",
        runId,
        createdAt: "2026-11-29T03:00:11.000Z",
        contentHash: await hashExperimentSnapshotPayload(payload),
        payload
    };
    const matchingRun = {
        ...run,
        artifacts: [{ ...run.artifacts[0]!, contentHash: snapshot.contentHash }]
    };
    return createSnapshotArchive({
        archiveId: "archive-export-001",
        exportedAt: "2026-11-30T10:00:00.000Z",
        run: matchingRun,
        snapshots: [snapshot]
    });
}

afterEach(() => vi.restoreAllMocks());

describe("P5 verified snapshot archive export", () => {
    it("serializes only a verified archive and verifies the exported bytes", async () => {
        const archive = await makeArchive();
        const serialized = await serializeVerifiedSnapshotArchive(archive);
        expect(serialized.fileName).toContain(archive.archiveId);
        expect(serialized.blob.type).toContain("application/vnd.mysticos");
        const restored = await verifySnapshotArchiveExport(serialized.blob);
        expect(restored.contentHash).toBe(archive.contentHash);
        expect(restored.run).toEqual(archive.run);
        expect(restored.snapshots).toEqual(archive.snapshots);
    });

    it("rejects malformed JSON and tampered archive bytes", async () => {
        await expect(verifySnapshotArchiveExport("{not-json"))
            .rejects.toThrow(/valid JSON/i);
        const archive = await makeArchive();
        const tampered = JSON.stringify({ ...archive, archiveId: "tampered" });
        await expect(verifySnapshotArchiveExport(tampered))
            .rejects.toThrow(/hash verification/i);
    });

    it("does not call the save boundary for an invalid archive", async () => {
        const archive = await makeArchive();
        const save = vi.fn().mockResolvedValue({ method: "download" as const, fileName: "unused.json" });
        await expect(exportVerifiedSnapshotArchive({
            ...archive,
            contentHash: "sha256:" + "f".repeat(64)
        }, save)).rejects.toThrow(/hash verification/i);
        expect(save).not.toHaveBeenCalled();
    });

    it("reports save acceptance without claiming independent read-back", async () => {
        const archive = await makeArchive();
        const save = vi.fn().mockResolvedValue({
            method: "download" as const,
            fileName: "test.mnl-archive.json",
            readBackVerified: false
        });
        const result = await exportVerifiedSnapshotArchive(archive, save);
        expect(save).toHaveBeenCalledOnce();
        expect(save).toHaveBeenCalledWith(expect.objectContaining({
            mimeType: expect.stringContaining("application/vnd.mysticos"),
            description: "Mystic Number Lab verified run archive"
        }));
        expect(result).toMatchObject({
            archiveId: archive.archiveId,
            runId,
            contentHash: archive.contentHash,
            method: "download",
            readBackVerified: false
        });
        expect(result.byteLength).toBeGreaterThan(0);
    });
});
