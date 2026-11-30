import { describe, expect, it } from "vitest";
import {
    ResearchPipelineRunService,
    type ResearchPipelineRunInput
} from "./ResearchPipelineRunService";
import { InMemoryExperimentSnapshotStore } from "./ImmutableSnapshotStore";
import { createDeterministicPipelineProvenance, createDeterministicSeedSpec } from "./DeterministicResearch";
import {
    type ResearchPipelineAdapters,
    type ResearchPipelineDataset
} from "./ResearchPipelineOrchestrator";
import type { ConsensusBatchResult } from "../ingestion/CrossSourceConsensusGate";

const hash = "sha256:" + "a".repeat(64);

function dataset(): ResearchPipelineDataset {
    const consensus: ConsensusBatchResult = {
        validatedDraws: [{
            drawId: "draw-1",
            stationId: "station-1",
            drawDate: "2026-11-29",
            status: "validated",
            validatedAt: "2026-11-29T04:00:00.000Z",
            results: { special: ["07"], first: ["00", "12"] },
            provenance: {
                totalSnapshotsCompared: 2,
                independentOriginsCount: 2,
                agreeingSourceIds: ["source-a", "source-b"],
                agreeingUpstreamOrigins: ["origin-a", "origin-b"],
                consensusHash: hash
            }
        }],
        quarantinedDraws: [],
        summary: {
            evaluatedDrawCount: 1,
            validatedDrawCount: 1,
            pendingDrawCount: 0,
            disputedDrawCount: 0
        }
    };
    return { datasetId: "dataset-1", contentHash: hash, consensus };
}

function runInput(): ResearchPipelineRunInput {
    return {
        schemaVersion: 1,
        runId: "run-p5-5-001",
        experimentId: "experiment-p5-5",
        status: "queued",
        createdAt: "2026-11-29T03:00:00.000Z",
        dataset: {
            datasetVersion: "dataset-v1",
            lotteryTypeId: "lotto",
            regionId: "north",
            definitionVersion: "1",
            drawCount: 20,
            contentHash: hash
        },
        codeVersion: { gitSha: "a".repeat(40), applicationVersion: "1.0.0" },
        runtime: {
            runtimeName: "node",
            runtimeVersion: "24.18.0",
            dependencyLockHash: "sha256:" + "c".repeat(64)
        },
        configuration: {
            window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 20 },
            methods: [{ methodId: "csi-v1", methodVersion: "1.0.0" }],
            nullModels: [{
                modelId: "block-permutation",
                modelVersion: "1.0.0",
                seed: 1729,
                parameters: { blockLength: 3 }
            }],
            hypothesis: { hypothesisId: "hypothesis-1", hypothesisVersion: "1.0.0" }
        }
    };
}

function adapters(options: {
    nullPass?: boolean;
    failWalkForward?: boolean;
} = {}): ResearchPipelineAdapters {
    return {
        buildContext: async () => ({ datasetIdentity: { contentHash: hash } }),
        runP3Measurements: async () => ({
            csi: { score: 0.4 },
            tir: { status: "descriptive_only" },
            hmm: { stateCount: 2 }
        }),
        runNullValidation: async () => ({
            passed: options.nullPass ?? true,
            artifact: { pValue: 0.12 }
        }),
        runWalkForwardValidation: async () => {
            if (options.failWalkForward) throw new Error("walk-forward adapter failed");
            return { passed: true, artifact: { folds: 4 } };
        },
        runConformalValidation: async () => ({ passed: true, artifact: { coverage: 0.91 } })
    };
}

function service(store = new InMemoryExperimentSnapshotStore()) {
    let tick = 0;
    return new ResearchPipelineRunService(store, {
        now: () => new Date(Date.parse("2026-11-29T03:00:01.000Z") + tick++ * 1000)
    });
}

