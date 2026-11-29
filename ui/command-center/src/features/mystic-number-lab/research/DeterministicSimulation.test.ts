import { describe, expect, it } from "vitest";
import { simulateUniformCategorical } from "./DeterministicSimulation";

describe("DeterministicSimulation", () => {
    it("produces a stable versioned result for a fixed seed and model", () => {
        const result = simulateUniformCategorical({
            seed: 1,
            outcomeCount: 4,
            favorableOutcomeCount: 2,
            trialCount: 3,
            iterationCount: 5
        });

        expect(result).toEqual({
            algorithmId: "xoshiro128ss-splitmix32-v1",
            seed: 1,
            modelId: "uniform-categorical-independent-v1",
            modelVersion: 1,
            sampleSpaceSize: 4,
            favorableOutcomeCount: 2,
            trialCount: 3,
            iterationCount: 5,
            eventCount: 4,
            empiricalProbability: 0.8
        });
    });

    it("returns byte-for-byte equivalent serializable output for the same seed", () => {
        const input = {
            seed: 0xdeadbeef,
            outcomeCount: 100,
            favorableOutcomeCount: 1,
            trialCount: 20,
            iterationCount: 250
        };

        const first = simulateUniformCategorical(input);
        const second = simulateUniformCategorical(input);

        expect(JSON.stringify(first)).toBe(JSON.stringify(second));
    });

    it("uses the seed as an explicit deterministic input", () => {
        const base = {
            outcomeCount: 10,
            favorableOutcomeCount: 3,
            trialCount: 4,
            iterationCount: 100
        };

        expect(simulateUniformCategorical({ ...base, seed: 1 }).eventCount)
            .not.toBe(simulateUniformCategorical({ ...base, seed: 2 }).eventCount);
    });

    it("supports zero and certain event boundaries", () => {
        expect(simulateUniformCategorical({
            seed: 0,
            outcomeCount: 10,
            favorableOutcomeCount: 1,
            trialCount: 3,
            iterationCount: 10
        }).eventCount).toBeGreaterThanOrEqual(0);

        expect(simulateUniformCategorical({
            seed: 0,
            outcomeCount: 10,
            favorableOutcomeCount: 0,
            trialCount: 3,
            iterationCount: 10
        }).eventCount).toBe(0);

        expect(simulateUniformCategorical({
            seed: 0,
            outcomeCount: 10,
            favorableOutcomeCount: 10,
            trialCount: 3,
            iterationCount: 10
        }).eventCount).toBe(10);
    });

    it("keeps empirical probability within [0, 1]", () => {
        const result = simulateUniformCategorical({
            seed: 42,
            outcomeCount: 100,
            favorableOutcomeCount: 7,
            trialCount: 10,
            iterationCount: 1000
        });

        expect(result.empiricalProbability).toBeGreaterThanOrEqual(0);
        expect(result.empiricalProbability).toBeLessThanOrEqual(1);
    });

    it.each([-1, 1.5, 0x100000000, Number.NaN, Number.POSITIVE_INFINITY])(
        "rejects invalid seed %s",
        seed => {
            expect(() => simulateUniformCategorical({
                seed,
                outcomeCount: 10,
                favorableOutcomeCount: 1,
                trialCount: 1,
                iterationCount: 1
            })).toThrow();
        }
    );

    it.each([
        { outcomeCount: 0, favorableOutcomeCount: 1 },
        { outcomeCount: 10, favorableOutcomeCount: -1 },
        { outcomeCount: 10, favorableOutcomeCount: 11 },
        { outcomeCount: 10.5, favorableOutcomeCount: 1 },
        { outcomeCount: Number.MAX_SAFE_INTEGER + 1, favorableOutcomeCount: 1 }
    ])("rejects invalid categorical sample spaces: $outcomeCount/$favorableOutcomeCount", model => {
        expect(() => simulateUniformCategorical({
            seed: 1,
            ...model,
            trialCount: 1,
            iterationCount: 1
        })).toThrow();
    });

    it.each([
        { trialCount: 0, iterationCount: 1 },
        { trialCount: -1, iterationCount: 1 },
        { trialCount: 1.5, iterationCount: 1 },
        { trialCount: Number.MAX_SAFE_INTEGER + 1, iterationCount: 1 },
        { trialCount: 1, iterationCount: 0 },
        { trialCount: 1, iterationCount: -1 },
        { trialCount: 1, iterationCount: 1.5 },
        { trialCount: 1, iterationCount: Number.MAX_SAFE_INTEGER + 1 }
    ])("rejects invalid trial or iteration counts: $trialCount/$iterationCount", counts => {
        expect(() => simulateUniformCategorical({
            seed: 1,
            outcomeCount: 10,
            favorableOutcomeCount: 1,
            ...counts
        })).toThrow();
    });

    it("rejects a total draw count that exceeds the safe integer range", () => {
        expect(() => simulateUniformCategorical({
            seed: 1,
            outcomeCount: 10,
            favorableOutcomeCount: 1,
            trialCount: Number.MAX_SAFE_INTEGER,
            iterationCount: 2
        })).toThrow();
    });

    it("does not mutate the caller input", () => {
        const input = {
            seed: 123,
            outcomeCount: 20,
            favorableOutcomeCount: 2,
            trialCount: 5,
            iterationCount: 10
        };
        const snapshot = structuredClone(input);

        simulateUniformCategorical(input);

        expect(input).toEqual(snapshot);
    });
});
