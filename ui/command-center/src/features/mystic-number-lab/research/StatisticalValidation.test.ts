import { describe, expect, it } from "vitest";
import {
    correctPValueMultiplicity,
    evaluateEmpiricalNullTest
} from "./StatisticalValidation";

describe("StatisticalValidation", () => {
    describe("evaluateEmpiricalNullTest", () => {
        const base = {
            observedStatistic: 5,
            surrogateStatistics: [1, 2, 3, 4, 5, 6, 7, 8, 9],
            alternative: "greater" as const,
            nullModelId: "iid-symbol-permutation",
            nullModelVersion: "1.0.0",
            statisticId: "symbolic-entropy",
            statisticVersion: "1.0.0"
        };

        it("uses the finite-simulation correction and includes ties in the declared upper tail", () => {
            const result = evaluateEmpiricalNullTest(base);

            expect(result.validSurrogateCount).toBe(9);
            expect(result.exceedanceCount).toBe(5);
            expect(result.pValue).toBe(0.6);
            expect(result.minimumAttainablePValue).toBe(0.1);
            expect(result.alternative).toBe("greater");
        });

        it("evaluates the lower tail inclusively", () => {
            const result = evaluateEmpiricalNullTest({
                ...base,
                alternative: "less"
            });

            expect(result.exceedanceCount).toBe(5);
            expect(result.pValue).toBe(0.6);
        });

        it("uses twice the smaller inclusive tail for the declared two-sided convention", () => {
            const result = evaluateEmpiricalNullTest({
                ...base,
                alternative: "two-sided"
            });

            expect(result.exceedanceCount).toBe(5);
            expect(result.pValue).toBe(1);
        });

        it("reports null center, sample spread, effect and Monte Carlo standard error", () => {
            const result = evaluateEmpiricalNullTest(base);

            expect(result.nullMean).toBe(5);
            expect(result.nullStandardDeviation).toBeCloseTo(Math.sqrt(7.5));
            expect(result.effect).toBe(0);
            expect(result.monteCarloStandardError).toBeCloseTo(Math.sqrt(0.6 * 0.4 / 10));
            expect(result.standardizedEffect).toBe(0);
        });

        it("does not fabricate a standardized effect when the null spread is zero", () => {
            const result = evaluateEmpiricalNullTest({
                ...base,
                observedStatistic: 3,
                surrogateStatistics: [2, 2, 2, 2]
            });

            expect(result.nullStandardDeviation).toBe(0);
            expect(result.effect).toBe(1);
            expect(result.standardizedEffect).toBeNull();
        });

        it("preserves null and statistic provenance", () => {
            const result = evaluateEmpiricalNullTest(base);

            expect(result.nullModel).toEqual({
                id: "iid-symbol-permutation",
                version: "1.0.0"
            });
            expect(result.statistic).toEqual({
                id: "symbolic-entropy",
                version: "1.0.0"
            });
        });

        it("rejects an empty surrogate sample", () => {
            expect(() => evaluateEmpiricalNullTest({
                ...base,
                surrogateStatistics: []
            })).toThrow(/at least one valid surrogate/i);
        });

        it("rejects non-finite observed or surrogate statistics", () => {
            expect(() => evaluateEmpiricalNullTest({
                ...base,
                observedStatistic: Number.NaN
            })).toThrow(/finite/i);
            expect(() => evaluateEmpiricalNullTest({
                ...base,
                surrogateStatistics: [1, Number.POSITIVE_INFINITY]
            })).toThrow(/finite/i);
        });

        it("rejects missing method provenance and invalid alternatives", () => {
            expect(() => evaluateEmpiricalNullTest({
                ...base,
                nullModelId: " "
            })).toThrow(/nullModelId/i);
            expect(() => evaluateEmpiricalNullTest({
                ...base,
                alternative: "automatic" as "greater"
            })).toThrow(/alternative/i);
        });

        it("does not mutate the supplied surrogate statistics", () => {
            const values = [3, 1, 2];
            const before = [...values];

            evaluateEmpiricalNullTest({
                ...base,
                surrogateStatistics: values
            });

            expect(values).toEqual(before);
        });
    });

    describe("correctPValueMultiplicity", () => {
        const family = [
            { testId: "a", pValue: 0.01 },
            { testId: "b", pValue: 0.04 },
            { testId: "c", pValue: 0.03 },
            { testId: "d", pValue: 0.20 }
        ];

        it("applies Holm step-down adjusted p-values and preserves input order", () => {
            const result = correctPValueMultiplicity(family, {
                method: "holm",
                alpha: 0.05,
                familyId: "primary-family"
            });

            expect(result.map(item => item.testId)).toEqual(["a", "b", "c", "d"]);
            expect(result.map(item => item.adjustedPValue)).toEqual([0.04, 0.09, 0.09, 0.2]);
            expect(result.map(item => item.rejectNull)).toEqual([true, false, false, false]);
        });

        it("applies Benjamini-Hochberg adjusted p-values monotonically", () => {
            const result = correctPValueMultiplicity(family, {
                method: "benjamini-hochberg",
                alpha: 0.05,
                familyId: "exploratory-family"
            });

            expect(result.map(item => item.adjustedPValue)).toEqual([
                0.04,
                0.05333333333333334,
                0.05333333333333334,
                0.2
            ]);
            expect(result.map(item => item.rejectNull)).toEqual([true, false, false, false]);
        });

        it("handles tied p-values deterministically", () => {
            const result = correctPValueMultiplicity([
                { testId: "x", pValue: 0.02 },
                { testId: "y", pValue: 0.02 },
                { testId: "z", pValue: 0.5 }
            ], {
                method: "holm",
                alpha: 0.05,
                familyId: "ties"
            });

            expect(result.map(item => item.adjustedPValue)).toEqual([0.06, 0.06, 0.5]);
        });

        it("supports an empty family without inventing results", () => {
            expect(correctPValueMultiplicity([], {
                method: "holm",
                alpha: 0.05,
                familyId: "empty"
            })).toEqual([]);
        });

        it("rejects duplicate IDs, invalid p-values, alpha and family metadata", () => {
            const options = {
                method: "holm" as const,
                alpha: 0.05,
                familyId: "family"
            };

            expect(() => correctPValueMultiplicity([
                { testId: "same", pValue: 0.01 },
                { testId: "same", pValue: 0.02 }
            ], options)).toThrow(/unique/i);
            expect(() => correctPValueMultiplicity([
                { testId: "bad", pValue: 1.1 }
            ], options)).toThrow(/between 0 and 1/i);
            expect(() => correctPValueMultiplicity(family, {
                ...options,
                alpha: 1
            })).toThrow(/alpha/i);
            expect(() => correctPValueMultiplicity(family, {
                ...options,
                familyId: " "
            })).toThrow(/familyId/i);
        });

        it("rejects unsupported correction methods", () => {
            expect(() => correctPValueMultiplicity(family, {
                method: "bonferroni" as "holm",
                alpha: 0.05,
                familyId: "family"
            })).toThrow(/method/i);
        });
    });
});
