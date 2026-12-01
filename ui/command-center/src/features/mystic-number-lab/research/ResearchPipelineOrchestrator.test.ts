import { describe, expect, it } from "vitest";
import {
    ResearchPipelineOrchestrator,
    type ResearchPipelineAdapters,
    type ResearchPipelineDataset,
    type ResearchPipelineContext,
    type ValidationStageEvidence
} from "./ResearchPipelineOrchestrator";
import type { ConsensusBatchResult } from "../ingestion/CrossSourceConsensusGate";
import { createP3TestBundle, createP3TestContext, TEST_DATASET_HASH } from "./ResearchPipelineTestFixtures";
import { getP3ResearchScopeId } from "./P3MeasurementAdapterContract";

const hash = TEST_DATASET_HASH;

function consensus(overrides: Partial<ConsensusBatchResult> = {}): ConsensusBatchResult {
    return {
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
        },
        ...overrides
    };
}

function dataset(result = consensus()): ResearchPipelineDataset {
    return {
        datasetId: "dataset-1",
        contentHash: hash,
        consensus: result
    };
}

function context(): ResearchPipelineContext {
    return createP3TestContext(hash);
}

function evidence(
    passed: boolean,
    researchContext: ResearchPipelineContext = context()
): ValidationStageEvidence {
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

function adapters(
    calls: string[],
    outcomes: { null?: boolean; walkForward?: boolean; conformal?: boolean } = {}
): ResearchPipelineAdapters {
    return {
        buildContext: async () => {
            calls.push("context");
            return context();
        },
        runP3Measurements: async ({ dataset: source, context: researchContext, tierSeries }) => {
            calls.push("p3");
            return createP3TestBundle(source, researchContext, tierSeries);
        },
        runNullValidation: async (_source, researchContext) => {
            calls.push("null");
            return evidence(outcomes.null ?? true, researchContext);
        },
        runWalkForwardValidation: async (_source, researchContext) => {
            calls.push("walk-forward");
            return evidence(outcomes.walkForward ?? true, researchContext);
        },
        runConformalValidation: async (_source, researchContext) => {
            calls.push("conformal");
            return evidence(outcomes.conformal ?? true, researchContext);
        }
    };
}

describe("ResearchPipelineOrchestrator", () => {
    it("runs context, P3 and P4 gates in declared order for a clean consensus dataset", async () => {
        const calls: string[] = [];
        const result = await ResearchPipelineOrchestrator.run(dataset(), adapters(calls));

        expect(calls).toEqual(["context", "p3", "null", "walk-forward", "conformal"]);
        expect(result.status).toBe("completed");
        expect(result.evidenceLevel).toBe("conformal_validated");
        expect(result.measurements?.csi).toHaveLength(2);
        expect(result.measurements?.csi.map(item => [item.stationId, item.tierId])).toEqual([
            ["station-1", "first"],
            ["station-1", "special"]
        ]);
        expect(result.measurements?.csi.every(item =>
            item.result.methodId === "composite-structural-index-v1" &&
            item.result.status === "provisional" &&
            item.result.score === 0.4
        )).toBe(true);
        expect(result.measurements?.hmm).toHaveLength(2);
    });

    it("validates the typed P3 bundle before allowing downstream validation stages", async () => {
        const calls: string[] = [];
        const invalidAdapters: ResearchPipelineAdapters = {
            ...adapters(calls),
            runP3Measurements: async ({ dataset: source, context: researchContext, tierSeries }) => {
                calls.push("p3");
                const valid = createP3TestBundle(source, researchContext, tierSeries);
                return { ...valid, hmm: valid.hmm.slice(1) };
            }
        };

        await expect(
            ResearchPipelineOrchestrator.run(dataset(), invalidAdapters)
        ).rejects.toThrow(/exactly one result for every supplied station\/tier/i);
        expect(calls).toEqual(["context", "p3"]);
    });

    it("fails closed and invokes no research stage when any draw is quarantined", async () => {
        const calls: string[] = [];
        const result = await ResearchPipelineOrchestrator.run(
            dataset({
                ...consensus(),
                quarantinedDraws: [{
                    drawId: "draw-2",
                    stationId: "station-1",
                    drawDate: "2026-11-28",
                    status: "disputed",
                    reason: "TIER_MISMATCH",
                    snapshots: [],
                    independentOriginsCount: 2
                }],
                summary: {
                    evaluatedDrawCount: 2,
                    validatedDrawCount: 1,
                    pendingDrawCount: 0,
                    disputedDrawCount: 1
                }
            }),
            adapters(calls)
        );

        expect(result.status).toBe("blocked");
        expect(result.evidenceLevel).toBe("none");
        expect(calls).toEqual([]);
    });

    it("stops after a failed null validation and retains only raw measurement evidence", async () => {
        const calls: string[] = [];
        const result = await ResearchPipelineOrchestrator.run(dataset(), adapters(calls, { null: false }));

        expect(calls).toEqual(["context", "p3", "null"]);
        expect(result.status).toBe("partial");
        expect(result.evidenceLevel).toBe("raw_measurement");
        expect(result.validation.null).toMatchObject({ passed: false });
        expect(result.validation.walkForward).toBeNull();
        expect(result.validation.conformal).toBeNull();
    });

    it("does not run conformal validation when walk-forward validation fails", async () => {
        const calls: string[] = [];
        const result = await ResearchPipelineOrchestrator.run(
            dataset(),
            adapters(calls, { walkForward: false })
        );

        expect(calls).toEqual(["context", "p3", "null", "walk-forward"]);
        expect(result.status).toBe("partial");
        expect(result.evidenceLevel).toBe("null_tested");
        expect(result.validation.conformal).toBeNull();
    });

    it("rejects P4 evidence whose scope provenance differs before later gates run", async () => {
        const calls: string[] = [];
        const invalidAdapters: ResearchPipelineAdapters = {
            ...adapters(calls),
            runNullValidation: async (_source, researchContext) => {
                calls.push("null");
                return {
                    ...evidence(true, researchContext),
                    provenance: {
                        ...evidence(true, researchContext).provenance,
                        scopeId: "wrong-p4-scope"
                    }
                };
            }
        };

        await expect(
            ResearchPipelineOrchestrator.run(dataset(), invalidAdapters)
        ).rejects.toThrow(/Null validation provenance does not match/i);
        expect(calls).toEqual(["context", "p3", "null"]);
    });

    it("rejects a context whose dataset hash differs from the consensus dataset", async () => {
        const calls: string[] = [];
        const invalidAdapters = {
            ...adapters(calls),
            buildContext: async () => ({
                datasetIdentity: { contentHash: "sha256:" + "b".repeat(64) }
            } as ResearchPipelineContext)
        };

        await expect(
            ResearchPipelineOrchestrator.run(dataset(), invalidAdapters)
        ).rejects.toThrow(/dataset identity/i);
        expect(calls).toEqual([]);
    });
});
