export interface ProbabilityBaselineResult {
    readonly methodId: string;
    readonly modelVersion: 1;
    readonly sampleSpaceSize: number;
    /** Number of independent trials; one for a single without-replacement draw event. */
    readonly trialCount: number;
    readonly eventProbability: number;
    readonly assumptions: readonly string[];
    readonly eventDescription: string;
    readonly limitations: readonly string[];
}

export interface IndependentUniformCategoricalBaselineInput {
    readonly outcomeCount: number;
    readonly favorableOutcomeCount: number;
    readonly trialCount: number;
}

export interface UniformWithoutReplacementBaselineInput {
    readonly populationSize: number;
    readonly drawCount: number;
}

export interface RegionalTwoDigitUniformBaselineInput {
    readonly modelId: "regional-two-digit-uniform-marginal-v1";
    /** Exact two-character digit string. Leading zeroes are significant. */
    readonly value: string;
}

function assertPositiveSafeInteger(value: number, name: string): void {
    if (!Number.isSafeInteger(value) || value <= 0) {
        throw new Error(name + " must be a positive safe integer.");
    }
}

function assertProbability(value: number): void {
    if (!Number.isFinite(value) || value < 0 || value > 1) {
        throw new Error("Calculated event probability must be finite and within [0, 1].");
    }
}

/**
 * Probability of observing at least one member of a declared favorable
 * categorical subset over independent, uniform, with-replacement trials.
 *
 * P(X >= 1) = 1 - (1 - favorableOutcomeCount / outcomeCount)^trialCount.
 * This model is never inferred from historical frequencies.
 */
export function calculateIndependentUniformCategoricalBaseline(
    input: IndependentUniformCategoricalBaselineInput
): ProbabilityBaselineResult {
    const { outcomeCount, favorableOutcomeCount, trialCount } = input;
    assertPositiveSafeInteger(outcomeCount, "outcomeCount");
    assertPositiveSafeInteger(favorableOutcomeCount, "favorableOutcomeCount");
    assertPositiveSafeInteger(trialCount, "trialCount");
    if (favorableOutcomeCount > outcomeCount) {
        throw new Error("favorableOutcomeCount cannot exceed outcomeCount.");
    }

    const singleTrialProbability = favorableOutcomeCount / outcomeCount;
    const eventProbability = singleTrialProbability === 1
        ? 1
        : -Math.expm1(trialCount * Math.log1p(-singleTrialProbability));
    assertProbability(eventProbability);

    return {
        methodId: "uniform-categorical-independent-v1",
        modelVersion: 1,
        sampleSpaceSize: outcomeCount,
        trialCount,
        eventProbability,
        assumptions: ["uniform-categorical-outcomes", "independent-trials"],
        eventDescription: "At least one trial produces an outcome in the declared favorable subset.",
        limitations: [
            "Assumes every categorical outcome is equally likely on every trial.",
            "Assumes trials are independent and use the same outcome distribution.",
            "Does not estimate or validate model assumptions from historical observations."
        ]
    };
}

/**
 * Inclusion probability for one specified member of a uniformly sampled
 * subset of size drawCount from a population of populationSize, without
 * replacement: P(member included) = drawCount / populationSize.
 */
export function calculateUniformWithoutReplacementBaseline(
    input: UniformWithoutReplacementBaselineInput
): ProbabilityBaselineResult {
    const { populationSize, drawCount } = input;
    assertPositiveSafeInteger(populationSize, "populationSize");
    assertPositiveSafeInteger(drawCount, "drawCount");
    if (drawCount > populationSize) {
        throw new Error("drawCount cannot exceed populationSize for sampling without replacement.");
    }

    const eventProbability = drawCount / populationSize;
    assertProbability(eventProbability);

    return {
        methodId: "uniform-without-replacement-v1",
        modelVersion: 1,
        sampleSpaceSize: populationSize,
        trialCount: 1,
        eventProbability,
        assumptions: ["uniform-selection", "without-replacement", "one-specified-outcome"],
        eventDescription: "The one specified population member is included in a uniformly selected subset.",
        limitations: [
            "Assumes every subset of drawCount distinct population members is equally likely.",
            "Describes inclusion of one specified member, not the probability of any arbitrary multi-member event.",
            "Does not infer population size or selection mechanics from historical observations."
        ]
    };
}

/**
 * Explicit marginal baseline for one exact two-digit regional value.
 * This function requires the caller to select the named 100-outcome uniform
 * model; it does not infer equiprobability from the value's digit width.
 */
export function calculateRegionalTwoDigitUniformBaseline(
    input: RegionalTwoDigitUniformBaselineInput
): ProbabilityBaselineResult {
    if (input.modelId !== "regional-two-digit-uniform-marginal-v1") {
        throw new Error("An explicit supported regional two-digit uniform model must be selected.");
    }
    if (typeof input.value !== "string" || !/^\d{2}$/.test(input.value)) {
        throw new Error("Regional two-digit value must be an exact two-character digit string.");
    }

    const sampleSpaceSize = 100;
    const eventProbability = 1 / sampleSpaceSize;
    assertProbability(eventProbability);

    return {
        methodId: "regional-two-digit-uniform-marginal-v1",
        modelVersion: 1,
        sampleSpaceSize,
        trialCount: 1,
        eventProbability,
        assumptions: ["explicit-uniform-100-outcome-marginal-model"],
        eventDescription: "One draw produces the exact two-digit value " + input.value + ".",
        limitations: [
            "The 00–99 outcomes are assumed uniformly distributed only because the caller explicitly selected this model.",
            "This is a marginal single-observation baseline; it does not assume independence across prize rows, tiers, stations or draws.",
            "Historical frequencies do not establish or validate equiprobability."
        ]
    };
}
