import { describe, expect, it } from "vitest";
import {
    authorizeSnapshotArchiveRelease,
    createSnapshotArchive,
    DEFAULT_SNAPSHOT_RETENTION_POLICY,
    validateSnapshotRetentionPolicy,
    verifySnapshotArchive,
    type SnapshotArchiveReleaseApproval
} from "./SnapshotRetentionPolicy";
import type { ExperimentRunRecord } from "./ExperimentRunContracts";
import { hashExperimentSnapshotPayload, type ExperimentSnapshot } from "./ImmutableSnapshotStore";

const runId = "run-retention-001";
const run: ExperimentRunRecord = {
    schemaVersion: 1,
    runId,
    experimentId: "experiment-retention",
    status: "completed",
    createdAt: "2026-11-29T03:00:00.000Z",
    startedAt: "2026-11-29T03:00:01.000Z",
    completedAt: "2026-11-29T03:00:10.000Z",
    dataset: {
        datasetVersion: "dataset-v1",
        lotteryTypeId: "lotto",
        regionId: "north",
        definitionVersion: "1",
        drawCount: 20,
        contentHash: "sha256:" + "a".repeat(64)
    },
    codeVersion: { gitSha: "a".repeat(40), applicationVersion: "1.0.0" },
    runtime: {
        runtimeName: "node",
        runtimeVersion: "24.18.0",
        dependencyLockHash: "sha256:" + "c".repeat(64)
    },
    configuration: {
        window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 20 },
        methods: [{ methodId: "csi", methodVersion: "1.0.0" }],
        nullModels: [],
        hypothesis: { hypothesisId: "hypothesis-1", hypothesisVersion: "1" }
    },
    artifacts: [{
        artifactId: "snapshot-p3",
        stage: "p3_measurement",
        methodId: "csi",
        methodVersion: "1.0.0",
        contentHash: "sha256:644852ec32ca15bd03a7cb45085c23a5a7381e4dc863a5dbdd7dab989dc81868",
        mediaType: "application/json"
    }]
};

async function snapshots(): Promise<ExperimentSnapshot[]> {
    const payload = { measurement: { score: 0.42 } };
    return [{
        snapshotId: "snapshot-p3",
        runId,
        createdAt: "2026-11-29T03:00:11.000Z",
        contentHash: await hashExperimentSnapshotPayload(payload),
        payload
    }];
}

describe("P5 snapshot retention policy", () => {
    it("defaults to indefinite retention and rejects unsafe policy variants", () => {
        expect(DEFAULT_SNAPSHOT_RETENTION_POLICY).toMatchObject({
            mode: "retain-forever",
            automaticDeletion: false,
            releaseRequiresVerifiedArchive: true,
            releaseRequiresExplicitApproval: true
        });
        expect(validateSnapshotRetentionPolicy(DEFAULT_SNAPSHOT_RETENTION_POLICY))
            .toBe(DEFAULT_SNAPSHOT_RETENTION_POLICY);
        expect(() => validateSnapshotRetentionPolicy({
            ...DEFAULT_SNAPSHOT_RETENTION_POLICY,
            automaticDeletion: true
        })).toThrow(/unsafe|unsupported/i);
    });

    it("creates and verifies a content-hashed archive preserving terminal evidence", async () => {
        const archive = await createSnapshotArchive({
            archiveId: "archive-001",
            exportedAt: "2026-11-30T10:00:00.000Z",
            run,
            snapshots: await snapshots()
        });
        const verified = await verifySnapshotArchive(archive);
        expect(verified.contentHash).toBe(archive.contentHash);
        expect(verified.run).toEqual(run);
        expect(verified.snapshots).toHaveLength(1);
        expect(Object.isFrozen(verified)).toBe(true);
        expect(Object.isFrozen(verified.snapshots)).toBe(true);
    });

    it("rejects archive payload corruption and terminal evidence omissions", async () => {
        const sourceSnapshots = await snapshots();
        const archive = await createSnapshotArchive({
            archiveId: "archive-002",
            exportedAt: "2026-11-30T10:00:00.000Z",
            run,
            snapshots: sourceSnapshots
        });
        await expect(verifySnapshotArchive({
            ...archive,
            snapshots: [{
                ...archive.snapshots[0],
                payload: { measurement: { score: 0.99 } }
            }]
        })).rejects.toThrow(/hash/i);
        await expect(createSnapshotArchive({
            archiveId: "archive-003",
            exportedAt: "2026-11-30T10:00:00.000Z",
            run,
            snapshots: []
        })).rejects.toThrow(/bij|match|snapshot/i);
    });

    it("requires explicit approval bound to the verified archive and exact run", async () => {
        const archive = await createSnapshotArchive({
            archiveId: "archive-004",
            exportedAt: "2026-11-30T10:00:00.000Z",
            run,
            snapshots: await snapshots()
        });
        const approval: SnapshotArchiveReleaseApproval = {
            approvalId: "approval-001",
            approvedBy: "research-governance",
            approvedAt: "2026-11-30T10:01:00.000Z",
            runId,
            archiveContentHash: archive.contentHash,
            action: "release-original-after-verified-archive"
        };
        const result = await authorizeSnapshotArchiveRelease({
            policy: DEFAULT_SNAPSHOT_RETENTION_POLICY,
            archive,
            approval
        });
        expect(result).toMatchObject({
            runId,
            archiveId: archive.archiveId,
            archiveContentHash: archive.contentHash,
            approvalId: approval.approvalId
        });
        await expect(authorizeSnapshotArchiveRelease({
            policy: DEFAULT_SNAPSHOT_RETENTION_POLICY,
            archive,
            approval: { ...approval, runId: "different-run" }
        })).rejects.toThrow(/approval/i);
        await expect(authorizeSnapshotArchiveRelease({
            policy: DEFAULT_SNAPSHOT_RETENTION_POLICY,
            archive,
            approval: { ...approval, archiveContentHash: "sha256:" + "f".repeat(64) }
        })).rejects.toThrow(/approval/i);
        const runWithoutCompletion = { ...run };
        delete (runWithoutCompletion as Partial<ExperimentRunRecord>).completedAt;
        const runningRun: ExperimentRunRecord = {
            ...runWithoutCompletion,
            status: "running"
        };
        const runningArchive = await createSnapshotArchive({
            archiveId: "archive-running",
            exportedAt: "2026-11-30T10:02:00.000Z",
            run: runningRun,
            snapshots: await snapshots()
        });
        await expect(authorizeSnapshotArchiveRelease({
            policy: DEFAULT_SNAPSHOT_RETENTION_POLICY,
            archive: runningArchive,
            approval: { ...approval, archiveContentHash: runningArchive.contentHash }
        })).rejects.toThrow(/terminal runs/i);
    });
});
