export interface GaussianHMMParameters {
    readonly initialProbabilities: readonly number[];
    readonly transitionMatrix: readonly (readonly number[])[];
    readonly means: readonly number[];
    readonly variances: readonly number[];
}

export interface GaussianHMMInput {
    readonly evaluationId: string;
    readonly version: string;
    readonly observations: readonly number[];
    readonly parameters: GaussianHMMParameters;
}

export interface GaussianHMMInferenceResult {
    readonly evaluationId: string;
    readonly version: string;
    readonly stateCount: number;
    readonly logLikelihood: number;
    readonly filteredProbabilities: readonly (readonly number[])[];
    readonly posteriorProbabilities: readonly (readonly number[])[];
}

export interface GaussianHMMDecodeResult {
    readonly evaluationId: string;
    readonly version: string;
    readonly stateCount: number;
    readonly statePath: readonly number[];
    readonly pathLogProbability: number;
}

export interface GaussianHMMFitInput {
    readonly evaluationId: string;
    readonly version: string;
    readonly observations: readonly number[];
    readonly initialParameters: GaussianHMMParameters;
    readonly maxIterations?: number;
    readonly tolerance?: number;
}

export interface GaussianHMMFitResult {
    readonly evaluationId: string;
    readonly version: string;
    readonly parameters: GaussianHMMParameters;
    readonly initialLogLikelihood: number;
    readonly logLikelihood: number;
    readonly iterations: number;
    readonly converged: boolean;
    readonly limitations: readonly string[];
}

interface ForwardBackwardResult {
    readonly filtered: number[][];
    readonly posterior: number[][];
    readonly backward: number[][];
    readonly emissions: number[][];
    readonly scales: number[];
    readonly logLikelihood: number;
}

const VARIANCE_FLOOR = 1e-8;
const PROBABILITY_EPSILON = 1e-15;

function assertIdentity(value: unknown, field: string): asserts value is string {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(field + " must be a non-empty string.");
    }
}

function validateObservations(observations: readonly number[]): void {
    if (!Array.isArray(observations) || observations.length === 0) {
        throw new Error("At least one observation is required.");
    }
    observations.forEach((value, index) => {
        if (!Number.isFinite(value)) {
            throw new Error("Observation at index " + index + " must be finite.");
        }
    });
}

function validateParameters(parameters: GaussianHMMParameters): number {
    if (!parameters || typeof parameters !== "object") {
        throw new Error("HMM parameters must be an object.");
    }
    const count = parameters.means?.length;
    if (!Number.isInteger(count) || count < 2) {
        throw new Error("HMM must define at least two states.");
    }
    if (parameters.initialProbabilities?.length !== count
        || parameters.variances?.length !== count
        || parameters.transitionMatrix?.length !== count) {
        throw new Error("HMM state dimensions must agree across all parameter arrays.");
    }

    const validateDistribution = (values: readonly number[], label: string) => {
        if (values.some(value => !Number.isFinite(value) || value < 0)) {
            throw new Error(label + " must contain finite non-negative probabilities.");
        }
        const sum = values.reduce((total, value) => total + value, 0);
        if (Math.abs(sum - 1) > 1e-8) {
            throw new Error(label + " must sum to 1.");
        }
    };

    validateDistribution(parameters.initialProbabilities, "Initial probabilities");
    parameters.transitionMatrix.forEach((row, index) => {
        if (!Array.isArray(row) || row.length !== count) {
            throw new Error("Transition matrix row " + index + " has invalid state dimensions.");
        }
        validateDistribution(row, "Transition matrix row " + index);
    });
    parameters.means.forEach(value => {
        if (!Number.isFinite(value)) throw new Error("HMM means must be finite.");
    });
    parameters.variances.forEach(value => {
        if (!Number.isFinite(value) || value <= 0) {
            throw new Error("HMM variances must be finite and positive.");
        }
    });
    return count;
}

function validateInput(input: GaussianHMMInput): number {
    if (!input || typeof input !== "object") throw new Error("HMM input must be an object.");
    assertIdentity(input.evaluationId, "evaluationId");
    assertIdentity(input.version, "version");
    validateObservations(input.observations);
    return validateParameters(input.parameters);
}

function logGaussian(value: number, mean: number, variance: number): number {
    return -0.5 * (Math.log(2 * Math.PI * variance) + ((value - mean) ** 2) / variance);
}

