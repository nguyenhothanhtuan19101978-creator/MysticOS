import { describe, expect, it } from "vitest";
import {
    calibrateConformalPredictor,
    createConformalPredictionInterval,
    createConformalPredictionSet,
    evaluateConformalIntervalCoverage,
    evaluateConformalSetCoverage
} from "./ConformalPrediction";

describe("ConformalPrediction", () => {
    it("uses the finite-sample corrected calibration quantile", () => {
        const result = calibrateConformalPredictor({
            evaluationId: "conformal-v1",
            version: "1.0.0",
            alpha: 0.2,
            calibrationScores: [1, 2, 3, 4, 5],
            exchangeability: "assumed"
        });
        expect(result).toMatchObject({
            calibrationCount: 5,
            quantileRank: 5,
            threshold: 5,
            status: "calibrated",
            coverageClaim: "marginal-under-exchangeability"
        });
    });

    it("returns a conservative unbounded threshold when calibration resolution is insufficient", () => {
        const result = calibrateConformalPredictor({
            evaluationId: "small-calibration",
            version: "1.0.0",
            alpha: 0.1,
            calibrationScores: [0.2, 0.4, 0.6],
            exchangeability: "assumed"
        });
        expect(result).toMatchObject({
            quantileRank: 4,
            threshold: null,
            status: "insufficient-calibration-resolution"
        });
        expect(createConformalPredictionSet({
            calibration: result,
            candidates: [
                { candidateId: "a", label: "A", nonconformityScore: 0.1 },
                { candidateId: "b", label: "B", nonconformityScore: 0.9 }
            ]
        }).selectedCandidates).toHaveLength(2);
    });

    it("selects every candidate whose score is at or below the calibrated threshold", () => {
        const calibration = calibrateConformalPredictor({
            evaluationId: "set-v1",
            version: "1.0.0",
            alpha: 0.25,
            calibrationScores: [1, 2, 3, 4],
            exchangeability: "assumed"
        });
        const result = createConformalPredictionSet({
            calibration,
            candidates: [
                { candidateId: "a", label: "A", nonconformityScore: 2 },
                { candidateId: "b", label: "B", nonconformityScore: 4 },
                { candidateId: "c", label: "C", nonconformityScore: 5 }
            ]
        });
        expect(result.selectedCandidates.map(candidate => candidate.candidateId)).toEqual(["a", "b"]);
        expect(result.candidateCount).toBe(3);
        expect(result.setSize).toBe(2);
    });

    it("creates a symmetric numeric interval from absolute calibration residuals", () => {
        const calibration = calibrateConformalPredictor({
            evaluationId: "interval-v1",
            version: "1.0.0",
            alpha: 0.25,
            calibrationScores: [1, 2, 3, 4],
            exchangeability: "assumed"
        });
        expect(createConformalPredictionInterval({ prediction: 10, calibration }))
            .toEqual({ prediction: 10, lowerBound: 6, upperBound: 14, radius: 4 });
    });

    it("represents an unresolved interval as unbounded rather than inventing a finite radius", () => {
        const calibration = calibrateConformalPredictor({
            evaluationId: "interval-small",
            version: "1.0.0",
            alpha: 0.1,
            calibrationScores: [1, 2],
            exchangeability: "assumed"
        });
        expect(createConformalPredictionInterval({ prediction: 10, calibration }))
            .toEqual({ prediction: 10, lowerBound: null, upperBound: null, radius: null });
    });

    it("does not claim exchangeability-based coverage for a non-exchangeable time series", () => {
        const result = calibrateConformalPredictor({
            evaluationId: "time-series-v1",
            version: "1.0.0",
            alpha: 0.1,
            calibrationScores: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
            exchangeability: "not-assumed"
        });
        expect(result.coverageClaim).toBe("no-formal-coverage-claim");
        expect(result.warning).toMatch(/exchangeability/i);
    });

    it("measures out-of-sample set coverage and average set size", () => {
        const result = evaluateConformalSetCoverage([
            { actual: "A", predictionSet: ["A", "B"] },
            { actual: "C", predictionSet: ["A"] },
            { actual: "B", predictionSet: ["B"] },
            { actual: "D", predictionSet: [] }
        ]);
        expect(result).toEqual({
            evaluationCount: 4,
            coveredCount: 2,
            coverageRate: 0.5,
            averageSetSize: 1,
            minimumSetSize: 0,
            maximumSetSize: 2
        });
    });

    it("measures interval coverage and mean width on held-out observations", () => {
        const result = evaluateConformalIntervalCoverage([
            { actual: 5, lowerBound: 4, upperBound: 6 },
            { actual: 10, lowerBound: 7, upperBound: 9 },
            { actual: 3, lowerBound: null, upperBound: null }
        ]);
        expect(result).toEqual({
            evaluationCount: 3,
            coveredCount: 2,
            coverageRate: 2 / 3,
            meanWidth: null,
            finiteWidthCount: 2
        });
    });

    it("reports finite mean interval width when all intervals are bounded", () => {
        const result = evaluateConformalIntervalCoverage([
            { actual: 5, lowerBound: 4, upperBound: 6 },
            { actual: 10, lowerBound: 7, upperBound: 9 }
        ]);
        expect(result.meanWidth).toBe(2);
        expect(result.coverageRate).toBe(0.5);
    });

    it("rejects invalid calibration metadata, alpha, and non-finite scores", () => {
        const base = {
            evaluationId: "invalid-v1",
            version: "1.0.0",
            alpha: 0.1,
            calibrationScores: [1, 2, 3],
            exchangeability: "assumed" as const
        };
        expect(() => calibrateConformalPredictor({ ...base, alpha: 0 })).toThrow(/alpha/i);
        expect(() => calibrateConformalPredictor({ ...base, evaluationId: " " })).toThrow(/evaluationId/i);
        expect(() => calibrateConformalPredictor({ ...base, calibrationScores: [] })).toThrow(/at least one/i);
        expect(() => calibrateConformalPredictor({ ...base, calibrationScores: [1, Number.NaN] })).toThrow(/finite/i);
    });

    it("rejects invalid candidate scores, duplicate ids, and invalid predictions", () => {
        const calibration = calibrateConformalPredictor({
            evaluationId: "validation-v1",
            version: "1.0.0",
            alpha: 0.25,
            calibrationScores: [1, 2, 3, 4],
            exchangeability: "assumed"
        });
        expect(() => createConformalPredictionSet({
            calibration,
            candidates: [
                { candidateId: "same", label: "A", nonconformityScore: 1 },
                { candidateId: "same", label: "B", nonconformityScore: 2 }
            ]
        })).toThrow(/unique/i);
        expect(() => createConformalPredictionSet({
            calibration,
            candidates: [{ candidateId: "a", label: "A", nonconformityScore: Number.POSITIVE_INFINITY }]
        })).toThrow(/finite/i);
        expect(() => createConformalPredictionInterval({ prediction: Number.NaN, calibration }))
            .toThrow(/finite/i);
    });

    it("rejects malformed out-of-sample coverage records", () => {
        expect(() => evaluateConformalSetCoverage([])).toThrow(/at least one/i);
        expect(() => evaluateConformalIntervalCoverage([
            { actual: Number.NaN, lowerBound: 0, upperBound: 1 }
        ])).toThrow(/finite/i);
        expect(() => evaluateConformalIntervalCoverage([
            { actual: 0, lowerBound: 2, upperBound: 1 }
        ])).toThrow(/lowerBound/i);
    });
});
