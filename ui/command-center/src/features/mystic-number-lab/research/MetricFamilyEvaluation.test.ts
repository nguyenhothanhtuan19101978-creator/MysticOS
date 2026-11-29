import { describe, expect, it, vi } from "vitest";
import {
    evaluateMetricFamily,
    type MetricFamilyEvaluationInput
} from "./MetricFamilyEvaluation";
import type { MetricAdapter, SurrogateMetricTestInput } from "./MetricEvaluation";

const nullModel = { id: "iid-categorical-permutation", version: "1.0.0" };

function makeInput(
    observed: readonly number[],
    replicates: readonly (readonly number[])[],
    metricId: string
): SurrogateMetricTestInput<number> {
    const metric: MetricAdapter<number> = {
        id: metricId,
        version: "1.0.0",
        seamHandling: "seam-agnostic",
        evaluate: values => values.reduce((sum, value) => sum + value, 0)
    };

    return {
        observations: observed,
        surrogateReplicates: replicates,
        metric,
        alternative: "greater",
        nullModel
    };
}

describe("MetricFamilyEvaluation", () => {
    const family: MetricFamilyEvaluationInput<number> = {
        family: [
            {
                testId: "test-a",
                input: makeInput([2], [[2], [1], [0]], "metric-a")
            },
            {
                testId: "test-b",
                input: makeInput([3], [[1], [1], [1]], "metric-b")
            }
        ],
        options: {
            method: "holm",
            alpha: 0.05,
            familyId: "confirmatory-family"
        }
    };

    it("evaluates every member, adjusts p-values and preserves input order and provenance", () => {
        const result = evaluateMetricFamily(family);

        expect(result.familyId).toBe("confirmatory-family");
        expect(result.method).toBe("holm");
        expect(result.alpha).toBe(0.05);
        expect(result.familySize).toBe(2);
        expect(result.results.map(item => item.testId)).toEqual(["test-a", "test-b"]);
        expect(result.results.map(item => item.evaluation.empiricalTest.pValue)).toEqual([0.5, 0.25]);
        expect(result.results.map(item => item.adjustment.adjustedPValue)).toEqual([0.5, 0.5]);
        expect(result.results.map(item => item.adjustment.rejectNull)).toEqual([false, false]);
        expect(result.results[0].evaluation.metric).toEqual({ id: "metric-a", version: "1.0.0" });
        expect(result.results[1].evaluation.nullModel).toEqual(nullModel);
        expect(result.results.every(item => item.adjustment.familyId === "confirmatory-family")).toBe(true);
    });

    it("supports Benjamini-Hochberg correction for the evaluated family", () => {
        const result = evaluateMetricFamily({
            ...family,
            options: { ...family.options, method: "benjamini-hochberg" }
        });

        expect(result.results.map(item => item.adjustment.adjustedPValue)).toEqual([0.5, 0.5]);
        expect(result.results.map(item => item.adjustment.method)).toEqual([
            "benjamini-hochberg",
            "benjamini-hochberg"
        ]);
    });

    it("rejects duplicate or blank test IDs before evaluating any metric", () => {
        const evaluate = vi.fn((values: readonly number[]) =>
            values.reduce((sum, value) => sum + value, 0)
        );
        const input = makeInput([2], [[1]], "metric");
        const instrumentedInput = {
            ...input,
            metric: { ...input.metric, evaluate }
        };

        expect(() => evaluateMetricFamily({
            family: [
                { testId: "duplicate", input: instrumentedInput },
                { testId: "duplicate", input: instrumentedInput }
            ],
            options: family.options
        })).toThrow(/unique/i);
        expect(evaluate).not.toHaveBeenCalled();

        expect(() => evaluateMetricFamily({
            family: [{ testId: " ", input: instrumentedInput }],
            options: family.options
        })).toThrow(/testId/i);
        expect(evaluate).not.toHaveBeenCalled();
    });

    it("validates family options before running metric adapters", () => {
        const evaluate = vi.fn((values: readonly number[]) =>
            values.reduce((sum, value) => sum + value, 0)
        );
        const input = makeInput([2], [[1]], "metric");
        const instrumentedInput = {
            ...input,
            metric: { ...input.metric, evaluate }
        };

        expect(() => evaluateMetricFamily({
            family: [{ testId: "test", input: instrumentedInput }],
            options: { ...family.options, alpha: 1 }
        })).toThrow(/alpha/i);
        expect(evaluate).not.toHaveBeenCalled();
    });

    it("returns an explicit empty family without fabricating member results", () => {
        const result = evaluateMetricFamily({
            family: [],
            options: family.options
        });

        expect(result.familySize).toBe(0);
        expect(result.results).toEqual([]);
        expect(result.familyId).toBe("confirmatory-family");
    });

    it("does not mutate family inputs or their observation arrays", () => {
        const observed = [2];
        const surrogate = [[2], [1], [0]];
        const input = makeInput(observed, surrogate, "metric-a");
        const beforeObserved = [...observed];
        const beforeSurrogate = surrogate.map(values => [...values]);

        evaluateMetricFamily({
            family: [{ testId: "test-a", input }],
            options: family.options
        });

        expect(observed).toEqual(beforeObserved);
        expect(surrogate).toEqual(beforeSurrogate);
    });
});
