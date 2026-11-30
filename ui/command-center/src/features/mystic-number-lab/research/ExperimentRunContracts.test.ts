import { describe, expect, it } from "vitest";
import {
    validateExperimentRunRecord,
    serializeExperimentRunRecord,
    type ExperimentRunRecord
} from "./ExperimentRunContracts";
import {
    InMemoryExperimentSnapshotStore,
    type ExperimentSnapshot,
    hashExperimentSnapshotPayload
} from "./ImmutableSnapshotStore";

const datasetHash = "sha256:" + "a".repeat(64);
const artifactHash = "sha256:" + "b".repeat(64);
const lockHash = "sha256:" + "c".repeat(64);

const validRun: ExperimentRunRecord = {
    schemaVersion: 1,
    runId: "run-2026-11-29-001",
    experimentId: "experiment-csi-drift-001",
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
        contentHash: datasetHash
    },
    codeVersion: {
        gitSha: "a".repeat(40),
        applicationVersion: "1.0.0"
    },
    runtime: {
        runtimeName: "node",
        runtimeVersion: "24.18.0",
        dependencyLockHash: lockHash
    },
    configuration: {
        window: {
            unit: "eligible-draws",
            startInclusive: 0,
            endExclusive: 20
        },
        methods: [
            { methodId: "composite-structural-index-v1", methodVersion: "1.0.0" },
            { methodId: "hidden-markov-regime-switching", methodVersion: "1.0.0" }
        ],
        nullModels: [
            {
                modelId: "block-permutation",
                modelVersion: "1.0.0",
                seed: 1729,
                parameters: { blockLength: 3 }
            }
        ],
        hypothesis: {
            hypothesisId: "hypothesis-001",
            hypothesisVersion: "1.0.0"
        }
    },
    artifacts: [
        {
            artifactId: "artifact-p3-csi-001",
            stage: "p3_measurement",
            methodId: "composite-structural-index-v1",
            methodVersion: "1.0.0",
            contentHash: artifactHash,
            mediaType: "application/json"
        },
        {
            artifactId: "artifact-p4-null-001",
            stage: "p4_validation",
            methodId: "block-permutation",
            methodVersion: "1.0.0",
            contentHash: lockHash,
            mediaType: "application/json"
        }
    ]
};

