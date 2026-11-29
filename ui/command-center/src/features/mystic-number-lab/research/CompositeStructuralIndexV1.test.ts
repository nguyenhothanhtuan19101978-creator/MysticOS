import { describe, expect, it } from "vitest";
import type { GenericStructuralResearchContext } from "./StructuralResearchContext";
import { calculateShannonEntropy } from "./SymbolicEntropy";
import { buildCooccurrenceGraph } from "./CooccurrenceGraph";
import { calculateCompositeStructuralIndexV1 } from "./CompositeStructuralIndexV1";

const contentHash = "sha256:" + "a".repeat(64);
const context: GenericStructuralResearchContext = {
    schemaVersion: 1,
    domain: "generic",
    scope: {
        domain: "generic",
        lotteryTypeId: "lotto",
        regionId: "north",
        definitionVersion: "1"
    },
    symbolEncoding: { domain: "generic", kind: "integer-number", minimum: 0, maximum: 9 },
    observationOrdering: { domain: "generic", field: "drawAt", direction: "ascending", tieBreak: "none" },
    datasetIdentity: {
        datasetVersion: "dataset-v1",
        lotteryTypeId: "lotto",
        regionId: "north",
        definitionVersion: "1",
        drawCount: 3,
        contentHash
    },
    method: { methodId: "composite-structural-index-v1", methodVersion: "1.0.0" },
    window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 3 },
    observationUnit: "eligible-draw",
    researchStage: "descriptive_measurement",
    validationPolicyVersion: "p3-validated-only-v1",
    eligibleDrawCount: 3,
    windowObservationCount: 3,
    completeness: {
        suppliedDrawCount: 3,
        eligibleDrawCount: 3,
        calendarDateGaps: [],
        limitations: []
    }
};

const entropy = calculateShannonEntropy({
    symbols: ["0", "1", "0", "1"],
    alphabet: ["0", "1"]
});
const graph = buildCooccurrenceGraph({
    scopeId: "generic:lotto:north:v1",
    nodeUniverse: ["0", "1", "2"],
    draws: [
        { drawId: "d1", status: "validated", scopeId: "generic:lotto:north:v1", symbols: ["0", "1"] },
        { drawId: "d2", status: "validated", scopeId: "generic:lotto:north:v1", symbols: ["1", "2"] },
        { drawId: "d3", status: "validated", scopeId: "generic:lotto:north:v1", symbols: ["0", "2"] }
    ]
});

const provenance = {
    datasetContentHash: contentHash,
    scopeId: "generic:lotto:north:v1",
    window: { unit: "eligible-draws" as const, startInclusive: 0, endExclusive: 3 }
};

describe("CompositeStructuralIndexV1", () => {
    it("computes the predeclared equal-weight arithmetic composite and preserves both components", () => {
        const result = calculateCompositeStructuralIndexV1({
            context,
            symbolicEntropy: { measurement: entropy, provenance },
            graphTopology: { measurement: graph, provenance }
        });

        expect(result.status).toBe("provisional");
        expect(result.score).toBeCloseTo(1, 12);
        expect(result.componentVector.symbolicEntropy.rawValue).toBe(entropy.entropyBits);
        expect(result.componentVector.symbolicEntropy.normalizedValue).toBe(1);
        expect(result.componentVector.graphTopology.rawValue).toBe(graph.averageLocalClusteringCoefficient);
        expect(result.componentVector.graphTopology.normalizedValue).toBe(graph.averageLocalClusteringCoefficient);
        expect(result.configuration.weights).toEqual({ symbolicEntropy: 0.5, graphTopology: 0.5 });
        expect(result.configuration.aggregation).toBe("equal-weight-arithmetic-mean");
    });

    it("is deterministic and does not mutate component inputs", () => {
        const input = {
            context,
            symbolicEntropy: { measurement: entropy, provenance },
            graphTopology: { measurement: graph, provenance }
        };
        const before = structuredClone(input);
        expect(calculateCompositeStructuralIndexV1(input)).toEqual(calculateCompositeStructuralIndexV1(input));
        expect(input).toEqual(before);
    });

    it("rejects dataset identity mismatch", () => {
        expect(() => calculateCompositeStructuralIndexV1({
            context,
            symbolicEntropy: { measurement: entropy, provenance: { ...provenance, datasetContentHash: "sha256:" + "b".repeat(64) } },
            graphTopology: { measurement: graph, provenance }
        })).toThrow(/dataset identity/i);
    });

    it("rejects scope mismatch", () => {
        expect(() => calculateCompositeStructuralIndexV1({
            context,
            symbolicEntropy: { measurement: entropy, provenance: { ...provenance, scopeId: "other-scope" } },
            graphTopology: { measurement: graph, provenance }
        })).toThrow(/scope/i);
    });

    it("rejects window mismatch", () => {
        expect(() => calculateCompositeStructuralIndexV1({
            context,
            symbolicEntropy: { measurement: entropy, provenance: { ...provenance, window: { ...provenance.window, startInclusive: 1 } } },
            graphTopology: { measurement: graph, provenance }
        })).toThrow(/window/i);
    });

    it("returns a deferred result rather than imputing a missing component", () => {
        const result = calculateCompositeStructuralIndexV1({
            context,
            symbolicEntropy: { measurement: entropy, provenance },
            graphTopology: null
        });
        expect(result.status).toBe("deferred");
        expect(result.score).toBeNull();
        expect(result.componentVector.symbolicEntropy.rawValue).toBe(entropy.entropyBits);
        expect(result.componentVector.graphTopology).toBeNull();
        expect(result.limitations.join(" ")).toMatch(/missing/i);
    });

    it("defers when entropy cannot be normalized against an alphabet with fewer than two symbols", () => {
        const singletonEntropy = calculateShannonEntropy({ symbols: ["0", "0"], alphabet: ["0"] });
        const result = calculateCompositeStructuralIndexV1({
            context,
            symbolicEntropy: { measurement: singletonEntropy, provenance },
            graphTopology: { measurement: graph, provenance }
        });
        expect(result.status).toBe("deferred");
        expect(result.score).toBeNull();
        expect(result.componentVector.symbolicEntropy.normalizedValue).toBeNull();
    });

    it("rejects non-finite or out-of-range component values", () => {
        expect(() => calculateCompositeStructuralIndexV1({
            context,
            symbolicEntropy: {
                measurement: { ...entropy, entropyBits: Number.NaN },
                provenance
            },
            graphTopology: { measurement: graph, provenance }
        })).toThrow(/finite/i);
    });

    it("retains the exact domain, method versions, dataset identity and descriptive-only stage", () => {
        const result = calculateCompositeStructuralIndexV1({
            context,
            symbolicEntropy: { measurement: entropy, provenance },
            graphTopology: { measurement: graph, provenance }
        });
        expect(result.domain).toBe("generic");
        expect(result.datasetIdentity).toEqual(context.datasetIdentity);
        expect(result.window).toEqual(context.window);
        expect(result.componentVector.symbolicEntropy.methodId).toBe("empirical-shannon-entropy");
        expect(result.componentVector.graphTopology.methodId).toBe("same-draw-undirected-weighted-cooccurrence");
        expect(result.researchStage).toBe("descriptive_measurement");
        expect(result.limitations.join(" ")).toMatch(/not.*prediction|not a prediction/i);
    });
});
