import { describe, expect, it } from "vitest";
import {
    CATEGORICAL_HMM_ALGORITHM,
    decodeCategoricalHMM,
    inferCategoricalHMM,
    type CategoricalHMMInput
} from "./CategoricalHMM";

const emission = (symbol: number) => Array.from({ length: 100 }, (_, index) => index === symbol ? 1 : 0);
const parameters = {
    initialProbabilities: [0.5, 0.5],
    transitionMatrix: [[0.9, 0.1], [0.1, 0.9]],
    emissionMatrix: [emission(7), emission(8)]
};

function input(observations: string[]): CategoricalHMMInput {
    return {
        evaluationId: "categorical-hmm-test",
        version: "1.0.0",
        observations,
        parameters
    };
}

describe("Categorical HMM", () => {
    it("treats two-digit values as categorical symbols and preserves leading zeroes", () => {
        const result = inferCategoricalHMM(input(["07", "08", "07"]));
        expect(result.algorithm).toBe(CATEGORICAL_HMM_ALGORITHM);
        expect(result.observationCount).toBe(3);
        expect(result.stateCount).toBe(2);
        expect(result.logLikelihood).toBeCloseTo(Math.log(0.5 * 0.1 * 0.1), 10);
        expect(result.filteredProbabilities[0]).toEqual([1, 0]);
        expect(result.filteredProbabilities[1]).toEqual([0, 1]);
        expect(result.posteriorProbabilities).toHaveLength(3);
    });

    it("decodes the most likely hidden-state path deterministically", () => {
        const result = decodeCategoricalHMM(input(["07", "08", "08", "07"]));
        expect(result.statePath).toEqual([0, 1, 1, 0]);
        expect(result.algorithm).toBe(CATEGORICAL_HMM_ALGORITHM);
        expect(Number.isFinite(result.pathLogProbability)).toBe(true);
    });

    it("rejects numeric coercion, malformed symbols and empty sequences", () => {
        expect(() => inferCategoricalHMM(input(["7"]))).toThrow(/two-digit categorical token/i);
        expect(() => inferCategoricalHMM(input(["100"]))).toThrow(/two-digit categorical token/i);
        expect(() => inferCategoricalHMM(input([]))).toThrow(/at least one categorical observation/i);
    });

    it("treats zero-probability transitions and emissions as impossible paths", () => {
        const impossibleParameters = {
            initialProbabilities: [1, 0],
            transitionMatrix: [[1, 0], [0, 1]],
            emissionMatrix: [emission(7), emission(8)]
        };
        const impossibleInput = {
            ...input(["07", "08"]),
            parameters: impossibleParameters
        };
        expect(() => decodeCategoricalHMM(impossibleInput)).toThrow(/no valid hidden-state path/i);
        expect(() => inferCategoricalHMM(impossibleInput)).toThrow(/could not be normalized/i);
    });

    it("rejects invalid probability dimensions and non-normalized rows", () => {
        expect(() => inferCategoricalHMM({
            ...input(["07"]),
            parameters: { ...parameters, transitionMatrix: [[0.5, 0.6], [0.1, 0.9]] }
        })).toThrow(/must sum to 1/i);
        expect(() => inferCategoricalHMM({
            ...input(["07"]),
            parameters: { ...parameters, emissionMatrix: [[1, 0], emission(8)] }
        })).toThrow(/100 finite non-negative probabilities/i);
    });
});
