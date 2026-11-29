import { describe, expect, it, vi } from "vitest";
import {
    evaluateWalkForward,
    type WalkForwardEvaluationInput,
    type WalkForwardObservation
} from "./WalkForwardEvaluation";

function observations(count: number): WalkForwardObservation<number>[] {
    return Array.from({ length: count }, (_, index) => ({
        observedAt: new Date(Date.UTC(2026, 0, index + 1)).toISOString(),
        value: index + 1
    }));
}

function makeInput(
    values: readonly WalkForwardObservation<number>[],
    overrides: Partial<WalkForwardEvaluationInput<number, number>["config"]> = {}
): WalkForwardEvaluationInput<number, number> {
    return {
        observations: values,
        config: {
            evaluationId: "walk-forward-confirmatory-v1",
            version: "1.0.0",
            mode: "expanding",
            initialTrainingSize: 3,
            testWindowSize: 2,
            stepSize: 2,
            ...overrides
        },
        fit: training => training.reduce((sum, item) => sum + item.value, 0),
        evaluate: (model, test) => model + test.reduce((sum, item) => sum + item.value, 0)
    };
}

describe("WalkForwardEvaluation", () => {
    it("evaluates expanding windows in strict chronological order with disjoint train and test ranges", () => {
        const result = evaluateWalkForward(makeInput(observations(8)));
        expect(result.folds).toHaveLength(2);
        expect(result.folds.map(fold => [
            fold.trainingStartInclusive,
            fold.trainingEndExclusive,
            fold.testStartInclusive,
            fold.testEndExclusive
        ])).toEqual([[0, 3, 3, 5], [0, 5, 5, 7]]);
        expect(result.folds.map(fold => fold.score)).toEqual([15, 28]);
        expect(result.folds[0]).toMatchObject({
            foldIndex: 0,
            trainingCount: 3,
            testCount: 2,
            trainingStartAt: observations(8)[0].observedAt,
            trainingEndAt: observations(8)[2].observedAt,
            testStartAt: observations(8)[3].observedAt,
            testEndAt: observations(8)[4].observedAt
        });
        expect(result).toMatchObject({
            evaluationId: "walk-forward-confirmatory-v1",
            version: "1.0.0",
            mode: "expanding",
            observationCount: 8
        });
    });

    it("uses a fixed-size rolling training window when configured", () => {
        const result = evaluateWalkForward(makeInput(observations(9), {
            mode: "rolling",
            initialTrainingSize: 3
        }));
        expect(result.folds.map(fold => [
            fold.trainingStartInclusive,
            fold.trainingEndExclusive,
            fold.testStartInclusive,
            fold.testEndExclusive
        ])).toEqual([[0, 3, 3, 5], [2, 5, 5, 7], [4, 7, 7, 9]]);
    });

    it("never passes future or test observations to the fit callback", () => {
        const values = observations(7);
        const fit = vi.fn(training => training.reduce((sum, item) => sum + item.value, 0));
        const evaluate = vi.fn((model: number, test: readonly WalkForwardObservation<number>[]) =>
            model + test.reduce((sum, item) => sum + item.value, 0));
        evaluateWalkForward({ ...makeInput(values), fit, evaluate });
        expect(fit.mock.calls.map(([training]) => training.map(item => item.value))).toEqual([
            [1, 2, 3],
            [1, 2, 3, 4, 5]
        ]);
        expect(evaluate.mock.calls.map(([, test]) => test.map(item => item.value))).toEqual([
            [4, 5],
            [6, 7]
        ]);
    });

    it("ignores an incomplete trailing test window rather than silently shortening it", () => {
        const result = evaluateWalkForward(makeInput(observations(6)));
        expect(result.folds).toHaveLength(1);
        expect(result.folds[0].testEndExclusive).toBe(5);
    });

    it("rejects invalid, duplicate, or non-ascending observation timestamps", () => {
        const values = observations(6);
        expect(() => evaluateWalkForward(makeInput([
            values[0], values[2], values[1], ...values.slice(3)
        ]))).toThrow(/strictly ascending/i);
        expect(() => evaluateWalkForward(makeInput([
            values[0], { ...values[1], observedAt: values[0].observedAt }, ...values.slice(2)
        ]))).toThrow(/strictly ascending/i);
        expect(() => evaluateWalkForward(makeInput([
            values[0], { ...values[1], observedAt: "not-a-date" }, ...values.slice(2)
        ]))).toThrow(/valid timestamp/i);
    });

    it("validates identifiers and window sizes before invoking callbacks", () => {
        const fit = vi.fn(() => 1);
        const evaluate = vi.fn(() => 1);
        const input = { ...makeInput(observations(8)), fit, evaluate };
        expect(() => evaluateWalkForward({
            ...input,
            config: { ...input.config, evaluationId: " " }
        })).toThrow(/evaluationId/i);
        expect(() => evaluateWalkForward({
            ...input,
            config: { ...input.config, initialTrainingSize: 0 }
        })).toThrow(/initialTrainingSize/i);
        expect(() => evaluateWalkForward({
            ...input,
            config: { ...input.config, stepSize: 1 }
        })).toThrow(/stepSize/i);
        expect(fit).not.toHaveBeenCalled();
        expect(evaluate).not.toHaveBeenCalled();
    });

    it("rejects a schedule with no complete holdout window", () => {
        expect(() => evaluateWalkForward(makeInput(observations(4)))).toThrow(/complete test window/i);
    });

    it("rejects non-finite evaluation scores", () => {
        expect(() => evaluateWalkForward({
            ...makeInput(observations(5)),
            evaluate: () => Number.NaN
        })).toThrow(/finite/i);
    });

    it("does not mutate caller observations and supplies frozen chronological slices", () => {
        const values = observations(5);
        const original = values.map(item => ({ ...item }));
        let receivedTraining: readonly WalkForwardObservation<number>[] | undefined;
        let receivedTest: readonly WalkForwardObservation<number>[] | undefined;
        evaluateWalkForward({
            ...makeInput(values),
            fit: training => {
                receivedTraining = training;
                return 1;
            },
            evaluate: (_model, test) => {
                receivedTest = test;
                return 1;
            }
        });
        expect(values).toEqual(original);
        expect(Object.isFrozen(receivedTraining)).toBe(true);
        expect(Object.isFrozen(receivedTest)).toBe(true);
        expect(() => (receivedTraining as WalkForwardObservation<number>[]).push(values[0])).toThrow();
    });

    it("stops immediately when fitting or evaluating a fold throws", () => {
        const fit = vi.fn(() => { throw new Error("fit failed"); });
        const evaluate = vi.fn(() => 1);
        expect(() => evaluateWalkForward({
            ...makeInput(observations(8)),
            fit,
            evaluate
        })).toThrow("fit failed");
        expect(fit).toHaveBeenCalledTimes(1);
        expect(evaluate).not.toHaveBeenCalled();
    });
});
