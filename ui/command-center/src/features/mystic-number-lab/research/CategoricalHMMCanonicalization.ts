import type { CategoricalHMMParameters } from "./CategoricalHMM";

export const CATEGORICAL_HMM_CANONICALIZATION_VERSION =
    "categorical-hmm-state-canonicalization-v1" as const;

const SNAPSHOT_SCALE = 10_000_000_000;
const SORT_KEY_SCALE = 1_000_000_000_000;
const MAX_TIE_PERMUTATIONS = 1_000_000;

export interface CategoricalHMMCanonicalizationInput {
    readonly parameters: CategoricalHMMParameters;
    readonly filteredProbabilities?: readonly (readonly number[])[];
    readonly posteriorProbabilities?: readonly (readonly number[])[];
    readonly statePath?: readonly number[];
    /** Supply only when the categorical alphabet has an approved ordinal meaning. */
    readonly symbolValues?: readonly number[];
}

export interface CanonicalCategoricalHMM {
    readonly canonicalizationVersion: typeof CATEGORICAL_HMM_CANONICALIZATION_VERSION;
    /** sigma[newState] = oldState */
    readonly sigma: readonly number[];
    /** inverseSigma[oldState] = newState */
    readonly inverseSigma: readonly number[];
    readonly parameters: CategoricalHMMParameters;
    readonly filteredProbabilities?: readonly (readonly number[])[];
    readonly posteriorProbabilities?: readonly (readonly number[])[];
    readonly statePath?: readonly number[];
}

function assertProbabilityVector(values: readonly number[], expected: number, field: string): void {
    if (!Array.isArray(values) || values.length !== expected ||
        values.some(value => !Number.isFinite(value) || value < 0)) {
        throw new Error(field + " must contain finite non-negative probabilities of the expected length.");
    }
    const total = values.reduce((sum, value) => sum + value, 0);
    if (!Number.isFinite(total) || Math.abs(total - 1) > 1e-8) {
        throw new Error(field + " must sum to 1.");
    }
}

/** Largest-remainder fixed-point quantization. The integer units always sum exactly to scale. */
function quantizeDistribution(values: readonly number[], field: string): number[] {
    assertProbabilityVector(values, values.length, field);
    const total = values.reduce((sum, value) => sum + value, 0);
    const scaled = values.map(value => value / total * SNAPSHOT_SCALE);
    const units = scaled.map(Math.floor);
    let remainder = SNAPSHOT_SCALE - units.reduce((sum, value) => sum + value, 0);
    const order = scaled.map((value, index) => ({ index, fraction: value - units[index] }))
        .sort((left, right) => right.fraction - left.fraction || left.index - right.index);
    for (let index = 0; index < remainder; index += 1) units[order[index].index] += 1;
    return units;
}

function fromUnits(values: readonly number[]): number[] {
    return values.map(value => value / SNAPSHOT_SCALE);
}

function quantizedScalar(value: number, field: string): number {
    if (!Number.isFinite(value)) throw new Error(field + " must be finite.");
    const rounded = Math.round(value * SNAPSHOT_SCALE) / SNAPSHOT_SCALE;
    return rounded === 0 ? 0 : rounded;
}

function compareNumberArrays(left: readonly number[], right: readonly number[]): number {
    for (let index = 0; index < left.length; index += 1) {
        if (left[index] !== right[index]) return left[index] < right[index] ? -1 : 1;
    }
    return 0;
}

function permutations(values: readonly number[]): number[][] {
    const result: number[][] = [];
    const working = [...values];
    const visit = (position: number): void => {
        if (position === working.length) {
            result.push([...working]);
            return;
        }
        for (let index = position; index < working.length; index += 1) {
            [working[position], working[index]] = [working[index], working[position]];
            visit(position + 1);
            [working[position], working[index]] = [working[index], working[position]];
        }
    };
    visit(0);
    return result;
}