describe("P5.0 ExperimentRunContracts", () => {
    it("accepts a fully versioned run with dataset, code, window, null seed and P3/P4 artifacts", () => {
        expect(validateExperimentRunRecord(validRun)).toMatchObject({
            runId: validRun.runId,
            dataset: { contentHash: datasetHash },
            codeVersion: { gitSha: "a".repeat(40) },
            configuration: { nullModels: [{ seed: 1729 }] },
            artifacts: [{ stage: "p3_measurement" }, { stage: "p4_validation" }]
        });
    });

    it("validates timestamps according to the run lifecycle", () => {
        const queued = { ...validRun, status: "queued" as const };
        Reflect.deleteProperty(queued, "startedAt");
        Reflect.deleteProperty(queued, "completedAt");
        expect(validateExperimentRunRecord(queued).status).toBe("queued");

        const running = { ...validRun, status: "running" as const };
        Reflect.deleteProperty(running, "completedAt");
        expect(validateExperimentRunRecord(running).status).toBe("running");

        const failedBeforeStart = { ...validRun, status: "failed" as const };
        Reflect.deleteProperty(failedBeforeStart, "startedAt");
        expect(validateExperimentRunRecord(failedBeforeStart).status).toBe("failed");

        expect(() => validateExperimentRunRecord({
            ...queued,
            startedAt: validRun.startedAt
        })).toThrow(/queued.*must not have/i);
        expect(() => validateExperimentRunRecord({
            ...running,
            completedAt: validRun.completedAt
        })).toThrow(/running.*must not have/i);
        expect(() => validateExperimentRunRecord({
            ...validRun,
            status: "completed",
            completedAt: undefined
        })).toThrow(/completed.*require/i);
    });

    it("rejects a dataset hash or artifact hash that is not SHA-256", () => {
        expect(() => validateExperimentRunRecord({
            ...validRun,
            dataset: { ...validRun.dataset, contentHash: "not-a-hash" }
        })).toThrow(/dataset.*hash|hash/i);
        expect(() => validateExperimentRunRecord({
            ...validRun,
            artifacts: [{ ...validRun.artifacts[0], contentHash: "bad" }]
        })).toThrow(/artifact.*hash|hash/i);
    });

    it("rejects a research window outside the immutable dataset identity", () => {
        expect(() => validateExperimentRunRecord({
            ...validRun,
            configuration: {
                ...validRun.configuration,
                window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 21 }
            }
        })).toThrow(/window.*dataset|dataset.*window/i);
    });

    it("requires a reproducible seed and method versions for null models", () => {
        expect(() => validateExperimentRunRecord({
            ...validRun,
            configuration: {
                ...validRun.configuration,
                nullModels: [{ ...validRun.configuration.nullModels[0], seed: Number.NaN }]
            }
        })).toThrow(/seed/i);
        expect(() => validateExperimentRunRecord({
            ...validRun,
            configuration: {
                ...validRun.configuration,
                nullModels: [{ ...validRun.configuration.nullModels[0], modelVersion: " " }]
            }
        })).toThrow(/version/i);
    });

    it("rejects duplicate artifact identities and invalid run chronology", () => {
        expect(() => validateExperimentRunRecord({
            ...validRun,
            artifacts: [validRun.artifacts[0], validRun.artifacts[0]]
        })).toThrow(/duplicate.*artifact/i);
        expect(() => validateExperimentRunRecord({
            ...validRun,
            completedAt: "2026-11-29T02:59:00.000Z"
        })).toThrow(/timestamp|chronolog/i);
    });

    it("returns detached data and serializes object keys deterministically without reordering arrays", () => {
        const validated = validateExperimentRunRecord(validRun);
        expect(validated).not.toBe(validRun);
        expect(validated.dataset).not.toBe(validRun.dataset);
        expect(serializeExperimentRunRecord(validRun)).toBe(serializeExperimentRunRecord({
            ...validRun,
            dataset: {
                contentHash: datasetHash,
                drawCount: 20,
                definitionVersion: "1",
                regionId: "north",
                lotteryTypeId: "lotto",
                datasetVersion: "dataset-v1"
            }
        }));
    });
    it("validates deterministic pipeline provenance shape and dataset binding", () => {
        const adapter = {
            adapterId: "runP3Measurements",
            roleId: "runP3Measurements",
            algorithmId: "categorical-hmm-forward-viterbi",
            algorithmVersion: "2",
            implementationHash: artifactHash,
            datasetConsensusHash: datasetHash,
            configHash: lockHash,
            seedSpec: {
                rootSeed: "experiment-root",
                roleStreamKey: "role:runP3Measurements",
                derivedSeedUint32: 123,
                prngAlgorithm: "mulberry32"
            }
        };
        const run = {
            ...validRun,
            configuration: {
                ...validRun.configuration,
                pipelineVersion: "p5.8.3",
                deterministicProvenance: {
                    datasetConsensusHash: datasetHash,
                    adapters: [adapter],
                    pipelineRequestHash: lockHash
                }
            }
        };
        expect(validateExperimentRunRecord(run).configuration.deterministicProvenance)
            .toMatchObject({ datasetConsensusHash: datasetHash, pipelineRequestHash: lockHash });
        expect(() => validateExperimentRunRecord({
            ...run,
            configuration: {
                ...run.configuration,
                deterministicProvenance: {
                    ...run.configuration.deterministicProvenance,
                    adapters: [{ ...adapter, seedSpec: undefined }]
                }
            }
        })).toThrow(/seedSpec is required/i);
        expect(() => validateExperimentRunRecord({
            ...run,
            configuration: {
                ...run.configuration,
                deterministicProvenance: {
                    ...run.configuration.deterministicProvenance,
                    datasetConsensusHash: artifactHash
                }
            }
        })).toThrow(/dataset hash must match/i);
    });

});

