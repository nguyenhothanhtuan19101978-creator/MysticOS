import { describe, expect, it } from "vitest";
import type { GenericStructuralResearchContext } from "./StructuralResearchContext";
import {
    evaluateTirV0,
    standardizeTirLens,
    type TirLensId,
    type TirLensStandardizationInput,
    type TirStandardizedLensScore
} from "./TirV0";

const context: GenericStructuralResearchContext = {
    schemaVersion: 1,
    domain: "generic",
    scope: {
        domain: "generic",
        lotteryTypeId: "generic-test",
        regionId: "region-a",
        definitionVersion: "1.0.0"
    },
    symbolEncoding: {
        domain: "generic",
        kind: "integer-number",
        minimum: 0,
        maximum: 99
    },
    observationOrdering: {
        domain: "generic",
        field: "drawAt",
        direction: "ascending",
        tieBreak: "none"
    },
    method: { methodId: "base-method", methodVersion: "1.0.0" },
    window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 10 },
    observationUnit: "eligible-draw",
    researchStage: "exploratory",
    validationPolicyVersion: "p3-validated-only-v1",
    eligibleDrawCount: 10,
    windowObservationCount: 10,
    datasetIdentity: {
        datasetVersion: "dataset-1",
        lotteryTypeId: "generic-test",
        regionId: "region-a",
        definitionVersion: "1.0.0",
        drawCount: 10,
        contentHash: "sha256:" + "a".repeat(64)
    },
    completeness: {
        suppliedDrawCount: 10,
        eligibleDrawCount: 10,
        calendarDateGaps: [],
        limitations: []
    }
};

const expectedDirections: Record<TirLensId, "lower-is-more-concentrated" | "higher-is-more-cohesive"> = {
    information: "lower-is-more-concentrated",
    network: "higher-is-more-cohesive",
    dynamics: "lower-is-more-concentrated"
};

function lensInput(
    lens: TirLensId,
    overrides: Partial<TirLensStandardizationInput> = {}
): TirLensStandardizationInput {
    const direction = expectedDirections[lens];
    const base: TirLensStandardizationInput = {
        lens,
        method: {
            methodId: lens + "-method",
            methodVersion: "1.0.0",
            statisticId: lens + "-statistic",
            statisticVersion: "1.0.0",
            direction,
            transformationId: "direction-adjustment-v1",
            transformationVersion: "1.0.0",
            ...(lens === "dynamics" ? {
                featureEncoding: {
                    encodingId: "numeric-feature-space",
                    encodingVersion: "1.0.0",
                    coordinateSystem: "numeric-euclidean" as const
                }
            } : {})
        },
        context,
        evaluationOrigin: "2026-11-20T00:00:00.000Z",
        observedStatistic: lens === "network" ? 8 : 2,
        nullMean: 5,
        nullStandardDeviation: 1,
        nullSampleCount: 1000,
        minimumNullSampleCount: 100,
        nullModelId: lens + "-matched-null",
        nullModelVersion: "1.0.0"
    };
    return { ...base, ...overrides };
}

function completeLensSet(): Record<TirLensId, TirStandardizedLensScore> {
    return {
        information: standardizeTirLens(lensInput("information")),
        network: standardizeTirLens(lensInput("network")),
        dynamics: standardizeTirLens(lensInput("dynamics"))
    };
}

const config = {
    gate: { gateId: "predeclared-positive-gate", gateVersion: "1.0.0", minimumZScore: 2 },
    aggregation: { method: "gated-geometric-mean" as const, version: "candidate-v0" }
};

