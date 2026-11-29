import { describe, expect, it } from "vitest";
import {
    calculateIndependentUniformCategoricalBaseline,
    calculateUniformWithoutReplacementBaseline,
    calculateRegionalTwoDigitUniformBaseline
} from "./ProbabilityBaseline";

describe("ProbabilityBaseline", () => {
    describe("independent uniform categorical trials", () => {
        it("calculates the probability of at least one favorable outcome across independent trials", () => {
            const result = calculateIndependentUniformCategoricalBaseline({
                outcomeCount: 10,
                favorableOutcomeCount: 1,
                trialCount: 2
            });

            expect(result).toMatchObject({
                methodId: "uniform-categorical-independent-v1",
                modelVersion: 1,
                sampleSpaceSize: 10,
                trialCount: 2,
                eventProbability: 0.19,
                assumptions: ["uniform-categorical-outcomes", "independent-trials"]
            });
        });

        it("supports multiple favorable outcomes and exact probability boundaries", () => {
            expect(calculateIndependentUniformCategoricalBaseline({
                outcomeCount: 10,
                favorableOutcomeCount: 3,
                trialCount: 1
            }).eventProbability).toBeCloseTo(0.3, 14);

            expect(calculateIndependentUniformCategoricalBaseline({
                outcomeCount: 10,
                favorableOutcomeCount: 10,
                trialCount: 4
            }).eventProbability).toBe(1);
        });

        it("uses numerically stable accumulation for a large trial count", () => {
            const result = calculateIndependentUniformCategoricalBaseline({
                outcomeCount: 100,
                favorableOutcomeCount: 1,
                trialCount: Number.MAX_SAFE_INTEGER
            });

            expect(Number.isFinite(result.eventProbability)).toBe(true);
            expect(result.eventProbability).toBeGreaterThan(0.999999999999);
            expect(result.eventProbability).toBeLessThanOrEqual(1);
        });

        it.each([
            { outcomeCount: 0, favorableOutcomeCount: 1, trialCount: 1 },
            { outcomeCount: 10, favorableOutcomeCount: 0, trialCount: 1 },
            { outcomeCount: 10, favorableOutcomeCount: 11, trialCount: 1 },
            { outcomeCount: 10, favorableOutcomeCount: 1, trialCount: 0 },
            { outcomeCount: 10.5, favorableOutcomeCount: 1, trialCount: 1 },
            { outcomeCount: Number.MAX_SAFE_INTEGER + 1, favorableOutcomeCount: 1, trialCount: 1 }
        ])("rejects invalid model parameters: $outcomeCount/$favorableOutcomeCount/$trialCount", input => {
            expect(() => calculateIndependentUniformCategoricalBaseline(input)).toThrow();
        });
    });

    describe("uniform sampling without replacement", () => {
        it("calculates inclusion probability for one specified population member", () => {
            const result = calculateUniformWithoutReplacementBaseline({
                populationSize: 49,
                drawCount: 6
            });

            expect(result).toMatchObject({
                methodId: "uniform-without-replacement-v1",
                modelVersion: 1,
                sampleSpaceSize: 49,
                trialCount: 1,
                eventProbability: 6 / 49,
                assumptions: ["uniform-selection", "without-replacement", "one-specified-outcome"]
            });
        });

        it("supports boundary probabilities without rounding", () => {
            expect(calculateUniformWithoutReplacementBaseline({
                populationSize: 49,
                drawCount: 1
            }).eventProbability).toBe(1 / 49);

            expect(calculateUniformWithoutReplacementBaseline({
                populationSize: 49,
                drawCount: 49
            }).eventProbability).toBe(1);
        });

        it.each([
            { populationSize: 0, drawCount: 1 },
            { populationSize: 49, drawCount: 0 },
            { populationSize: 49, drawCount: 50 },
            { populationSize: 49.5, drawCount: 6 },
            { populationSize: Number.MAX_SAFE_INTEGER + 1, drawCount: 1 }
        ])("rejects invalid population/draw counts: $populationSize/$drawCount", input => {
            expect(() => calculateUniformWithoutReplacementBaseline(input)).toThrow();
        });
    });

    describe("regional two-digit marginal model", () => {
        it("returns 1/100 only when the explicit uniform 100-outcome model is selected", () => {
            const result = calculateRegionalTwoDigitUniformBaseline({
                modelId: "regional-two-digit-uniform-marginal-v1",
                value: "07"
            });

            expect(result).toMatchObject({
                methodId: "regional-two-digit-uniform-marginal-v1",
                modelVersion: 1,
                sampleSpaceSize: 100,
                trialCount: 1,
                eventProbability: 0.01,
                assumptions: ["explicit-uniform-100-outcome-marginal-model"]
            });
            expect(result.eventDescription).toContain("07");
        });

        it.each(["7", "007", "A7", " 7", "100", ""])("rejects a non-two-digit value: %j", value => {
            expect(() => calculateRegionalTwoDigitUniformBaseline({
                modelId: "regional-two-digit-uniform-marginal-v1",
                value
            })).toThrow();
        });

        it("rejects an implicit or unsupported regional model selection", () => {
            expect(() => calculateRegionalTwoDigitUniformBaseline({
                modelId: "historical-frequency",
                value: "07"
            } as never)).toThrow();
        });
    });

    it("does not mutate caller inputs", () => {
        const independentInput = { outcomeCount: 10, favorableOutcomeCount: 2, trialCount: 3 };
        const withoutReplacementInput = { populationSize: 49, drawCount: 6 };
        const regionalInput = {
            modelId: "regional-two-digit-uniform-marginal-v1" as const,
            value: "07"
        };
        const snapshots = [
            structuredClone(independentInput),
            structuredClone(withoutReplacementInput),
            structuredClone(regionalInput)
        ];

        calculateIndependentUniformCategoricalBaseline(independentInput);
        calculateUniformWithoutReplacementBaseline(withoutReplacementInput);
        calculateRegionalTwoDigitUniformBaseline(regionalInput);

        expect(independentInput).toEqual(snapshots[0]);
        expect(withoutReplacementInput).toEqual(snapshots[1]);
        expect(regionalInput).toEqual(snapshots[2]);
    });
});
