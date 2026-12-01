import { describe, expect, it } from "vitest";
import {
    ResearchPipelineRunService,
    type ResearchPipelineRunInput
} from "./ResearchPipelineRunService";
import { InMemoryExperimentSnapshotStore, type ExperimentSnapshotStore } from "./ImmutableSnapshotStore";
import { createDeterministicPipelineProvenance, createDeterministicSeedSpec } from "./DeterministicResearch";
import { CATEGORICAL_HMM_ALGORITHM } from "./CategoricalHMM";
import {
    type ResearchPipelineAdapters,
    type ResearchPipelineDataset
} from "./ResearchPipelineOrchestrator";
import type { ConsensusBatchResult } from "../ingestion/CrossSourceConsensusGate";
import {
    createP3TestBundle,
    createP3TestContext,
    TEST_DATASET_HASH,
    TEST_HMM_PARAMETER_HASH
} from "./ResearchPipelineTestFixtures";
import { getP3ResearchScopeId } from "./P3MeasurementAdapterContract";

const hash = TEST_DATASET_HASH;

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

function validationEvidence(passed: boolean, researchContext: import("./ResearchPipelineOrchestrator").ResearchPipelineContext) {
    return {
        passed,
        artifact: { passed },
        provenance: {
            datasetContentHash: researchContext.datasetIdentity.contentHash,
            scopeId: getP3ResearchScopeId(researchContext),
            window: researchContext.window
        }
    };
}

