import { describe, expect, it } from "vitest";
import {
    calculateExpectedFrequency
} from "./ExpectedFrequency";
import {
    calculateIndependentUniformCategoricalBaseline,
    calculateRegionalTwoDigitUniformBaseline,
    calculateUniformWithoutReplacementBaseline
} from "./ProbabilityBaseline";

describe("ExpectedFrequency", () => {
    it("computes a hand-calculated expected frequency from a one-trial categorical baseline", () => {
        const baseline = calculateIndependentUniformCategoricalBaseline({
            outcomeCount: 10,
            favorableOutcomeCount: 2,
            trialCount: 1
        });

        const result = calculateExpectedFrequency({
            baseline,
            trialCount: 20,
            observationUnit: "validated-draw"
        });

        expect(result).toEqual({
            methodId: "expected-frequency-v1",
            modelId: baseline.methodId,
            modelVersion: baseline.modelVersion,
            trialCount: 20,
            probability: 0.2,
            expectedValue: 4,
            observationUnit: "validated-draw"
        });
    });

    it("supports fractional expected values without rounding", () => {
        const baseline = calculateRegionalTwoDigitUniformBaseline({
            modelId: "regional-two-digit-uniform-marginal-v1",
            value: "07"
        });

        const result = calculateExpectedFrequency({
            baseline,
            trialCount: 25,
            observationUnit: "regional-draw-observation"
        });

        expect(result.expectedValue).toBe(0.25);
        expect(result.probability).toBe(0.01);
    });

    it("returns zero when probability is zero", () => {
        const baseline = calculateIndependentUniformCategoricalBaseline({
            outcomeCount: 10,
            favorableOutcomeCount: 1,
            trialCount: 1
        });
        const result = calculateExpectedFrequency({
            baseline: { ...baseline, eventProbability: 0 },
            trialCount: 50,
            observationUnit: "draw"
        });
        expect(result.expectedValue).toBe(0);
    });

    it("returns the trial count when probability is one", () => {
        const baseline = calculateIndependentUniformCategoricalBaseline({
            outcomeCount: 10,
            favorableOutcomeCount: 10,
            trialCount: 1
        });
        const result = calculateExpectedFrequency({
            baseline,
            trialCount: 7,
            observationUnit: "draw"
        });
        expect(result.expectedValue).toBe(7);
    });

    it("accepts an explicitly declared without-replacement marginal probability", () => {
        const baseline = calculateUniformWithoutReplacementBaseline({
            populationSize: 49,
            drawCount: 6
        });
        const result = calculateExpectedFrequency({
            baseline,
            trialCount: 49,
            observationUnit: "independent-population-sample"
        });
        expect(result.expectedValue).toBeCloseTo(6);
    });

    it("rejects a baseline probability aggregated over multiple trials", () => {
        const baseline = calculateIndependentUniformCategoricalBaseline({
            outcomeCount: 10,
            favorableOutcomeCount: 1,
            trialCount: 2
        });
        expect(() => calculateExpectedFrequency({
            baseline,
            trialCount: 20,
            observationUnit: "draw"
        })).toThrow(/single trial/i);
    });

    it.each([
        [0, "trialCount"],
        [-1, "trialCount"],
        [1.5, "trialCount"],
        [Number.NaN, "trialCount"],
        [Number.POSITIVE_INFINITY, "trialCount"],
        [Number.MAX_SAFE_INTEGER + 1, "trialCount"]
    ])("rejects invalid trial count %s", (trialCount) => {
        const baseline = calculateIndependentUniformCategoricalBaseline({
            outcomeCount: 10,
            favorableOutcomeCount: 1,
            trialCount: 1
        });
        expect(() => calculateExpectedFrequency({
            baseline,
            trialCount: trialCount as number,
            observationUnit: "draw"
        })).toThrow();
    });

    it.each([
        ["", "observationUnit"],
        ["   ", "observationUnit"]
    ])("rejects an empty observation unit", (observationUnit) => {
        const baseline = calculateIndependentUniformCategoricalBaseline({
            outcomeCount: 10,
            favorableOutcomeCount: 1,
            trialCount: 1
        });
        expect(() => calculateExpectedFrequency({
            baseline,
            trialCount: 10,
            observationUnit: observationUnit as string
        })).toThrow();
    });

    it("rejects non-finite or out-of-range baseline probabilities", () => {
        const baseline = calculateIndependentUniformCategoricalBaseline({
            outcomeCount: 10,
            favorableOutcomeCount: 1,
            trialCount: 1
        });
        for (const eventProbability of [Number.NaN, Number.POSITIVE_INFINITY, -0.1, 1.1]) {
            expect(() => calculateExpectedFrequency({
                baseline: { ...baseline, eventProbability },
                trialCount: 10,
                observationUnit: "draw"
            })).toThrow();
        }
    });

    it("does not mutate the supplied baseline", () => {
        const baseline = calculateIndependentUniformCategoricalBaseline({
            outcomeCount: 10,
            favorableOutcomeCount: 1,
            trialCount: 1
        });
        const before = structuredClone(baseline);
        calculateExpectedFrequency({
            baseline,
            trialCount: 10,
            observationUnit: "draw"
        });
        expect(baseline).toEqual(before);
    });
});
