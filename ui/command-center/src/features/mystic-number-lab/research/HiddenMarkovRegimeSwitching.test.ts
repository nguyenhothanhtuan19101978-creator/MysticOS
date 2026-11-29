import { describe, expect, it } from "vitest";
import {
    decodeGaussianHMM,
    fitGaussianHMM,
    inferGaussianHMM,
    type GaussianHMMParameters
} from "./HiddenMarkovRegimeSwitching";

const parameters: GaussianHMMParameters = {
    initialProbabilities: [0.5, 0.5],
    transitionMatrix: [
        [0.9, 0.1],
        [0.1, 0.9]
    ],
    means: [-2, 2],
    variances: [1, 1]
};

describe("HiddenMarkovRegimeSwitching", () => {
    it("computes normalized posterior regime probabilities for every observation", () => {
        const result = inferGaussianHMM({
            evaluationId: "hmm-infer",
            version: "1.0.0",
            observations: [-2, -1.8, 2, 2.2],
            parameters
        });

        expect(result.evaluationId).toBe("hmm-infer");
        expect(result.posteriorProbabilities).toHaveLength(4);
        for (const row of result.posteriorProbabilities) {
            expect(row).toHaveLength(2);
            expect(row[0] + row[1]).toBeCloseTo(1, 10);
            expect(row.every(value => value >= 0 && value <= 1)).toBe(true);
        }
        expect(result.posteriorProbabilities[0][0]).toBeGreaterThan(0.99);
        expect(result.posteriorProbabilities[3][1]).toBeGreaterThan(0.99);
        expect(Number.isFinite(result.logLikelihood)).toBe(true);
    });

    it("returns filtered probabilities using observations only up to each time", () => {
        const full = inferGaussianHMM({
            evaluationId: "full",
            version: "1",
            observations: [-2, -1.9, 2],
            parameters
        });
        const prefix = inferGaussianHMM({
            evaluationId: "prefix",
            version: "1",
            observations: [-2, -1.9],
            parameters
        });

        expect(full.filteredProbabilities[1]).toEqual(prefix.filteredProbabilities[1]);
        expect(full.posteriorProbabilities[1]).not.toEqual(full.filteredProbabilities[1]);
    });

    it("decodes the most likely hidden-state path with Viterbi", () => {
        const result = decodeGaussianHMM({
            evaluationId: "hmm-path",
            version: "1.0.0",
            observations: [-2, -1.7, 2, 2.1],
            parameters
        });

        expect(result.statePath).toEqual([0, 0, 1, 1]);
        expect(result.pathLogProbability).toBeLessThanOrEqual(0);
        expect(result.stateCount).toBe(2);
    });

    it("fits a Gaussian HMM deterministically and improves or preserves likelihood", () => {
        const input = {
            evaluationId: "hmm-fit",
            version: "1.0.0",
            observations: [-2.2, -1.9, -2.1, -1.8, 1.8, 2.1, 1.9, 2.2],
            initialParameters: parameters,
            maxIterations: 100,
            tolerance: 1e-7
        };

        const first = fitGaussianHMM(input);
        const second = fitGaussianHMM(input);

        expect(first.parameters.means).toEqual(second.parameters.means);
        expect(first.parameters.transitionMatrix).toEqual(second.parameters.transitionMatrix);
        expect(first.logLikelihood).toBeCloseTo(second.logLikelihood, 12);
        expect(first.logLikelihood).toBeGreaterThanOrEqual(first.initialLogLikelihood - 1e-8);
        expect(first.iterations).toBeGreaterThan(0);
        expect(first.iterations).toBeLessThanOrEqual(100);
    });

    it("keeps initial and transition probabilities normalized after fitting", () => {
        const result = fitGaussianHMM({
            evaluationId: "hmm-normalization",
            version: "1",
            observations: [-3, -2.8, -3.1, 2.8, 3, 2.9],
            initialParameters: parameters,
            maxIterations: 30
        });

        expect(result.parameters.initialProbabilities.reduce((sum, value) => sum + value, 0)).toBeCloseTo(1, 10);
        for (const row of result.parameters.transitionMatrix) {
            expect(row.reduce((sum, value) => sum + value, 0)).toBeCloseTo(1, 10);
        }
        expect(result.parameters.variances.every(value => value > 0)).toBe(true);
    });

    it("reports convergence metadata and explicit limitations", () => {
        const result = fitGaussianHMM({
            evaluationId: "hmm-metadata",
            version: "1",
            observations: [-2, -1.9, -2.1, 2, 1.9, 2.1],
            initialParameters: parameters,
            maxIterations: 50
        });

        expect(typeof result.converged).toBe("boolean");
        expect(result.limitations.some(item => item.toLowerCase().includes("caus"))).toBe(true);
        expect(result.limitations.some(item => item.toLowerCase().includes("local"))).toBe(true);
    });

    it("rejects invalid identity, observations, and iteration settings", () => {
        expect(() => inferGaussianHMM({
            evaluationId: " ",
            version: "1",
            observations: [1],
            parameters
        })).toThrow(/evaluationId/i);
        expect(() => inferGaussianHMM({
            evaluationId: "bad-observation",
            version: "1",
            observations: [1, Number.NaN],
            parameters
        })).toThrow(/finite/i);
        expect(() => fitGaussianHMM({
            evaluationId: "bad-iterations",
            version: "1",
            observations: [1, 2, 3],
            initialParameters: parameters,
            maxIterations: 0
        })).toThrow(/maxIterations/i);
    });

    it("rejects malformed probability vectors and transition matrices", () => {
        expect(() => inferGaussianHMM({
            evaluationId: "bad-initial",
            version: "1",
            observations: [0],
            parameters: { ...parameters, initialProbabilities: [0.2, 0.2] }
        })).toThrow(/sum to 1/i);

        expect(() => inferGaussianHMM({
            evaluationId: "bad-transition",
            version: "1",
            observations: [0],
            parameters: { ...parameters, transitionMatrix: [[0.5, 0.6], [0.1, 0.9]] }
        })).toThrow(/transition/i);
    });

    it("rejects inconsistent state dimensions and non-positive variances", () => {
        expect(() => inferGaussianHMM({
            evaluationId: "bad-dimensions",
            version: "1",
            observations: [0],
            parameters: { ...parameters, means: [-1, 0, 1] }
        })).toThrow(/state/i);

        expect(() => inferGaussianHMM({
            evaluationId: "bad-variance",
            version: "1",
            observations: [0],
            parameters: { ...parameters, variances: [1, 0] }
        })).toThrow(/variance/i);
    });

    it("rejects empty observations and duplicate or invalid state parameters", () => {
        expect(() => inferGaussianHMM({
            evaluationId: "empty",
            version: "1",
            observations: [],
            parameters
        })).toThrow(/at least one/i);

        expect(() => inferGaussianHMM({
            evaluationId: "bad-mean",
            version: "1",
            observations: [0],
            parameters: { ...parameters, means: [0, Number.POSITIVE_INFINITY] }
        })).toThrow(/finite/i);
    });
});