function forwardBackward(input: GaussianHMMInput): ForwardBackwardResult {
    const { observations, parameters } = input;
    const stateCount = validateInput(input);
    const length = observations.length;
    const emissions = observations.map(value => {
        const logs = parameters.means.map((mean, state) =>
            logGaussian(value, mean, parameters.variances[state])
        );
        const offset = Math.max(...logs);
        return logs.map(logValue => Math.exp(logValue - offset));
    });
    const emissionOffsets = observations.map(value => {
        const logs = parameters.means.map((mean, state) =>
            logGaussian(value, mean, parameters.variances[state])
        );
        return Math.max(...logs);
    });

    const filtered = Array.from({ length }, () => new Array<number>(stateCount).fill(0));
    const scales = new Array<number>(length).fill(0);
    const alpha = Array.from({ length }, () => new Array<number>(stateCount).fill(0));

    for (let state = 0; state < stateCount; state += 1) {
        alpha[0][state] = parameters.initialProbabilities[state] * emissions[0][state];
    }
    scales[0] = alpha[0].reduce((sum, value) => sum + value, 0);
    if (!(scales[0] > 0) || !Number.isFinite(scales[0])) {
        throw new Error("HMM forward probabilities could not be normalized.");
    }
    alpha[0] = alpha[0].map(value => value / scales[0]);
    filtered[0] = [...alpha[0]];

    for (let time = 1; time < length; time += 1) {
        for (let target = 0; target < stateCount; target += 1) {
            let incoming = 0;
            for (let source = 0; source < stateCount; source += 1) {
                incoming += alpha[time - 1][source] * parameters.transitionMatrix[source][target];
            }
            alpha[time][target] = incoming * emissions[time][target];
        }
        scales[time] = alpha[time].reduce((sum, value) => sum + value, 0);
        if (!(scales[time] > 0) || !Number.isFinite(scales[time])) {
            throw new Error("HMM forward probabilities could not be normalized.");
        }
        alpha[time] = alpha[time].map(value => value / scales[time]);
        filtered[time] = [...alpha[time]];
    }

    const backward = Array.from({ length }, () => new Array<number>(stateCount).fill(1));
    for (let time = length - 2; time >= 0; time -= 1) {
        for (let source = 0; source < stateCount; source += 1) {
            let sum = 0;
            for (let target = 0; target < stateCount; target += 1) {
                sum += parameters.transitionMatrix[source][target]
                    * emissions[time + 1][target]
                    * backward[time + 1][target];
            }
            backward[time][source] = sum / scales[time + 1];
        }
    }

    const posterior = alpha.map((row, time) => {
        const weighted = row.map((value, state) => value * backward[time][state]);
        const total = weighted.reduce((sum, value) => sum + value, 0);
        return weighted.map(value => value / total);
    });
    const logLikelihood = scales.reduce((sum, value, time) =>
        sum + Math.log(value) + emissionOffsets[time], 0);

    return { filtered, posterior, backward, emissions, scales, logLikelihood };
}

export function inferGaussianHMM(input: GaussianHMMInput): GaussianHMMInferenceResult {
    const stateCount = validateInput(input);
    const result = forwardBackward(input);
    return {
        evaluationId: input.evaluationId,
        version: input.version,
        stateCount,
        logLikelihood: result.logLikelihood,
        filteredProbabilities: result.filtered.map(row => [...row]),
        posteriorProbabilities: result.posterior.map(row => [...row])
    };
}

export function decodeGaussianHMM(input: GaussianHMMInput): GaussianHMMDecodeResult {
    const stateCount = validateInput(input);
    const { observations, parameters } = input;
    const length = observations.length;
    const scores = Array.from({ length }, () => new Array<number>(stateCount).fill(Number.NEGATIVE_INFINITY));
    const backPointers = Array.from({ length }, () => new Array<number>(stateCount).fill(0));

    for (let state = 0; state < stateCount; state += 1) {
        scores[0][state] = Math.log(Math.max(parameters.initialProbabilities[state], PROBABILITY_EPSILON))
            + logGaussian(observations[0], parameters.means[state], parameters.variances[state]);
    }
    for (let time = 1; time < length; time += 1) {
        for (let target = 0; target < stateCount; target += 1) {
            let bestScore = Number.NEGATIVE_INFINITY;
            let bestPrevious = 0;
            for (let source = 0; source < stateCount; source += 1) {
                const candidate = scores[time - 1][source]
                    + Math.log(Math.max(parameters.transitionMatrix[source][target], PROBABILITY_EPSILON));
                if (candidate > bestScore) {
                    bestScore = candidate;
                    bestPrevious = source;
                }
            }
            scores[time][target] = bestScore
                + logGaussian(observations[time], parameters.means[target], parameters.variances[target]);
            backPointers[time][target] = bestPrevious;
        }
    }

    let finalState = 0;
    for (let state = 1; state < stateCount; state += 1) {
        if (scores[length - 1][state] > scores[length - 1][finalState]) finalState = state;
    }
    const statePath = new Array<number>(length);
    statePath[length - 1] = finalState;
    for (let time = length - 1; time > 0; time -= 1) {
        statePath[time - 1] = backPointers[time][statePath[time]];
    }
    return {
        evaluationId: input.evaluationId,
        version: input.version,
        stateCount,
        statePath,
        pathLogProbability: scores[length - 1][finalState]
    };
}

function cloneParameters(parameters: GaussianHMMParameters): GaussianHMMParameters {
    return {
        initialProbabilities: [...parameters.initialProbabilities],
        transitionMatrix: parameters.transitionMatrix.map(row => [...row]),
        means: [...parameters.means],
        variances: [...parameters.variances]
    };
}