describe("P5.0 ImmutableSnapshotStore", () => {
    async function createSnapshot(
        overrides: Partial<ExperimentSnapshot> = {}
    ): Promise<ExperimentSnapshot> {
        const payload = overrides.payload ?? { runId: validRun.runId, result: { score: 0.42 } };
        return {
            snapshotId: overrides.snapshotId ?? "snapshot-run-001",
            runId: overrides.runId ?? validRun.runId,
            createdAt: overrides.createdAt ?? "2026-11-29T03:00:11.000Z",
            contentHash: overrides.contentHash ?? await hashExperimentSnapshotPayload(payload),
            payload
        };
    }

    it("appends a snapshot and retrieves a detached immutable copy", async () => {
        const store = new InMemoryExperimentSnapshotStore();
        const snapshot = await createSnapshot();
        await store.append(snapshot);
        const stored = await store.get(snapshot.snapshotId);
        expect(stored).toEqual(snapshot);
        expect(stored).not.toBe(snapshot);
        expect(stored?.payload).not.toBe(snapshot.payload);
        expect(Object.isFrozen(stored?.payload)).toBe(true);
    });

    it("hashes object keys canonically while preserving array order", async () => {
        const first = await hashExperimentSnapshotPayload({ b: 2, a: 1, sequence: [1, 2] });
        const reorderedKeys = await hashExperimentSnapshotPayload({ sequence: [1, 2], a: 1, b: 2 });
        const reorderedArray = await hashExperimentSnapshotPayload({ a: 1, b: 2, sequence: [2, 1] });
        expect(first).toBe(reorderedKeys);
        expect(first).not.toBe(reorderedArray);
    });

    it("rejects a payload whose canonical SHA-256 does not match contentHash", async () => {
        const store = new InMemoryExperimentSnapshotStore();
        const snapshot = await createSnapshot();
        await expect(store.append({
            ...snapshot,
            payload: { runId: validRun.runId, result: { score: 0.99 } }
        })).rejects.toThrow(/hash.*does not match|does not match.*payload/i);
        expect(await store.get(snapshot.snapshotId)).toBeUndefined();
    });

    it("rejects overwriting an existing snapshot identity", async () => {
        const store = new InMemoryExperimentSnapshotStore();
        const snapshot = await createSnapshot();
        await store.append(snapshot);
        const replacementPayload = { runId: validRun.runId, result: { score: 0.99 } };
        await expect(store.append(await createSnapshot({
            payload: replacementPayload,
            contentHash: await hashExperimentSnapshotPayload(replacementPayload)
        }))).rejects.toThrow(/duplicate|immutable|append-only/i);
        expect((await store.get(snapshot.snapshotId))?.payload).toEqual(snapshot.payload);
    });

    it("detects payload corruption when reading stored snapshots", async () => {
        const store = new InMemoryExperimentSnapshotStore();
        const snapshot = await createSnapshot();
        await store.append(snapshot);
        const internal = store as unknown as {
            snapshots: Map<string, ExperimentSnapshot>;
        };
        internal.snapshots.set(snapshot.snapshotId, {
            ...snapshot,
            payload: { runId: validRun.runId, result: { score: 0.99 } }
        });
        await expect(store.get(snapshot.snapshotId)).rejects.toThrow(/hash.*does not match/i);
        await expect(store.listByRun(validRun.runId)).rejects.toThrow(/hash.*does not match/i);
    });

    it("rejects malformed hashes and returns valid snapshots in append order", async () => {
        const store = new InMemoryExperimentSnapshotStore();
        const first = await createSnapshot();
        await expect(store.append({ ...first, contentHash: "invalid" })).rejects.toThrow(/hash/i);
        await store.append(first);
        await store.append(await createSnapshot({ snapshotId: "snapshot-run-002" }));
        expect((await store.listByRun(validRun.runId)).map(item => item.snapshotId)).toEqual([
            "snapshot-run-001",
            "snapshot-run-002"
        ]);
    });
});
