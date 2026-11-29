export type WalkForwardMode = "expanding" | "rolling";

export interface WalkForwardObservation<TObservation> {
    readonly observedAt: string;
    readonly value: TObservation;
}

export interface WalkForwardEvaluationConfig {
    readonly evaluationId: string;
    readonly version: string;
    readonly mode: WalkForwardMode;
    readonly initialTrainingSize: number;
    readonly testWindowSize: number;
    readonly stepSize: number;
}

export interface WalkForwardEvaluationInput<TObservation, TModel> {
    readonly observations: readonly WalkForwardObservation<TObservation>[];
    readonly config: WalkForwardEvaluationConfig;
    readonly fit: (training: readonly WalkForwardObservation<TObservation>[]) => TModel;
    readonly evaluate: (
        model: TModel,
        test: readonly WalkForwardObservation<TObservation>[]
    ) => number;
}

export interface WalkForwardFoldResult {
    readonly foldIndex: number;
    readonly trainingStartInclusive: number;
    readonly trainingEndExclusive: number;
    readonly testStartInclusive: number;
    readonly testEndExclusive: number;
    readonly trainingCount: number;
    readonly testCount: number;
    readonly trainingStartAt: string;
    readonly trainingEndAt: string;
    readonly testStartAt: string;
    readonly testEndAt: string;
    readonly score: number;
}

export interface WalkForwardEvaluationResult {
    readonly evaluationId: string;
    readonly version: string;
    readonly mode: WalkForwardMode;
    readonly observationCount: number;
    readonly folds: readonly WalkForwardFoldResult[];
}

function assertNonBlank(value: unknown, field: string): asserts value is string {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(`Walk-forward ${field} must be a non-empty string.`);
    }
}

function assertPositiveInteger(value: unknown, field: string): asserts value is number {
    if (!Number.isInteger(value) || (value as number) < 1) {
        throw new Error(`Walk-forward ${field} must be a positive integer.`);
    }
}

function validateInput<TObservation, TModel>(
    input: WalkForwardEvaluationInput<TObservation, TModel>
): void {
    if (!input || typeof input !== "object") {
        throw new Error("Walk-forward input must be an object.");
    }

    const { config, observations, fit, evaluate } = input;
    if (!config || typeof config !== "object") {
        throw new Error("Walk-forward config must be an object.");
    }

    assertNonBlank(config.evaluationId, "evaluationId");
    assertNonBlank(config.version, "version");

    if (config.mode !== "expanding" && config.mode !== "rolling") {
        throw new Error('Walk-forward mode must be "expanding" or "rolling".');
    }

    assertPositiveInteger(config.initialTrainingSize, "initialTrainingSize");
    assertPositiveInteger(config.testWindowSize, "testWindowSize");
    assertPositiveInteger(config.stepSize, "stepSize");

    if (config.stepSize < config.testWindowSize) {
        throw new Error("Walk-forward stepSize must be greater than or equal to testWindowSize so holdout windows do not overlap.");
    }

    if (!Array.isArray(observations)) {
        throw new Error("Walk-forward observations must be an array.");
    }
    if (typeof fit !== "function" || typeof evaluate !== "function") {
        throw new Error("Walk-forward fit and evaluate callbacks must be functions.");
    }

    let previousTimestamp = Number.NEGATIVE_INFINITY;
    for (const [index, observation] of observations.entries()) {
        if (!observation || typeof observation !== "object") {
            throw new Error(`Walk-forward observation at index ${index} must be an object.`);
        }
        if (typeof observation.observedAt !== "string") {
            throw new Error(`Walk-forward observation at index ${index} must have a valid timestamp.`);
        }

        const timestamp = Date.parse(observation.observedAt);
        if (!Number.isFinite(timestamp)) {
            throw new Error(`Walk-forward observation at index ${index} must have a valid timestamp.`);
        }
        if (timestamp <= previousTimestamp) {
            throw new Error("Walk-forward observations must be in strictly ascending chronological order.");
        }
        previousTimestamp = timestamp;
    }

    if (observations.length < config.initialTrainingSize + config.testWindowSize) {
        throw new Error("Walk-forward schedule requires at least one complete test window after the initial training window.");
    }
}

/**
 * Evaluates fixed-size, non-overlapping holdout windows using chronological data only.
 * Expanding mode retains all history in each training fold; rolling mode retains the
 * most recent initialTrainingSize observations. Incomplete trailing holdouts are ignored.
 */
export function evaluateWalkForward<TObservation, TModel>(
    input: WalkForwardEvaluationInput<TObservation, TModel>
): WalkForwardEvaluationResult {
    validateInput(input);

    const { observations, config } = input;
    const folds: WalkForwardFoldResult[] = [];
    let testStart = config.initialTrainingSize;

    while (testStart + config.testWindowSize <= observations.length) {
        const trainingStart = config.mode === "expanding"
            ? 0
            : testStart - config.initialTrainingSize;
        const trainingEnd = testStart;
        const testEnd = testStart + config.testWindowSize;

        // Freeze defensive wrapper copies, not the caller's source array or records.
        const training = Object.freeze(
            observations.slice(trainingStart, trainingEnd).map(item => Object.freeze({ ...item }))
        );
        const test = Object.freeze(
            observations.slice(testStart, testEnd).map(item => Object.freeze({ ...item }))
        );

        const model = input.fit(training);
        const score = input.evaluate(model, test);
        if (!Number.isFinite(score)) {
            throw new Error(`Walk-forward fold ${folds.length} produced a non-finite evaluation score.`);
        }

        folds.push({
            foldIndex: folds.length,
            trainingStartInclusive: trainingStart,
            trainingEndExclusive: trainingEnd,
            testStartInclusive: testStart,
            testEndExclusive: testEnd,
            trainingCount: training.length,
            testCount: test.length,
            trainingStartAt: training[0].observedAt,
            trainingEndAt: training[training.length - 1].observedAt,
            testStartAt: test[0].observedAt,
            testEndAt: test[test.length - 1].observedAt,
            score
        });

        testStart += config.stepSize;
    }

    return {
        evaluationId: config.evaluationId,
        version: config.version,
        mode: config.mode,
        observationCount: observations.length,
        folds
    };
}
