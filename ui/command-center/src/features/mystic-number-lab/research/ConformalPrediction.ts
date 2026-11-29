export type ConformalExchangeability = "assumed" | "not-assumed";

export interface ConformalCalibrationInput {
    readonly evaluationId: string;
    readonly version: string;
    readonly alpha: number;
    readonly calibrationScores: readonly number[];
    readonly exchangeability: ConformalExchangeability;
}

export interface ConformalCalibrationResult {
    readonly evaluationId: string;
    readonly version: string;
    readonly alpha: number;
    readonly calibrationCount: number;
    readonly quantileRank: number;
    readonly threshold: number | null;
    readonly status: "calibrated" | "insufficient-calibration-resolution";
    readonly exchangeability: ConformalExchangeability;
    readonly coverageClaim: "marginal-under-exchangeability" | "no-formal-coverage-claim";
    readonly warning: string | null;
}

export interface ConformalCandidate {
    readonly candidateId: string;
    readonly label: string;
    readonly nonconformityScore: number;
}

export interface ConformalPredictionSetInput {
    readonly calibration: ConformalCalibrationResult;
    readonly candidates: readonly ConformalCandidate[];
}

export interface ConformalPredictionSetResult {
    readonly selectedCandidates: readonly ConformalCandidate[];
    readonly candidateCount: number;
    readonly setSize: number;
    readonly threshold: number | null;
    readonly coverageClaim: ConformalCalibrationResult["coverageClaim"];
}

export interface ConformalPredictionInterval {
    readonly prediction: number;
    readonly lowerBound: number | null;
    readonly upperBound: number | null;
    readonly radius: number | null;
}

export interface ConformalIntervalInput {
    readonly prediction: number;
    readonly calibration: ConformalCalibrationResult;
}

export interface ConformalSetCoverageRecord<TLabel> {
    readonly actual: TLabel;
    readonly predictionSet: readonly TLabel[];
}

export interface ConformalSetCoverageResult {
    readonly evaluationCount: number;
    readonly coveredCount: number;
    readonly coverageRate: number;
    readonly averageSetSize: number;
    readonly minimumSetSize: number;
    readonly maximumSetSize: number;
}

export interface ConformalIntervalCoverageRecord {
    readonly actual: number;
    readonly lowerBound: number | null;
    readonly upperBound: number | null;
}

export interface ConformalIntervalCoverageResult {
    readonly evaluationCount: number;
    readonly coveredCount: number;
    readonly coverageRate: number;
    readonly meanWidth: number | null;
    readonly finiteWidthCount: number;
}

function assertNonBlank(value: unknown, field: string): asserts value is string {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(`${field} must be a non-empty string.`);
    }
}

function assertFinite(value: unknown, field: string): asserts value is number {
    if (typeof value !== "number" || !Number.isFinite(value)) {
        throw new Error(`${field} must be finite.`);
    }
}

function validateCalibration(calibration: ConformalCalibrationResult): void {
    if (!calibration || typeof calibration !== "object"
        || !Number.isFinite(calibration.alpha) || calibration.alpha <= 0 || calibration.alpha >= 1
        || !Number.isSafeInteger(calibration.calibrationCount) || calibration.calibrationCount < 1
        || !Number.isSafeInteger(calibration.quantileRank) || calibration.quantileRank < 1
        || (calibration.threshold !== null &&
            (typeof calibration.threshold !== "number" || !Number.isFinite(calibration.threshold)))) {
        throw new Error("A valid conformal calibration result is required.");
    }
}

/**
 * Split conformal calibration using the finite-sample corrected order statistic.
 * If ceil((n + 1) * (1 - alpha)) exceeds n, the threshold is +infinity,
 * represented as null so downstream predictions remain conservatively unbounded.
 */
export function calibrateConformalPredictor(
    input: ConformalCalibrationInput
): ConformalCalibrationResult {
    if (!input || typeof input !== "object") {
        throw new Error("A conformal calibration input is required.");
    }
    assertNonBlank(input.evaluationId, "evaluationId");
    assertNonBlank(input.version, "version");
    if (!Number.isFinite(input.alpha) || input.alpha <= 0 || input.alpha >= 1) {
        throw new Error("alpha must be strictly between 0 and 1.");
    }
    if (input.exchangeability !== "assumed" && input.exchangeability !== "not-assumed") {
        throw new Error("exchangeability must be assumed or not-assumed.");
    }
    if (!Array.isArray(input.calibrationScores) || input.calibrationScores.length === 0) {
        throw new Error("At least one calibration score is required.");
    }
    input.calibrationScores.forEach((score, index) => {
        assertFinite(score, `calibrationScores[${index}]`);
        if (score < 0) {
            throw new Error(`calibrationScores[${index}] must be non-negative.`);
        }
    });

    const sorted = input.calibrationScores.slice().sort((left, right) => left - right);
    const quantileRank = Math.ceil((sorted.length + 1) * (1 - input.alpha));
    const threshold = quantileRank > sorted.length ? null : sorted[quantileRank - 1];
    const exchangeabilityAssumed = input.exchangeability === "assumed";

    return {
        evaluationId: input.evaluationId,
        version: input.version,
        alpha: input.alpha,
        calibrationCount: sorted.length,
        quantileRank,
        threshold,
        status: threshold === null ? "insufficient-calibration-resolution" : "calibrated",
        exchangeability: input.exchangeability,
        coverageClaim: exchangeabilityAssumed
            ? "marginal-under-exchangeability"
            : "no-formal-coverage-claim",
        warning: exchangeabilityAssumed
            ? null
            : "Exchangeability is not assumed; time-series dependence or distribution shift can invalidate the usual marginal coverage guarantee."
    };
}

