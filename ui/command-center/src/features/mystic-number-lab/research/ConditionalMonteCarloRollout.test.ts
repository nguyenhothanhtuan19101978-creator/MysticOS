import { describe, expect, it, vi } from "vitest";
import {
    runConditionalMonteCarloRollout,
    type ConditionalMonteCarloRolloutInput
} from "./ConditionalMonteCarloRollout";

interface ToyState {
    readonly position: number;
}

function makeInput(
    overrides: Partial<ConditionalMonteCarloRolloutInput<ToyState>> = {}
): ConditionalMonteCarloRolloutInput<ToyState> {
    return {
        evaluationId: "conditional-rollout-v1",
        version: "1.0.0",
        seed: 12345,
        horizon: 3,
        iterationCount: 1000,
        initialState: { position: 0 },
        conditioning: {
            structuralStateId: "state-2026-01",
            csi: {
                methodId: "composite-structural-index-v1",
                methodVersion: "1.0.0",
                status: "provisional",
                score: 0.72
            },
            tir: {
                methodId: "tir-v0",
                methodVersion: "1.0.0",
                status: "candidate_resonance",
                score: 1.4
            }
        },
        transition: (state, random) => ({
            position: state.position + (random() < 0.5 ? -1 : 1)
        }),
        project: state => state.position,
        ...overrides
    };
}

describe("ConditionalMonteCarloRollout", () => {
    it("reproduces the same horizon distributions for an identical seed and input", () => {
        const input = makeInput();
        expect(runConditionalMonteCarloRollout(input))
            .toEqual(runConditionalMonteCarloRollout(input));
    });

    it("reports per-horizon distribution summaries and extreme-state probabilities", () => {
        const result = runConditionalMonteCarloRollout(makeInput({
            horizon: 2,
            iterationCount: 500,
            transition: state => ({ position: state.position + 1 }),
            extremeThresholds: { lowerOrEqual: -1, upperOrEqual: 2 }
        }));
        expect(result.steps).toHaveLength(2);
        expect(result.steps[0]).toMatchObject({
            horizonStep: 1,
            mean: 1,
            standardDeviation: 0,
            minimum: 1,
            maximum: 1,
            lowerExtremeProbability: 0,
            upperExtremeProbability: 0,
            anyExtremeProbability: 0
        });
        expect(result.steps[1]).toMatchObject({
            horizonStep: 2,
            mean: 2,
            minimum: 2,
            maximum: 2,
            upperExtremeProbability: 1,
            anyExtremeProbability: 1
        });
        expect(result.everExtremeProbability).toBe(1);
    });

    it("uses the supplied structural state as conditioning metadata without rewriting it", () => {
        const input = makeInput();
        const originalConditioning = structuredClone(input.conditioning);
        const result = runConditionalMonteCarloRollout(input);
        expect(result.conditioning).toEqual(originalConditioning);
        expect(input.conditioning).toEqual(originalConditioning);
    });

    it("passes the current simulated state, horizon index, and deterministic random source to transitions", () => {
        const transition = vi.fn((state: ToyState, random: () => number, horizonStep: number) => {
            expect(random).toBeTypeOf("function");
            expect(horizonStep).toBeGreaterThanOrEqual(0);
            return { position: state.position + 1 };
        });
        runConditionalMonteCarloRollout(makeInput({
            horizon: 2,
            iterationCount: 3,
            transition
        }));
        expect(transition).toHaveBeenCalledTimes(6);
        expect(transition.mock.calls[0][0]).toEqual({ position: 0 });
        expect(transition.mock.calls[0][2]).toBe(0);
        expect(transition.mock.calls[2][0]).toEqual({ position: 0 });
        expect(transition.mock.calls[2][2]).toBe(0);
        expect(transition.mock.calls[3][0]).toEqual({ position: 1 });
        expect(transition.mock.calls[3][2]).toBe(1);
    });

    it("rejects invalid seeds, horizons, iteration counts, and conditioning metadata before simulation", () => {
        const transition = vi.fn((state: ToyState) => state);
        const input = makeInput({ transition });
        expect(() => runConditionalMonteCarloRollout({ ...input, seed: -1 })).toThrow(/seed/i);
        expect(() => runConditionalMonteCarloRollout({ ...input, horizon: 0 })).toThrow(/horizon/i);
        expect(() => runConditionalMonteCarloRollout({ ...input, iterationCount: 0 })).toThrow(/iterationCount/i);
        expect(() => runConditionalMonteCarloRollout({
            ...input,
            conditioning: { ...input.conditioning, csi: { ...input.conditioning.csi, score: 1.5 } }
        })).toThrow(/CSI.*score/i);
        expect(transition).not.toHaveBeenCalled();
    });

    it("rejects non-finite projected values and does not return a misleading distribution", () => {
        expect(() => runConditionalMonteCarloRollout(makeInput({
            project: () => Number.NaN
        }))).toThrow(/finite/i);
    });

    it("rejects non-finite states returned by the projection and transition boundary", () => {
        expect(() => runConditionalMonteCarloRollout(makeInput({
            transition: () => ({ position: Number.POSITIVE_INFINITY })
        }))).toThrow(/finite/i);
    });

    it("requires at least one extreme threshold and reports null probabilities when thresholds are omitted", () => {
        const result = runConditionalMonteCarloRollout(makeInput({ horizon: 1, iterationCount: 5 }));
        expect(result.steps[0].lowerExtremeProbability).toBeNull();
        expect(result.steps[0].upperExtremeProbability).toBeNull();
        expect(result.steps[0].anyExtremeProbability).toBeNull();
        expect(result.everExtremeProbability).toBeNull();
    });

    it("enforces the configured execution budget", () => {
        expect(() => runConditionalMonteCarloRollout(makeInput({
            horizon: 1001,
            iterationCount: 10000
        }))).toThrow(/execution limit/i);
    });

    it("does not mutate the caller's initial state or conditioning object", () => {
        const initialState = Object.freeze({ position: 0 });
        const conditioning = Object.freeze(makeInput().conditioning);
        const transition = (state: ToyState) => ({ position: state.position + 1 });
        expect(() => runConditionalMonteCarloRollout(makeInput({
            initialState,
            conditioning,
            transition
        }))).not.toThrow();
        expect(initialState.position).toBe(0);
        expect(conditioning.structuralStateId).toBe("state-2026-01");
    });
});
