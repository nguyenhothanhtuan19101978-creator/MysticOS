import type { ProbabilityBaselineResult } from "./ProbabilityBaseline";

export interface ExpectedFrequencyInput {
    /** A baseline describing the event probability for exactly one trial. */
    readonly baseline: ProbabilityBaselineResult;
    /** Number of compatible observations/trials over which the expectation is computed. */
    readonly trialCount: number;
    /** Explicit domain-specific unit represented by one trial. */
    readonly observationUnit: string;
}

export interface ExpectedFrequencyResult {
    readonly methodId: "expected-frequency-v1";
    readonly modelId: string;
    readonly modelVersion: number;
    readonly trialCount: number;
    readonly probability: number;
    readonly expectedValue: number;
    readonly observationUnit: string;
}

/**
 * Computes E[X] = n × p for a declared event probability p per compatible
 * trial. The supplied baseline must describe one trial, not a probability
 * already aggregated over multiple trials.
 *
 * The caller is responsible for ensuring that the declared observation unit
 * matches the probability model's trial definition.
 */
export function calculateExpectedFrequency(
    input: ExpectedFrequencyInput
): ExpectedFrequencyResult {
    const { baseline, trialCount, observationUnit } = input;

    if (!baseline || typeof baseline !== "object") {
        throw new Error("A supported probability baseline is required.");
    }
    if (baseline.trialCount !== 1) {
        throw new Error("Expected frequency requires a baseline probability for a single trial.");
    }
    if (!Number.isSafeInteger(trialCount) || trialCount <= 0) {
        throw new Error("trialCount must be a positive safe integer.");
    }
    if (typeof observationUnit !== "string" || observationUnit.trim().length === 0) {
        throw new Error("observationUnit must be a non-empty string.");
    }
    if (typeof baseline.methodId !== "string" || baseline.methodId.trim().length === 0) {
        throw new Error("Baseline methodId must be a non-empty string.");
    }
    if (!Number.isSafeInteger(baseline.modelVersion) || baseline.modelVersion <= 0) {
        throw new Error("Baseline modelVersion must be a positive safe integer.");
    }
    if (!Number.isSafeInteger(baseline.sampleSpaceSize) || baseline.sampleSpaceSize <= 0) {
        throw new Error("Baseline sampleSpaceSize must be a positive safe integer.");
    }

    const probability = baseline.eventProbability;
    if (!Number.isFinite(probability) || probability < 0 || probability > 1) {
        throw new Error("Baseline eventProbability must be finite and within [0, 1].");
    }

    const expectedValue = trialCount * probability;
    if (!Number.isFinite(expectedValue)) {
        throw new Error("Expected frequency calculation overflowed the finite numeric range.");
    }

    return {
        methodId: "expected-frequency-v1",
        modelId: baseline.methodId,
        modelVersion: baseline.modelVersion,
        trialCount,
        probability,
        expectedValue,
        observationUnit: observationUnit.trim()
    };
}