function adapters(options: {
    nullPass?: boolean;
    failWalkForward?: boolean;
} = {}): ResearchPipelineAdapters {
    return {
        buildContext: async () => createP3TestContext(hash),
        runP3Measurements: async ({ dataset: source, context: researchContext, tierSeries }) =>
            createP3TestBundle(source, researchContext, tierSeries),
        runNullValidation: async (_source, researchContext) => ({
            ...validationEvidence(options.nullPass ?? true, researchContext),
            artifact: { pValue: 0.12 }
        }),
        runWalkForwardValidation: async (_source, researchContext) => {
            if (options.failWalkForward) throw new Error("walk-forward adapter failed");
            return { ...validationEvidence(true, researchContext), artifact: { folds: 4 } };
        },
        runConformalValidation: async (_source, researchContext) => ({
            ...validationEvidence(true, researchContext),
            artifact: { coverage: 0.91 }
        })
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
        const expectedStagePayloads = [
            ["p3_measurement", "run-p5-5-001:p3-measurement"],
            ["null_validation", "run-p5-5-001:p4-null-validation"],
            ["walk_forward_validation", "run-p5-5-001:p4-walk-forward"],
            ["conformal_validation", "run-p5-5-001:p4-conformal"]
        ] as const;
        for (const [index, snapshot] of result.snapshots.entries()) {
            const payload = snapshot.payload as {
                stage: string;
                datasetId: string;
                datasetContentHash: string;
            };
            expect(snapshot.snapshotId).toBe(expectedStagePayloads[index]?.[1]);
            expect(payload.stage).toBe(expectedStagePayloads[index]?.[0]);
            expect(payload.datasetId).toBe(dataset().datasetId);
            expect(payload.datasetContentHash).toBe(hash);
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

    it("propagates a failed queued-to-running persistence transition without fabricating a failed run", async () => {
        const published: string[] = [];
        const lifecycle = new ResearchPipelineRunService(new InMemoryExperimentSnapshotStore(), {
            onRunUpdate: async run => {
                published.push(run.status);
                if (run.status === "running") throw new Error("simulated running persistence failure");
            }
        });

        await expect(lifecycle.execute(runInput(), dataset(), adapters()))
            .rejects.toThrow(/simulated running persistence failure/i);
        expect(published).toEqual(["queued", "running"]);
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

    it("retains the expected artifact reference when append commits but acknowledgement/readback fails", async () => {
        const backing = new InMemoryExperimentSnapshotStore();
        const interruptedStore: ExperimentSnapshotStore = {
            append: async snapshot => {
                await backing.append(snapshot);
                throw new Error("simulated lost append acknowledgement");
            },
            get: async () => {
                throw new Error("simulated snapshot readback outage");
            },
            listByRun: runId => backing.listByRun(runId)
        };
        let terminalUpdate: import("./ExperimentRunContracts").ExperimentRunRecord | undefined;
        const lifecycle = new ResearchPipelineRunService(interruptedStore, {
            now: () => new Date("2026-11-29T03:00:01.000Z"),
            onRunUpdate: run => {
                if (run.status === "failed") terminalUpdate = run;
            }
        });

        const result = await lifecycle.execute(runInput(), dataset(), adapters());
        const persisted = await backing.listByRun(runInput().runId);

        expect(result.run.status).toBe("failed");
        expect(result.error).toMatch(/simulated snapshot readback outage/);
        expect(persisted).toHaveLength(1);
        expect(terminalUpdate?.artifacts).toHaveLength(1);
        expect(terminalUpdate?.artifacts[0]?.artifactId).toBe(persisted[0]?.snapshotId);
        expect(terminalUpdate?.artifacts[0]?.contentHash).toBe(persisted[0]?.contentHash);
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

    it("persists typed P3 HMM provenance consistently in stage snapshots", async () => {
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
                    rootSeed: "canonical-snapshot-root",
                    roleStreamKey: "role:" + roleId
                })
            }))
        });
        const input: ResearchPipelineRunInput = {
            ...runInput(),
            configuration: {
                ...runInput().configuration,
                pipelineVersion: "p5.8.3",
                deterministicProvenance
            }
        };
        const firstAdapters: ResearchPipelineAdapters = {
            ...adapters(),
            runP3Measurements: async ({ dataset: source, context: researchContext, tierSeries }) =>
                createP3TestBundle(source, researchContext, tierSeries)
        };
        const repeatedAdapters: ResearchPipelineAdapters = {
            ...adapters(),
            runP3Measurements: async ({ dataset: source, context: researchContext, tierSeries }) =>
                createP3TestBundle(source, researchContext, tierSeries)
        };
        const first = await service().execute(input, dataset(), firstAdapters);
        const permuted = await service().execute(input, dataset(), repeatedAdapters);
        const firstSnapshot = first.snapshots.find(snapshot => snapshot.snapshotId.endsWith(":p3-measurement"));
        const permutedSnapshot = permuted.snapshots.find(snapshot => snapshot.snapshotId.endsWith(":p3-measurement"));
        expect(firstSnapshot).toBeDefined();
        expect(permutedSnapshot).toBeDefined();
        expect(firstSnapshot!.contentHash).toBe(permutedSnapshot!.contentHash);

        const payload = firstSnapshot!.payload as {
            datasetId: string;
            datasetContentHash: string;
            measurements: {
                csi: readonly {
                    stationId: string;
                    tierId: string;
                    result: { datasetIdentity: { contentHash: string }; scope: unknown; window: unknown };
                }[];
                hmm: readonly {
                    parameterSetHash: string;
                    parameters: {
                        initialProbabilities: readonly number[];
                        transitionMatrix: readonly (readonly number[])[];
                        emissionMatrix: readonly (readonly number[])[];
                    };
                    inference: { algorithm: string };
                    provenance: { datasetContentHash: string; scopeId: string; window: unknown };
                }[];
            };
        };
        const expectedContext = createP3TestContext(hash);
        const expectedScopeId = getP3ResearchScopeId(expectedContext);
        expect(payload.datasetId).toBe(dataset().datasetId);
        expect(payload.datasetContentHash).toBe(hash);
        expect(payload.measurements.csi).toHaveLength(2);
        expect(payload.measurements.csi.every(item =>
            item.result.datasetIdentity.contentHash === hash &&
            JSON.stringify(item.result.scope) === JSON.stringify(expectedContext.scope) &&
            JSON.stringify(item.result.window) === JSON.stringify(expectedContext.window)
        )).toBe(true);
        expect(payload.measurements.hmm).toHaveLength(2);
        expect(payload.measurements.hmm.every(item =>
            item.parameterSetHash === TEST_HMM_PARAMETER_HASH &&
            item.parameters.initialProbabilities.length === 2 &&
            item.parameters.transitionMatrix.length === 2 &&
            item.parameters.emissionMatrix.length === 2 &&
            item.parameters.emissionMatrix.every(row => row.length === 100) &&
            item.inference.algorithm === CATEGORICAL_HMM_ALGORITHM &&
            item.provenance.datasetContentHash === hash &&
            item.provenance.scopeId === expectedScopeId
        )).toBe(true);
        for (const item of payload.measurements.hmm) {
            expect(item.provenance.window).toEqual(expectedContext.window);
        }
    });

    it("changes the P3 content hash when a typed descriptive measurement changes", async () => {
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
                    rootSeed: "canonical-snapshot-root",
                    roleStreamKey: "role:" + roleId
                })
            }))
        });
        const input: ResearchPipelineRunInput = {
            ...runInput(),
            configuration: {
                ...runInput().configuration,
                pipelineVersion: "p5.8.3",
                deterministicProvenance
            }
        };
        const runWith = async (csiScore: number) => {
            const result = await service().execute(input, dataset(), {
                ...adapters(),
                runP3Measurements: async ({ dataset: source, context: researchContext, tierSeries }) =>
                    createP3TestBundle(source, researchContext, tierSeries, csiScore)
            });
            const snapshot = result.snapshots.find(item => item.snapshotId.endsWith(":p3-measurement"));
            if (!snapshot) throw new Error("P3 measurement snapshot was not captured.");
            return snapshot.contentHash;
        };
        const baseline = await runWith(0.4);
        const repeated = await runWith(0.4);
        const changedMeasurement = await runWith(0.41);
        expect(repeated).toBe(baseline);
        expect(changedMeasurement).not.toBe(baseline);
    });
    it("rejects mismatched P3 scope provenance before persisting any stage snapshot", async () => {
        const store = new InMemoryExperimentSnapshotStore();
        const downstreamCalls: string[] = [];
        const mismatchedAdapters: ResearchPipelineAdapters = {
            ...adapters(),
            runP3Measurements: async ({ dataset: source, context: researchContext, tierSeries }) => {
                const valid = createP3TestBundle(source, researchContext, tierSeries);
                return {
                    ...valid,
                    hmm: valid.hmm.map((measurement, index) => index === 0
                        ? {
                            ...measurement,
                            provenance: {
                                ...measurement.provenance,
                                scopeId: "wrong-research-scope"
                            }
                        }
                        : measurement)
                };
            },
            runNullValidation: async (_source, researchContext) => {
                downstreamCalls.push("null");
                return validationEvidence(true, researchContext);
            },
            runWalkForwardValidation: async (_source, researchContext) => {
                downstreamCalls.push("walk-forward");
                return validationEvidence(true, researchContext);
            },
            runConformalValidation: async (_source, researchContext) => {
                downstreamCalls.push("conformal");
                return validationEvidence(true, researchContext);
            }
        };

        const result = await service(store).execute(runInput(), dataset(), mismatchedAdapters);

        expect(result.run.status).toBe("failed");
        expect(result.error).toMatch(/HMM provenance does not match/i);
        expect(result.run.artifacts).toHaveLength(0);
        expect(result.snapshots).toHaveLength(0);
        expect(await store.listByRun(runInput().runId)).toHaveLength(0);
        expect(downstreamCalls).toEqual([]);
    });

    it("rejects mismatched P4 provenance before persisting that validation stage", async () => {
        const store = new InMemoryExperimentSnapshotStore();
        const downstreamCalls: string[] = [];
        const mismatchedAdapters: ResearchPipelineAdapters = {
            ...adapters(),
            runNullValidation: async (_source, researchContext) => ({
                ...validationEvidence(true, researchContext),
                provenance: {
                    ...validationEvidence(true, researchContext).provenance,
                    scopeId: "wrong-p4-scope"
                }
            }),
            runWalkForwardValidation: async (_source, researchContext) => {
                downstreamCalls.push("walk-forward");
                return validationEvidence(true, researchContext);
            },
            runConformalValidation: async (_source, researchContext) => {
                downstreamCalls.push("conformal");
                return validationEvidence(true, researchContext);
            }
        };

        const result = await service(store).execute(runInput(), dataset(), mismatchedAdapters);

        expect(result.run.status).toBe("failed");
        expect(result.error).toMatch(/Null validation provenance does not match/i);
        expect(result.run.artifacts).toHaveLength(1);
        expect(result.snapshots.map(snapshot => snapshot.snapshotId)).toEqual([
            "run-p5-5-001:p3-measurement"
        ]);
        expect((await store.listByRun(runInput().runId)).map(snapshot => snapshot.snapshotId)).toEqual([
            "run-p5-5-001:p3-measurement"
        ]);
        expect(downstreamCalls).toEqual([]);
    });

    it("fails closed when a P3 HMM measurement has an invalid parameter-set hash", async () => {
        const malformedAdapters: ResearchPipelineAdapters = {
            ...adapters(),
            runP3Measurements: async ({ dataset: source, context: researchContext, tierSeries }) => {
                const valid = createP3TestBundle(source, researchContext, tierSeries);
                return {
                    ...valid,
                    hmm: valid.hmm.map((measurement, index) => index === 0
                        ? { ...measurement, parameterSetHash: "not-a-sha256" }
                        : measurement)
                };
            }
        };
        const result = await service().execute(runInput(), dataset(), malformedAdapters);
        expect(result.run.status).toBe("failed");
        expect(result.error).toMatch(/parameterSetHash must identify/i);
        expect(result.snapshots).toHaveLength(0);
    });

});