describe("ResearchPipelineRunService", () => {
    it("records the lifecycle and one verified snapshot per completed stage", async () => {
        const store = new InMemoryExperimentSnapshotStore();
        const result = await service(store).execute(runInput(), dataset(), adapters());

        expect(result.run.status).toBe("completed");
        expect(result.run.startedAt).toBeDefined();
        expect(result.run.completedAt).toBeDefined();
        expect(result.run.artifacts).toHaveLength(4);
        expect(result.snapshots).toHaveLength(4);
        expect((await store.listByRun(result.run.runId)).map(item => item.snapshotId)).toEqual([
            "run-p5-5-001:p3-measurement",
            "run-p5-5-001:p4-null-validation",
            "run-p5-5-001:p4-walk-forward",
            "run-p5-5-001:p4-conformal"
        ]);
        for (const artifact of result.run.artifacts) {
            const snapshot = await store.get(artifact.artifactId);
            expect(snapshot?.contentHash).toBe(artifact.contentHash);
        }
    });

    it("publishes queued, running and terminal run records to the injected persistence adapter", async () => {
        const published: string[] = [];
        let tick = 0;
        const lifecycleService = new ResearchPipelineRunService(
            new InMemoryExperimentSnapshotStore(),
            {
                now: () => new Date(Date.parse("2026-11-29T03:00:01.000Z") + tick++ * 1000),
                onRunUpdate: run => { published.push(run.status); }
            }
        );

        const result = await lifecycleService.execute(runInput(), dataset(), adapters());

        expect(result.run.status).toBe("completed");
        expect(published).toEqual(["queued", "running", "completed"]);
    });

    it("marks a failed validation gate as partial and captures only reached stages", async () => {
        const result = await service().execute(
            runInput(), dataset(), adapters({ nullPass: false })
        );

        expect(result.run.status).toBe("partial");
        expect(result.pipeline?.status).toBe("partial");
        expect(result.run.artifacts).toHaveLength(2);
        expect(result.snapshots).toHaveLength(2);
    });

    it("preserves earlier snapshots and returns a failed run when a later adapter throws", async () => {
        const result = await service().execute(
            runInput(), dataset(), adapters({ failWalkForward: true })
        );

        expect(result.run.status).toBe("failed");
        expect(result.error).toMatch(/walk-forward adapter failed/);
        expect(result.pipeline).toBeNull();
        expect(result.run.artifacts).toHaveLength(2);
        expect(result.snapshots).toHaveLength(2);
    });

    it("rejects a run whose immutable dataset hash differs before starting", async () => {
        const store = new InMemoryExperimentSnapshotStore();
        const input = runInput();
        await expect(service(store).execute(input, {
            ...dataset(),
            contentHash: "sha256:" + "b".repeat(64)
        }, adapters())).rejects.toThrow(/dataset hash does not match/i);
        expect(await store.listByRun(input.runId)).toHaveLength(0);
    });
    it("persists the verified pipeline request hash and role-specific adapter provenance in each stage snapshot", async () => {
        const roles = [
            "buildContext",
            "runP3Measurements",
            "runNullValidation",
            "runWalkForwardValidation",
            "runConformalValidation"
        ];
        const deterministicProvenance = await createDeterministicPipelineProvenance({
            pipelineVersion: "p5.8.3",
            datasetConsensusHash: hash,
            adapters: roles.map(roleId => ({
                adapterId: roleId,
                roleId,
                algorithmId: roleId + ".algorithm",
                algorithmVersion: "1.0.0",
                implementationHash: hash,
                datasetConsensusHash: hash,
                configHash: hash,
                seedSpec: createDeterministicSeedSpec({
                    rootSeed: "service-root",
                    roleStreamKey: "role:" + roleId
                })
            }))
        });
        const input = {
            ...runInput(),
            configuration: {
                ...runInput().configuration,
                pipelineVersion: "p5.8.3",
                deterministicProvenance
            }
        };
        const result = await service().execute(input, dataset(), adapters());
        expect(result.run.status).toBe("completed");
        const expectedRoles = [
            "runP3Measurements",
            "runNullValidation",
            "runWalkForwardValidation",
            "runConformalValidation"
        ];
        expect(result.snapshots).toHaveLength(expectedRoles.length);
        for (const [index, snapshot] of result.snapshots.entries()) {
            const payload = snapshot.payload as {
                deterministicProvenance: {
                    pipelineRequestHash: string;
                    adapter: { roleId: string; seedSpec: { roleStreamKey: string } };
                };
            };
            expect(payload.deterministicProvenance.pipelineRequestHash)
                .toBe(deterministicProvenance.pipelineRequestHash);
            expect(payload.deterministicProvenance.adapter.roleId).toBe(expectedRoles[index]);
            expect(payload.deterministicProvenance.adapter.seedSpec.roleStreamKey)
                .toBe("role:" + expectedRoles[index]);
        }
    });

});
