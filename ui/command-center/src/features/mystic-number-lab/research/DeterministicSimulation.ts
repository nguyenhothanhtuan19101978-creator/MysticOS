/**
 * Deterministic categorical Monte Carlo simulation.
 *
 * PRNG: xoshiro128** (32-bit output), seeded by four splitmix32 outputs.
 * Sampling: rejection sampling over the 32-bit output domain, avoiding
 * modulo bias for every supported outcomeCount (1..2^32).
 *
 * This is a reproducible non-cryptographic PRNG, not a security primitive.
 * The model represents independent, uniform categorical draws with
 * replacement. It does not infer probabilities from historical data.
 */

export interface UniformCategoricalSimulationInput {
    /** Explicit unsigned 32-bit seed. */
    readonly seed: number;
    readonly outcomeCount: number;
    readonly favorableOutcomeCount: number;
    /** Categorical draws in each Monte Carlo iteration. */
    readonly trialCount: number;
    readonly iterationCount: number;
}

export interface UniformCategoricalSimulationResult {
    readonly algorithmId: "xoshiro128ss-splitmix32-v1";
    readonly seed: number;
    readonly modelId: "uniform-categorical-independent-v1";
    readonly modelVersion: 1;
    readonly sampleSpaceSize: number;
    readonly favorableOutcomeCount: number;
    readonly trialCount: number;
    readonly iterationCount: number;
    /** Number of iterations containing at least one favorable outcome. */
    readonly eventCount: number;
    readonly empiricalProbability: number;
}

const UINT32_RANGE = 0x1_0000_0000;
const MAX_TOTAL_DRAWS = 10_000_000;

function assertPositiveSafeInteger(value: number, name: string): void {
    if (!Number.isSafeInteger(value) || value <= 0) {
        throw new Error(name + " must be a positive safe integer.");
    }
}

function splitmix32Step(state: number): { readonly state: number; readonly value: number } {
    const nextState = (state + 0x9e3779b9) >>> 0;
    let value = nextState;
    value = Math.imul(value ^ (value >>> 16), 0x21f0aaad);
    value = Math.imul(value ^ (value >>> 15), 0x735a2d97);
    return {
        state: nextState,
        value: (value ^ (value >>> 15)) >>> 0
    };
}

function rotateLeft(value: number, shift: number): number {
    return ((value << shift) | (value >>> (32 - shift))) >>> 0;
}

function createXoshiro128ss(seed: number): () => number {
    const state: number[] = [];
    let splitmixState = seed >>> 0;

    for (let index = 0; index < 4; index += 1) {
        const next = splitmix32Step(splitmixState);
        splitmixState = next.state;
        state.push(next.value);
    }

    // splitmix32's four-word expansion is nonzero for the supported seed domain.
    if (state.every(word => word === 0)) {
        throw new Error("Seed expansion produced an invalid all-zero PRNG state.");
    }

    return () => {
        const multiplied = Math.imul(state[1], 5) >>> 0;
        const output = Math.imul(rotateLeft(multiplied, 7), 9) >>> 0;
        const temporary = (state[1] << 9) >>> 0;

        state[2] = (state[2] ^ state[0]) >>> 0;
        state[3] = (state[3] ^ state[1]) >>> 0;
        state[1] = (state[1] ^ state[2]) >>> 0;
        state[0] = (state[0] ^ state[3]) >>> 0;
        state[2] = (state[2] ^ temporary) >>> 0;
        state[3] = rotateLeft(state[3], 11);

        return output;
    };
}

/**
 * Draws an unbiased integer in [0, bound) from a uniform uint32 source.
 * Rejection sampling discards the incomplete low-end residue interval.
 */
function sampleBoundedUint32(nextUint32: () => number, bound: number): number {
    if (bound === 1) {
        return 0;
    }

    const rejectionThreshold = (UINT32_RANGE - bound) % bound;
    while (true) {
        const candidate = nextUint32();
        if (candidate >= rejectionThreshold) {
            return candidate % bound;
        }
    }
}

export function simulateUniformCategorical(
    input: UniformCategoricalSimulationInput
): UniformCategoricalSimulationResult {
    const {
        seed,
        outcomeCount,
        favorableOutcomeCount,
        trialCount,
        iterationCount
    } = input;

    if (!Number.isInteger(seed) || seed < 0 || seed >= UINT32_RANGE) {
        throw new Error("seed must be an unsigned 32-bit integer.");
    }
    assertPositiveSafeInteger(outcomeCount, "outcomeCount");
    if (outcomeCount > UINT32_RANGE) {
        throw new Error("outcomeCount cannot exceed the 32-bit sampling domain.");
    }
    if (!Number.isSafeInteger(favorableOutcomeCount)
        || favorableOutcomeCount < 0
        || favorableOutcomeCount > outcomeCount) {
        throw new Error("favorableOutcomeCount must be a safe integer within [0, outcomeCount].");
    }
    assertPositiveSafeInteger(trialCount, "trialCount");
    assertPositiveSafeInteger(iterationCount, "iterationCount");

    const totalDrawCount = trialCount * iterationCount;
    if (!Number.isSafeInteger(totalDrawCount) || totalDrawCount > MAX_TOTAL_DRAWS) {
        throw new Error("Requested simulation exceeds the safe 10,000,000-draw execution limit.");
    }

    const nextUint32 = createXoshiro128ss(seed);
    let eventCount = 0;

    for (let iteration = 0; iteration < iterationCount; iteration += 1) {
        let eventObserved = false;

        for (let trial = 0; trial < trialCount; trial += 1) {
            const outcome = sampleBoundedUint32(nextUint32, outcomeCount);
            if (outcome < favorableOutcomeCount) {
                eventObserved = true;
            }
        }

        if (eventObserved) {
            eventCount += 1;
        }
    }

    return {
        algorithmId: "xoshiro128ss-splitmix32-v1",
        seed,
        modelId: "uniform-categorical-independent-v1",
        modelVersion: 1,
        sampleSpaceSize: outcomeCount,
        favorableOutcomeCount,
        trialCount,
        iterationCount,
        eventCount,
        empiricalProbability: eventCount / iterationCount
    };
}