function permuteRows<T>(matrix: readonly (readonly T[])[], sigma: readonly number[]): T[][] {
    return sigma.map(oldIndex => [...matrix[oldIndex]]);
}

function permuteMatrix(matrix: readonly (readonly number[])[], sigma: readonly number[]): number[][] {
    return sigma.map(oldRow => sigma.map(oldColumn => matrix[oldRow][oldColumn]));
}

function validateMatrix(
    matrix: readonly (readonly number[])[] | undefined,
    stateCount: number,
    field: string
): void {
    if (matrix === undefined) return;
    if (!Array.isArray(matrix) || matrix.length === 0) {
        throw new Error(field + " must be a non-empty matrix when supplied.");
    }
    matrix.forEach((row, index) => assertProbabilityVector(row, stateCount, field + " row " + index));
}

/**
 * Canonicalizes an HMM snapshot without mutating the inference parameters.
 * Ordinal expected-value sorting is opt-in; categorical symbols are not assumed
 * to be numeric measurements. Tied state descriptors are resolved against the
 * complete permuted transition/inference payload. Search is bounded and fails
 * closed rather than falling back to an input-index-dependent order.
 */
export function canonicalizeCategoricalHMM(
    input: CategoricalHMMCanonicalizationInput
): CanonicalCategoricalHMM {
    const parameters = input?.parameters;
    if (!parameters || typeof parameters !== "object") {
        throw new Error("Categorical HMM parameters are required for canonicalization.");
    }
    const stateCount = parameters.initialProbabilities?.length ?? 0;
    if (!Number.isSafeInteger(stateCount) || stateCount < 2) {
        throw new Error("Canonicalization requires at least two hidden states.");
    }
    assertProbabilityVector(parameters.initialProbabilities, stateCount, "Initial probabilities");
    if (!Array.isArray(parameters.transitionMatrix) || parameters.transitionMatrix.length !== stateCount) {
        throw new Error("Transition matrix must have one row per hidden state.");
    }
    parameters.transitionMatrix.forEach((row, index) =>
        assertProbabilityVector(row, stateCount, "Transition matrix row " + index));
    if (!Array.isArray(parameters.emissionMatrix) || parameters.emissionMatrix.length !== stateCount) {
        throw new Error("Emission matrix must have one row per hidden state.");
    }
    const symbolCount = parameters.emissionMatrix[0]?.length ?? 0;
    if (symbolCount < 1) throw new Error("Emission matrix must contain at least one symbol.");
    parameters.emissionMatrix.forEach((row, index) =>
        assertProbabilityVector(row, symbolCount, "Emission matrix row " + index));

    if (input.symbolValues !== undefined &&
        (input.symbolValues.length !== symbolCount ||
            input.symbolValues.some(value => !Number.isFinite(value)))) {
        throw new Error("symbolValues must contain one finite ordinal value per emission symbol.");
    }
    validateMatrix(input.filteredProbabilities, stateCount, "Filtered probabilities");
    validateMatrix(input.posteriorProbabilities, stateCount, "Posterior probabilities");
    if (input.statePath !== undefined && (!Array.isArray(input.statePath) || input.statePath.length === 0)) {
        throw new Error("Viterbi statePath must be a non-empty array when supplied.");
    }
    if (input.statePath?.some(state => !Number.isSafeInteger(state) || state < 0 || state >= stateCount)) {
        throw new Error("Viterbi statePath contains an out-of-range hidden state.");
    }

    const piUnits = quantizeDistribution(parameters.initialProbabilities, "Initial probabilities");
    const emissionUnits = parameters.emissionMatrix.map((row, index) =>
        quantizeDistribution(row, "Emission matrix row " + index));
    const transitionUnits = parameters.transitionMatrix.map((row, index) =>
        quantizeDistribution(row, "Transition matrix row " + index));

    const descriptors = Array.from({ length: stateCount }, (_, oldState) => {
        const row = fromUnits(emissionUnits[oldState]);
        const entropy = -row.reduce((sum, probability) =>
            probability === 0 ? sum : sum + probability * Math.log(probability), 0);
        const expected = input.symbolValues === undefined
            ? undefined
            : row.reduce((sum, probability, symbol) =>
                sum + probability * input.symbolValues![symbol], 0);
        return {
            oldState,
            expectedKey: expected === undefined ? undefined : Math.round(expected * SORT_KEY_SCALE),
            entropyKey: Math.round(entropy * SORT_KEY_SCALE),
            emissionKey: emissionUnits[oldState],
            piKey: piUnits[oldState]
        };
    });
    descriptors.sort((left, right) => {
        if (left.expectedKey !== undefined && right.expectedKey !== undefined &&
            left.expectedKey !== right.expectedKey) return left.expectedKey - right.expectedKey;
        return left.entropyKey - right.entropyKey ||
            compareNumberArrays(left.emissionKey, right.emissionKey) ||
            left.piKey - right.piKey;
    });

    const groups: number[][] = [];
    for (const descriptor of descriptors) {
        const previous = groups[groups.length - 1];
        const first = previous?.[0];
        const firstDescriptor = first === undefined ? undefined : descriptors.find(item => item.oldState === first);
        const same = firstDescriptor !== undefined &&
            descriptor.expectedKey === firstDescriptor.expectedKey &&
            descriptor.entropyKey === firstDescriptor.entropyKey &&
            compareNumberArrays(descriptor.emissionKey, firstDescriptor.emissionKey) === 0 &&
            descriptor.piKey === firstDescriptor.piKey;
        if (same) previous.push(descriptor.oldState);
        else groups.push([descriptor.oldState]);
    }

    let searchCount = 1;
    for (const group of groups) {
        let groupChoiceCount = 1;
        for (let factor = 2; factor <= group.length; factor += 1) {
            groupChoiceCount *= factor;
            if (searchCount * groupChoiceCount > MAX_TIE_PERMUTATIONS) {
                throw new Error("Canonical state tie group exceeds the deterministic permutation search budget.");
            }
        }
        searchCount *= groupChoiceCount;
    }
    const groupPermutations = groups.map(group => permutations(group));

    let bestSigma: number[] | undefined;
    let bestKey: string | undefined;
    const selected: number[][] = [];
    const evaluate = (): void => {
        const sigma = selected.flat();
        const canonicalTransition = permuteMatrix(transitionUnits, sigma);
        const canonicalFiltered = input.filteredProbabilities?.map(row =>
            sigma.map(oldState => quantizedScalar(row[oldState], "Filtered probability")));
        const canonicalPosterior = input.posteriorProbabilities?.map(row =>
            sigma.map(oldState => quantizedScalar(row[oldState], "Posterior probability")));
        const inverse = new Array<number>(stateCount);
        sigma.forEach((oldState, newState) => { inverse[oldState] = newState; });
        const canonicalPath = input.statePath?.map(oldState => inverse[oldState]);
        const key = JSON.stringify({
            transition: canonicalTransition,
            filtered: canonicalFiltered,
            posterior: canonicalPosterior,
            statePath: canonicalPath
        });
        if (bestKey === undefined || key < bestKey) {
            bestKey = key;
            bestSigma = [...sigma];
        }
    };
    const visitGroups = (index: number): void => {
        if (index === groupPermutations.length) {
            evaluate();
            return;
        }
        for (const choice of groupPermutations[index]) {
            selected[index] = choice;
            visitGroups(index + 1);
        }
    };
    visitGroups(0);

    const sigma = bestSigma!;
    const inverseSigma = new Array<number>(stateCount);
    sigma.forEach((oldState, newState) => { inverseSigma[oldState] = newState; });
    const canonicalParameters: CategoricalHMMParameters = Object.freeze({
        initialProbabilities: Object.freeze(fromUnits(sigma.map(oldState => piUnits[oldState]))),
        transitionMatrix: Object.freeze(
            permuteMatrix(transitionUnits, sigma).map(row => Object.freeze(fromUnits(row)))
        ),
        emissionMatrix: Object.freeze(
            permuteRows(emissionUnits, sigma).map(row => Object.freeze(fromUnits(row)))
        )
    });
    const canonicalizeInference = (matrix: readonly (readonly number[])[] | undefined) =>
        matrix?.map(row => fromUnits(quantizeDistribution(
            sigma.map(oldState => row[oldState]), "Inference probability row"
        )));
    return Object.freeze({
        canonicalizationVersion: CATEGORICAL_HMM_CANONICALIZATION_VERSION,
        sigma: Object.freeze([...sigma]),
        inverseSigma: Object.freeze([...inverseSigma]),
        parameters: canonicalParameters,
        ...(input.filteredProbabilities === undefined ? {} : {
            filteredProbabilities: Object.freeze(canonicalizeInference(input.filteredProbabilities)!.map(row => Object.freeze(row)))
        }),
        ...(input.posteriorProbabilities === undefined ? {} : {
            posteriorProbabilities: Object.freeze(canonicalizeInference(input.posteriorProbabilities)!.map(row => Object.freeze(row)))
        }),
        ...(input.statePath === undefined ? {} : {
            statePath: Object.freeze(input.statePath.map(oldState => inverseSigma[oldState]))
        })
    });
}


