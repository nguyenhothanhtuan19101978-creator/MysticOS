export const CATEGORICAL_HMM_ALGORITHM = "categorical-hmm-forward-viterbi-v2" as const;
export const CATEGORICAL_SYMBOL_COUNT = 100;

export interface CategoricalHMMParameters {
    /** Probability of each hidden state at sequence position zero. */
    readonly initialProbabilities: readonly number[];
    /** Row = previous state, column = next state. */
    readonly transitionMatrix: readonly (readonly number[])[];
    /** Row = hidden state, column = symbol 00..99. */
    readonly emissionMatrix: readonly (readonly number[])[];
}

export interface CategoricalHMMInput {
    readonly evaluationId: string;
    readonly version: string;
    readonly observations: readonly string[];
    readonly parameters: CategoricalHMMParameters;
}

export interface CategoricalHMMInferenceResult {
    readonly evaluationId: string;
    readonly version: string;
    readonly algorithm: typeof CATEGORICAL_HMM_ALGORITHM;
    readonly stateCount: number;
    readonly observationCount: number;
    readonly logLikelihood: number;
    readonly filteredProbabilities: readonly (readonly number[])[];
    readonly posteriorProbabilities: readonly (readonly number[])[];
}

export interface CategoricalHMMDecodeResult {
    readonly evaluationId: string;
    readonly version: string;
    readonly algorithm: typeof CATEGORICAL_HMM_ALGORITHM;
    readonly stateCount: number;
    readonly statePath: readonly number[];
    readonly pathLogProbability: number;
}


function assertIdentity(value: unknown, field: string): asserts value is string {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(field + " must be a non-empty string.");
    }
}

function symbolIndex(value: unknown, index: number): number {
    if (typeof value !== "string" || !/^\d{2}$/.test(value)) {
        throw new Error("Observation at index " + index + " must be a two-digit categorical token.");
    }
    return Number(value);
}

function validateDistribution(values: readonly number[], expectedLength: number, field: string): void {
    if (!Array.isArray(values) || values.length !== expectedLength ||
        values.some(value => !Number.isFinite(value) || value < 0)) {
        throw new Error(field + " must contain " + expectedLength + " finite non-negative probabilities.");
    }
    const sum = values.reduce((total, value) => total + value, 0);
    if (!Number.isFinite(sum) || Math.abs(sum - 1) > 1e-8) {
        throw new Error(field + " must sum to 1.");
    }
}

function validateInput(input: CategoricalHMMInput): { stateCount: number; symbols: number[] } {
    if (!input || typeof input !== "object") throw new Error("Categorical HMM input is required.");
    assertIdentity(input.evaluationId, "evaluationId");
    assertIdentity(input.version, "version");
    if (!Array.isArray(input.observations) || input.observations.length === 0) {
        throw new Error("At least one categorical observation is required.");
    }
    const symbols = input.observations.map(symbolIndex);
    const parameters = input.parameters;
    if (!parameters || typeof parameters !== "object") throw new Error("Categorical HMM parameters are required.");
    const stateCount = parameters.initialProbabilities?.length;
    if (!Number.isSafeInteger(stateCount) || stateCount < 2) {
        throw new Error("Categorical HMM must define at least two hidden states.");
    }
    validateDistribution(parameters.initialProbabilities, stateCount, "Initial probabilities");
    if (!Array.isArray(parameters.transitionMatrix) || parameters.transitionMatrix.length !== stateCount) {
        throw new Error("Transition matrix must have one row per hidden state.");
    }
    parameters.transitionMatrix.forEach((row, index) =>
        validateDistribution(row, stateCount, "Transition matrix row " + index)
    );
    if (!Array.isArray(parameters.emissionMatrix) || parameters.emissionMatrix.length !== stateCount) {
        throw new Error("Emission matrix must have one row per hidden state.");
    }
    parameters.emissionMatrix.forEach((row, index) =>
        validateDistribution(row, CATEGORICAL_SYMBOL_COUNT, "Emission matrix row " + index)
    );
    return { stateCount, symbols };
}

interface ForwardBackward {
    readonly filtered: number[][];
    readonly posterior: number[][];
    readonly backward: number[][];
    readonly scales: number[];
    readonly logLikelihood: number;
}

