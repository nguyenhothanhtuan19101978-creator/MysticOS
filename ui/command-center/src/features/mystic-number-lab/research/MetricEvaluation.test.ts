import { describe, expect, it, vi } from "vitest";
import {
    evaluateSurrogateMetricTest,
    type MetricAdapter
} from "./MetricEvaluation";

describe("MetricEvaluation", () => {
    const metric: MetricAdapter<string> = {
        id: "count-a",
        version: "1.0.0",
        seamHandling: "seam-agnostic",
        evaluate: observations => observations.filter(value => value === "A").length
    };

    const base = {
        observations: ["A", "B", "A", "B"],
        surrogateReplicates: [
            ["A", "A", "B", "B"],
            ["B", "B", "A", "A"],
            ["A", "B", "B", "B"]
        ],
        metric,
        alternative: "greater" as const,
        nullModel: { id: "iid-categorical-permutation", version: "1.0.0" }
    };

    it("evaluates the observed and every surrogate with the same metric adapter", () => {
        const result = evaluateSurrogateMetricTest(base);

        expect(result.observedStatistic).toBe(2);
        expect(result.surrogateStatistics).toEqual([2, 2, 1]);
        expect(result.empiricalTest.pValue).toBe(0.75);
        expect(result.empiricalTest.statistic).toEqual({ id: "count-a", version: "1.0.0" });
        expect(result.empiricalTest.nullModel).toEqual(base.nullModel);
    });

    it("passes replicate seam metadata to metric-aware adapters", () => {
        const awareMetric: MetricAdapter<string> = {
            ...metric,
            seamHandling: "uses-seam-metadata",
            evaluate: vi.fn((observations, context) =>
                observations.length - (context.seamAfterIndex === null ? 0 : 1)
            )
        };
        evaluateSurrogateMetricTest({
            ...base,
            metric: awareMetric,
            replicateMetadata: [
                { seamAfterIndex: 1 },
                { seamAfterIndex: 2 },
                { seamAfterIndex: 0 }
            ]
        });

        expect(awareMetric.evaluate).toHaveBeenNthCalledWith(
            1,
            base.observations,
            { role: "observed", replicateIndex: null, seamAfterIndex: null }
        );
        expect(awareMetric.evaluate).toHaveBeenNthCalledWith(
            2,
            base.surrogateReplicates[0],
            { role: "surrogate", replicateIndex: 0, seamAfterIndex: 1 }
        );
    });

    it("requires seam metadata when the metric declares that it uses it", () => {
        expect(() => evaluateSurrogateMetricTest({
            ...base,
            metric: { ...metric, seamHandling: "uses-seam-metadata" }
        })).toThrow(/replicate metadata/i);
    });

    it("rejects mismatched replicate metadata and observation counts", () => {
        expect(() => evaluateSurrogateMetricTest({
            ...base,
            replicateMetadata: [{ seamAfterIndex: 1 }]
        })).toThrow(/metadata count/i);
        expect(() => evaluateSurrogateMetricTest({
            ...base,
            surrogateReplicates: [["A", "B"]]
        })).toThrow(/same observation count/i);
    });

    it("rejects non-finite metric results and invalid provenance", () => {
        expect(() => evaluateSurrogateMetricTest({
            ...base,
            metric: { ...metric, evaluate: () => Number.NaN }
        })).toThrow(/finite/i);
        expect(() => evaluateSurrogateMetricTest({
            ...base,
            metric: { ...metric, id: " " }
        })).toThrow(/metric id/i);
    });

    it("does not mutate observed or surrogate observations", () => {
        const observations = [...base.observations];
        const replicates = base.surrogateReplicates.map(values => [...values]);

        evaluateSurrogateMetricTest(base);

        expect(base.observations).toEqual(observations);
        expect(base.surrogateReplicates).toEqual(replicates);
    });
});