import { CATEGORICAL_HMM_ALGORITHM } from "./CategoricalHMM";

function isSnapshotRecord(value: unknown): value is Record<string, unknown> {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

/**
 * Canonicalizes the explicitly versioned Categorical HMM representation emitted
 * by a P3 adapter. Opaque/legacy HMM values are preserved; declaring this
 * algorithm opts the adapter into the strict canonical snapshot contract.
 */
export function canonicalizeCategoricalHMMResearchSnapshot(value: unknown): unknown {
    if (!isSnapshotRecord(value) || value.algorithm !== CATEGORICAL_HMM_ALGORITHM) return value;

    const canonical = canonicalizeCategoricalHMM({
        parameters: value.parameters as CategoricalHMMParameters,
        filteredProbabilities: value.filteredProbabilities as readonly (readonly number[])[] | undefined,
        posteriorProbabilities: value.posteriorProbabilities as readonly (readonly number[])[] | undefined,
        statePath: value.statePath as readonly number[] | undefined
    });
    const metadata = Object.fromEntries(Object.entries(value).filter(([key]) =>
        ![
            "parameters",
            "filteredProbabilities",
            "posteriorProbabilities",
            "statePath",
            "canonicalizationVersion",
            "sigma",
            "inverseSigma"
        ].includes(key)
    ));

    return Object.freeze({
        ...metadata,
        canonicalizationVersion: canonical.canonicalizationVersion,
        parameters: canonical.parameters,
        ...(canonical.filteredProbabilities === undefined ? {} : {
            filteredProbabilities: canonical.filteredProbabilities
        }),
        ...(canonical.posteriorProbabilities === undefined ? {} : {
            posteriorProbabilities: canonical.posteriorProbabilities
        }),
        ...(canonical.statePath === undefined ? {} : { statePath: canonical.statePath })
    });
}

/**
 * Snapshot-boundary projection for the P3 measurement envelope. Only the
 * explicitly versioned categorical-HMM result is transformed; other P3
 * measurements and opaque HMM adapters retain their existing representation.
 */
export function canonicalizeP3MeasurementSnapshotPayload(payload: unknown): unknown {
    if (!isSnapshotRecord(payload) || !isSnapshotRecord(payload.measurements)) return payload;
    const hmm = payload.measurements.hmm;
    if (!isSnapshotRecord(hmm) || hmm.algorithm !== CATEGORICAL_HMM_ALGORITHM) return payload;
    return {
        ...payload,
        measurements: {
            ...payload.measurements,
            hmm: canonicalizeCategoricalHMMResearchSnapshot(hmm)
        }
    };
}