/** Selects candidates whose nonconformity scores do not exceed the calibration threshold. */
export function createConformalPredictionSet(
    input: ConformalPredictionSetInput
): ConformalPredictionSetResult {
    if (!input || !Array.isArray(input.candidates)) {
        throw new Error("Candidates must be supplied as an array.");
    }
    validateCalibration(input.calibration);
    const seen = new Set<string>();
    input.candidates.forEach((candidate, index) => {
        if (!candidate || typeof candidate !== "object") {
            throw new Error(`Candidate at index ${index} must be an object.`);
        }
        assertNonBlank(candidate.candidateId, `candidateId at index ${index}`);
        assertNonBlank(candidate.label, `label at index ${index}`);
        if (seen.has(candidate.candidateId)) {
            throw new Error("Candidate ids must be unique.");
        }
        seen.add(candidate.candidateId);
        assertFinite(candidate.nonconformityScore, `candidate score at index ${index}`);
        if (candidate.nonconformityScore < 0) {
            throw new Error("Candidate nonconformity scores must be non-negative.");
        }
    });

    const selectedCandidates = input.calibration.threshold === null
        ? input.candidates.slice()
        : input.candidates.filter(candidate =>
            candidate.nonconformityScore <= input.calibration.threshold!
        );
    return {
        selectedCandidates,
        candidateCount: input.candidates.length,
        setSize: selectedCandidates.length,
        threshold: input.calibration.threshold,
        coverageClaim: input.calibration.coverageClaim
    };
}

/** Builds a symmetric interval; null bounds represent an unbounded interval. */
export function createConformalPredictionInterval(
    input: ConformalIntervalInput
): ConformalPredictionInterval {
    assertFinite(input?.prediction, "prediction");
    validateCalibration(input.calibration);
    if (input.calibration.threshold === null) {
        return { prediction: input.prediction, lowerBound: null, upperBound: null, radius: null };
    }
    return {
        prediction: input.prediction,
        lowerBound: input.prediction - input.calibration.threshold,
        upperBound: input.prediction + input.calibration.threshold,
        radius: input.calibration.threshold
    };
}

/** Empirical held-out set coverage and set-size diagnostics. */
export function evaluateConformalSetCoverage<TLabel>(
    records: readonly ConformalSetCoverageRecord<TLabel>[]
): ConformalSetCoverageResult {
    if (!Array.isArray(records) || records.length === 0) {
        throw new Error("At least one out-of-sample set coverage record is required.");
    }
    let coveredCount = 0;
    let totalSize = 0;
    let minimumSetSize = Number.POSITIVE_INFINITY;
    let maximumSetSize = 0;
    records.forEach((record, index) => {
        if (!record || !Array.isArray(record.predictionSet)) {
            throw new Error(`predictionSet at index ${index} must be an array.`);
        }
        if (record.predictionSet.some(label => Object.is(label, record.actual))) coveredCount += 1;
        const size = record.predictionSet.length;
        totalSize += size;
        minimumSetSize = Math.min(minimumSetSize, size);
        maximumSetSize = Math.max(maximumSetSize, size);
    });
    return {
        evaluationCount: records.length,
        coveredCount,
        coverageRate: coveredCount / records.length,
        averageSetSize: totalSize / records.length,
        minimumSetSize,
        maximumSetSize
    };
}

/**
 * An unbounded interval is counted as covering its observation. Mean width is
 * null if any interval is unbounded; finiteWidthCount reports bounded intervals.
 */
export function evaluateConformalIntervalCoverage(
    records: readonly ConformalIntervalCoverageRecord[]
): ConformalIntervalCoverageResult {
    if (!Array.isArray(records) || records.length === 0) {
        throw new Error("At least one out-of-sample interval coverage record is required.");
    }
    let coveredCount = 0;
    let totalWidth = 0;
    let finiteWidthCount = 0;
    let hasUnboundedInterval = false;

    records.forEach((record, index) => {
        if (!record || typeof record !== "object") {
            throw new Error(`Interval record at index ${index} must be an object.`);
        }
        assertFinite(record.actual, `actual at index ${index}`);
        const lower = record.lowerBound;
        const upper = record.upperBound;
        if ((lower === null) !== (upper === null)) {
            throw new Error("lowerBound and upperBound must both be finite or both be null.");
        }
        if (lower === null || upper === null) {
            hasUnboundedInterval = true;
            coveredCount += 1;
            return;
        }
        assertFinite(lower, `lowerBound at index ${index}`);
        assertFinite(upper, `upperBound at index ${index}`);
        if (lower > upper) {
            throw new Error("lowerBound must not exceed upperBound.");
        }
        if (record.actual >= lower && record.actual <= upper) coveredCount += 1;
        totalWidth += upper - lower;
        finiteWidthCount += 1;
    });

    return {
        evaluationCount: records.length,
        coveredCount,
        coverageRate: coveredCount / records.length,
        meanWidth: hasUnboundedInterval ? null : totalWidth / records.length,
        finiteWidthCount
    };
}