export function fitGaussianHMM(input: GaussianHMMFitInput): GaussianHMMFitResult {
    if (!input || typeof input !== "object") throw new Error("HMM fit input must be an object.");
    assertIdentity(input.evaluationId, "evaluationId");
    assertIdentity(input.version, "version");
    validateObservations(input.observations);
    const stateCount = validateParameters(input.initialParameters);
    const maxIterations = input.maxIterations ?? 100;
    const tolerance = input.tolerance ?? 1e-6;
    if (!Number.isInteger(maxIterations) || maxIterations < 1) {
        throw new Error("maxIterations must be a positive integer.");
    }
    if (!Number.isFinite(tolerance) || tolerance <= 0) {
        throw new Error("tolerance must be finite and positive.");
    }

    const observations = [...input.observations];
    const modelInput = (parameters: GaussianHMMParameters): GaussianHMMInput => ({
        evaluationId: input.evaluationId,
        version: input.version,
        observations,
        parameters
    });
    let parameters = cloneParameters(input.initialParameters);
    let inference = forwardBackward(modelInput(parameters));
    const initialLogLikelihood = inference.logLikelihood;
    let iterations = 0;
    let converged = false;

    for (let iteration = 0; iteration < maxIterations; iteration += 1) {
        const gamma = inference.posterior;
        const nextInitial = [...gamma[0]];
        const transitionCounts = Array.from({ length: stateCount }, () =>
            new Array<number>(stateCount).fill(0)
        );

        for (let time = 0; time < observations.length - 1; time += 1) {
            let denominator = 0;
            const xi = Array.from({ length: stateCount }, () =>
                new Array<number>(stateCount).fill(0)
            );
            for (let source = 0; source < stateCount; source += 1) {
                for (let target = 0; target < stateCount; target += 1) {
                    const value = gamma[time][source]
                        * parameters.transitionMatrix[source][target]
                        * inference.emissions[time + 1][target]
                        * inference.backward[time + 1][target];
                    xi[source][target] = value;
                    denominator += value;
                }
            }
            if (denominator > 0) {
                for (let source = 0; source < stateCount; source += 1) {
                    for (let target = 0; target < stateCount; target += 1) {
                        transitionCounts[source][target] += xi[source][target] / denominator;
                    }
                }
            }
        }

        const nextTransition = transitionCounts.map((row, source) => {
            const total = row.reduce((sum, value) => sum + value, 0);
            return total > PROBABILITY_EPSILON
                ? row.map(value => value / total)
                : [...parameters.transitionMatrix[source]];
        });

        const nextMeans = [...parameters.means];
        const nextVariances = [...parameters.variances];
        for (let state = 0; state < stateCount; state += 1) {
            const occupancy = gamma.reduce((sum, row) => sum + row[state], 0);
            if (occupancy <= PROBABILITY_EPSILON) continue;
            const weightedMean = observations.reduce(
                (sum, value, time) => sum + gamma[time][state] * value, 0
            ) / occupancy;
            const weightedVariance = observations.reduce(
                (sum, value, time) => sum + gamma[time][state] * ((value - weightedMean) ** 2), 0
            ) / occupancy;
            nextMeans[state] = weightedMean;
            nextVariances[state] = Math.max(VARIANCE_FLOOR, weightedVariance);
        }

        const candidate: GaussianHMMParameters = {
            initialProbabilities: nextInitial,
            transitionMatrix: nextTransition,
            means: nextMeans,
            variances: nextVariances
        };
        const candidateInference = forwardBackward(modelInput(candidate));
        iterations = iteration + 1;

        // EM should not reduce likelihood; retain the last valid iterate if numerical
        // round-off or a degenerate component causes a small decrease.
        if (candidateInference.logLikelihood + 1e-8 < inference.logLikelihood) {
            converged = true;
            break;
        }

        const improvement = candidateInference.logLikelihood - inference.logLikelihood;
        parameters = candidate;
        inference = candidateInference;
        if (improvement <= tolerance) {
            converged = true;
            break;
        }
    }

    return {
        evaluationId: input.evaluationId,
        version: input.version,
        parameters,
        initialLogLikelihood,
        logLikelihood: inference.logLikelihood,
        iterations,
        converged,
        limitations: [
            "Hidden states are statistical latent components; their labels do not establish causal or economically meaningful regimes.",
            "Baum-Welch uses a local likelihood optimization and may converge to a local optimum; results can depend on initialization.",
            "A single Gaussian emission per state may be misspecified for heavy-tailed, skewed, or otherwise non-Gaussian observations.",
            "In-sample likelihood and inferred states do not establish predictive value; assess stability and performance on chronological held-out data.",
            "State labels are permutation-invariant and may switch across fits; align states before comparing parameter estimates.",
            "The model assumes a first-order homogeneous Markov transition process and conditionally independent observations given the latent states."
        ]
    };
}