function forwardBackward(input: CategoricalHMMInput, symbols: readonly number[], stateCount: number): ForwardBackward {
    const { initialProbabilities, transitionMatrix, emissionMatrix } = input.parameters;
    const length = symbols.length;
    const alpha = Array.from({ length }, () => new Array<number>(stateCount).fill(0));
    const filtered = Array.from({ length }, () => new Array<number>(stateCount).fill(0));
    const scales = new Array<number>(length).fill(0);

    for (let state = 0; state < stateCount; state += 1) {
        alpha[0][state] = initialProbabilities[state] * emissionMatrix[state][symbols[0]];
    }
    scales[0] = alpha[0].reduce((sum, value) => sum + value, 0);
    if (!(scales[0] > 0) || !Number.isFinite(scales[0])) {
        throw new Error("Categorical HMM initial observation has zero or invalid probability.");
    }
    alpha[0] = alpha[0].map(value => value / scales[0]);
    filtered[0] = [...alpha[0]];

    for (let time = 1; time < length; time += 1) {
        for (let target = 0; target < stateCount; target += 1) {
            let incoming = 0;
            for (let source = 0; source < stateCount; source += 1) {
                incoming += alpha[time - 1][source] * transitionMatrix[source][target];
            }
            alpha[time][target] = incoming * emissionMatrix[target][symbols[time]];
        }
        scales[time] = alpha[time].reduce((sum, value) => sum + value, 0);
        if (!(scales[time] > 0) || !Number.isFinite(scales[time])) {
            throw new Error("Categorical HMM forward probabilities could not be normalized at index " + time + ".");
        }
        alpha[time] = alpha[time].map(value => value / scales[time]);
        filtered[time] = [...alpha[time]];
    }

    const backward = Array.from({ length }, () => new Array<number>(stateCount).fill(1));
    for (let time = length - 2; time >= 0; time -= 1) {
        for (let source = 0; source < stateCount; source += 1) {
            let total = 0;
            for (let target = 0; target < stateCount; target += 1) {
                total += transitionMatrix[source][target]
                    * emissionMatrix[target][symbols[time + 1]]
                    * backward[time + 1][target];
            }
            backward[time][source] = total / scales[time + 1];
        }
    }

    const posterior = alpha.map((row, time) => {
        const weighted = row.map((value, state) => value * backward[time][state]);
        const total = weighted.reduce((sum, value) => sum + value, 0);
        if (!(total > 0) || !Number.isFinite(total)) {
            throw new Error("Categorical HMM posterior could not be normalized at index " + time + ".");
        }
        return weighted.map(value => value / total);
    });
    const logLikelihood = scales.reduce((sum, value) => sum + Math.log(value), 0);
    return { filtered, posterior, backward, scales, logLikelihood };
}

/** Forward-backward inference for one categorical tier/station sequence. */
export function inferCategoricalHMM(input: CategoricalHMMInput): CategoricalHMMInferenceResult {
    const { stateCount, symbols } = validateInput(input);
    const result = forwardBackward(input, symbols, stateCount);
    return {
        evaluationId: input.evaluationId,
        version: input.version,
        algorithm: CATEGORICAL_HMM_ALGORITHM,
        stateCount,
        observationCount: symbols.length,
        logLikelihood: result.logLikelihood,
        filteredProbabilities: result.filtered.map(row => [...row]),
        posteriorProbabilities: result.posterior.map(row => [...row])
    };
}

/** Viterbi decoding; exact score ties resolve to the lower state index. */
export function decodeCategoricalHMM(input: CategoricalHMMInput): CategoricalHMMDecodeResult {
    const { stateCount, symbols } = validateInput(input);
    const { initialProbabilities, transitionMatrix, emissionMatrix } = input.parameters;
    const length = symbols.length;
    const scores = Array.from({ length }, () => new Array<number>(stateCount).fill(Number.NEGATIVE_INFINITY));
    const backPointers = Array.from({ length }, () => new Array<number>(stateCount).fill(0));
    // Preserve structural zeros: a zero-probability transition/emission is impossible,
    // not a tiny positive probability that Viterbi may select.
    const logProbability = (value: number) => value === 0 ? Number.NEGATIVE_INFINITY : Math.log(value);

    for (let state = 0; state < stateCount; state += 1) {
        scores[0][state] = logProbability(initialProbabilities[state])
            + logProbability(emissionMatrix[state][symbols[0]]);
    }
    for (let time = 1; time < length; time += 1) {
        for (let target = 0; target < stateCount; target += 1) {
            let bestScore = Number.NEGATIVE_INFINITY;
            let bestPrevious = 0;
            for (let source = 0; source < stateCount; source += 1) {
                const candidate = scores[time - 1][source] + logProbability(transitionMatrix[source][target]);
                if (candidate > bestScore) {
                    bestScore = candidate;
                    bestPrevious = source;
                }
            }
            scores[time][target] = bestScore + logProbability(emissionMatrix[target][symbols[time]]);
            backPointers[time][target] = bestPrevious;
        }
    }

    let finalState = 0;
    for (let state = 1; state < stateCount; state += 1) {
        if (scores[length - 1][state] > scores[length - 1][finalState]) finalState = state;
    }
    if (scores[length - 1][finalState] === Number.NEGATIVE_INFINITY) {
        throw new Error("Categorical HMM observations have no valid hidden-state path under the supplied parameters.");
    }
    const statePath = new Array<number>(length);
    statePath[length - 1] = finalState;
    for (let time = length - 1; time > 0; time -= 1) {
        statePath[time - 1] = backPointers[time][statePath[time]];
    }
    return {
        evaluationId: input.evaluationId,
        version: input.version,
        algorithm: CATEGORICAL_HMM_ALGORITHM,
        stateCount,
        statePath,
        pathLogProbability: scores[length - 1][finalState]
    };
}
