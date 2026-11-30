import { describe, expect, it } from "vitest";
import {
    canonicalizeCategoricalHMM,
    CATEGORICAL_HMM_CANONICALIZATION_VERSION
} from "./CategoricalHMMCanonicalization";
import { sha256CanonicalResearchValue } from "./DeterministicResearch";
import type { CategoricalHMMParameters } from "./CategoricalHMM";

const row = (entries: readonly (readonly [number, number])[]): number[] => {
    const values = new Array<number>(100).fill(0);
    entries.forEach(([symbol, probability]) => { values[symbol] = probability; });
    return values;
};

const model: CategoricalHMMParameters = {
    initialProbabilities: [0.2, 0.5, 0.3],
    transitionMatrix: [
        [0.7, 0.2, 0.1],
        [0.1, 0.6, 0.3],
        [0.2, 0.2, 0.6]
    ],
    emissionMatrix: [
        row([[7, 0.8], [8, 0.1], [9, 0.1]]),
        row([[7, 0.1], [8, 0.8], [9, 0.1]]),
        row([[7, 0.1], [8, 0.1], [9, 0.8]])
    ]
};

function permuteModel(source: CategoricalHMMParameters, sigma: readonly number[]): CategoricalHMMParameters {
    return {
        initialProbabilities: sigma.map(old => source.initialProbabilities[old]),
        transitionMatrix: sigma.map(oldRow => sigma.map(oldColumn => source.transitionMatrix[oldRow][oldColumn])),
        emissionMatrix: sigma.map(old => [...source.emissionMatrix[old]])
    };
}

function permuteRows<T>(rows: readonly (readonly T[])[], sigma: readonly number[]): T[][] {
    return rows.map(row => sigma.map(old => row[old]));
}

function permutePath(path: readonly number[], sigma: readonly number[]): number[] {
    const inverse = new Array<number>(sigma.length);
    sigma.forEach((old, next) => { inverse[old] = next; });
    return path.map(old => inverse[old]);
}

describe("Categorical HMM canonical state ordering", () => {
    it("is permutation-invariant across parameters, posterior matrices and Viterbi paths", async () => {
        const filtered = [
            [0.7, 0.2, 0.1],
            [0.1, 0.6, 0.3],
            [0.2, 0.2, 0.6]
        ];
        const posterior = [
            [0.6, 0.3, 0.1],
            [0.1, 0.7, 0.2],
            [0.2, 0.2, 0.6]
        ];
        const path = [0, 1, 1, 2, 0];
        const permutation = [2, 0, 1];
        const first = canonicalizeCategoricalHMM({
            parameters: model,
            filteredProbabilities: filtered,
            posteriorProbabilities: posterior,
            statePath: path
        });
        const second = canonicalizeCategoricalHMM({
            parameters: permuteModel(model, permutation),
            filteredProbabilities: permuteRows(filtered, permutation),
            posteriorProbabilities: permuteRows(posterior, permutation),
            statePath: permutePath(path, permutation)
        });
        const payload = (value: typeof first) => ({
            canonicalizationVersion: value.canonicalizationVersion,
            parameters: value.parameters,
            filteredProbabilities: value.filteredProbabilities,
            posteriorProbabilities: value.posteriorProbabilities,
            statePath: value.statePath
        });
        expect(await sha256CanonicalResearchValue(payload(first)))
            .toBe(await sha256CanonicalResearchValue(payload(second)));
        expect(first.canonicalizationVersion).toBe(CATEGORICAL_HMM_CANONICALIZATION_VERSION);
    });

    it("uses transition structure to resolve states with identical emission and initial descriptors", () => {
        const tied: CategoricalHMMParameters = {
            initialProbabilities: [0.5, 0.5],
            transitionMatrix: [[0.9, 0.1], [0.2, 0.8]],
            emissionMatrix: [row([[7, 0.5], [8, 0.5]]), row([[7, 0.5], [8, 0.5]])]
        };
        const swapped = permuteModel(tied, [1, 0]);
        const first = canonicalizeCategoricalHMM({ parameters: tied });
        const second = canonicalizeCategoricalHMM({ parameters: swapped });
        expect(first.parameters).toEqual(second.parameters);
    });

    it("does not assume categorical symbols have ordinal numeric meaning", () => {
        const first = canonicalizeCategoricalHMM({ parameters: model });
        const second = canonicalizeCategoricalHMM({
            parameters: model,
            symbolValues: Array.from({ length: 100 }, (_, index) => index)
        });
        expect(first.parameters).not.toEqual(second.parameters);
    });

    it("preserves exact fixed-point probability units after quantization", () => {
        const result = canonicalizeCategoricalHMM({ parameters: model });
        const assertExactUnits = (values: readonly number[]) => {
            const units = values.map(value => Math.round(value * 10_000_000_000));
            expect(units.reduce((sum, value) => sum + value, 0)).toBe(10_000_000_000);
        };
        assertExactUnits(result.parameters.initialProbabilities);
        for (const row of result.parameters.transitionMatrix) assertExactUnits(row);
        for (const row of result.parameters.emissionMatrix) assertExactUnits(row);
        expect(Object.isFrozen(result.parameters)).toBe(true);
        expect(Object.isFrozen(result.parameters.initialProbabilities)).toBe(true);
        expect(Object.isFrozen(result.parameters.transitionMatrix)).toBe(true);
        expect(result.parameters.transitionMatrix.every(Object.isFrozen)).toBe(true);
        expect(Object.isFrozen(result.parameters.emissionMatrix)).toBe(true);
        expect(result.parameters.emissionMatrix.every(Object.isFrozen)).toBe(true);
    });

    it("rejects non-normalized posterior rows and invalid Viterbi state indexes", () => {
        expect(() => canonicalizeCategoricalHMM({
            parameters: model,
            posteriorProbabilities: [[0.2, 0.2, 0.2]]
        })).toThrow(/must sum to 1/i);
        expect(() => canonicalizeCategoricalHMM({
            parameters: model,
            statePath: [0, 3]
        })).toThrow(/out-of-range/i);
    });
});