describe("TirV0", () => {
    it("standardizes lower-is-more-concentrated information and dynamics in the positive direction", () => {
        expect(standardizeTirLens(lensInput("information")).zScore).toBe(3);
        expect(standardizeTirLens(lensInput("dynamics")).zScore).toBe(3);
    });

    it("standardizes higher-is-more-cohesive network statistics in the positive direction", () => {
        expect(standardizeTirLens(lensInput("network")).zScore).toBe(3);
    });

    it("rejects non-finite observations and invalid or zero null standard deviation", () => {
        expect(() => standardizeTirLens(lensInput("information", {
            observedStatistic: Number.NaN
        }))).toThrow(/finite|observed/i);
        expect(() => standardizeTirLens(lensInput("information", {
            nullStandardDeviation: 0
        }))).toThrow(/standard deviation|null scale/i);
        expect(() => standardizeTirLens(lensInput("information", {
            nullStandardDeviation: -1
        }))).toThrow(/standard deviation|null scale/i);
    });

    it("rejects null metadata below its explicitly declared minimum sample count", () => {
        expect(() => standardizeTirLens(lensInput("network", {
            nullSampleCount: 20,
            minimumNullSampleCount: 100
        }))).toThrow(/sample count/i);
    });

    it("requires numeric Euclidean feature semantics for the dynamics lens", () => {
        expect(() => standardizeTirLens(lensInput("dynamics", {
            method: {
                ...lensInput("dynamics").method,
                featureEncoding: {
                    encodingId: "two-digit-labels",
                    encodingVersion: "1.0.0",
                    coordinateSystem: "categorical" as "numeric-euclidean" | "categorical"
                }
            }
        }))).toThrow(/numeric|Euclidean|feature encoding/i);
    });

    it("requires the predeclared direction convention for each lens", () => {
        expect(() => standardizeTirLens(lensInput("information", {
            method: {
                ...lensInput("information").method,
                direction: "higher-is-more-cohesive"
            }
        }))).toThrow(/direction/i);
    });

    it("rejects incomplete method and null-model provenance", () => {
        expect(() => standardizeTirLens(lensInput("network", {
            nullModelId: " "
        }))).toThrow(/nullModelId/i);
        expect(() => standardizeTirLens(lensInput("network", {
            method: {
                ...lensInput("network").method,
                methodVersion: " "
            }
        }))).toThrow(/methodVersion/i);
    });

    it("requires all three compatible lenses and does not create a partial score", () => {
        const complete = completeLensSet();
        const result = evaluateTirV0({
            lenses: { information: complete.information, network: complete.network },
            config
        });

        expect(result.status).toBe("not_scored");
        expect(result.compositeScore).toBeUndefined();
        expect(result.dominantLens).toBeUndefined();
        expect(result.unavailableLenses).toEqual(["dynamics"]);
    });

    it("rejects mismatched dataset, scope, window, policy or evaluation origin", () => {
        const complete = completeLensSet();
        const mismatchedContext: GenericStructuralResearchContext = {
            ...context,
            datasetIdentity: {
                ...context.datasetIdentity,
                contentHash: "sha256:" + "b".repeat(64)
            }
        };
        const mismatched = standardizeTirLens(lensInput("network", { context: mismatchedContext }));

        expect(() => evaluateTirV0({
            lenses: { ...complete, network: mismatched },
            config
        })).toThrow(/compatible|provenance|dataset/i);

        const mismatchedOrigin = standardizeTirLens(lensInput("dynamics", {
            evaluationOrigin: "2026-11-21T00:00:00.000Z"
        }));
        expect(() => evaluateTirV0({
            lenses: { ...complete, dynamics: mismatchedOrigin },
            config
        })).toThrow(/compatible|provenance|origin/i);
    });

    it("returns the candidate geometric mean only when all three scores pass the explicit gate", () => {
        const result = evaluateTirV0({ lenses: completeLensSet(), config });

        expect(result).toMatchObject({
            status: "candidate_resonance",
            compositeScore: 3,
            gatePassed: true,
            dominantLens: "information",
            singleLensExcursion: false,
            methodId: "topological-information-resonance",
            methodVersion: "0.1.0"
        });
        expect(result.limitations.length).toBeGreaterThan(0);
    });

    it("keeps a below-gate result descriptive and records a single-lens excursion", () => {
        const complete = completeLensSet();
        const belowGate = standardizeTirLens(lensInput("network", {
            observedStatistic: 5.5
        }));
        const result = evaluateTirV0({
            lenses: { ...complete, network: belowGate },
            config
        });

        expect(result.status).toBe("descriptive_only");
        expect(result.compositeScore).toBe(0);
        expect(result.gatePassed).toBe(false);
        expect(result.singleLensExcursion).toBe(true);
    });

    it("requires an explicit positive gate and versioned aggregation configuration", () => {
        const complete = completeLensSet();
        expect(() => evaluateTirV0({
            lenses: complete,
            config: {
                gate: { gateId: " ", gateVersion: "1.0.0", minimumZScore: 2 },
                aggregation: config.aggregation
            }
        })).toThrow(/gate/i);
        expect(() => evaluateTirV0({
            lenses: complete,
            config: {
                gate: { gateId: "gate", gateVersion: "1.0.0", minimumZScore: 0 },
                aggregation: config.aggregation
            }
        })).toThrow(/positive/i);
        expect(() => evaluateTirV0({
            lenses: complete,
            config: {
                gate: config.gate,
                aggregation: { method: "gated-geometric-mean", version: " " }
            }
        })).toThrow(/aggregation|version/i);
    });

    it("copies result metadata without mutating caller-owned contexts", () => {
        const complete = completeLensSet();
        const result = evaluateTirV0({ lenses: complete, config });

        expect(result.provenance).not.toBe(complete.information.provenance);
        expect(result.provenance.datasetIdentity).not.toBe(context.datasetIdentity);
        expect(context.datasetIdentity.contentHash).toBe("sha256:" + "a".repeat(64));
    });
});
