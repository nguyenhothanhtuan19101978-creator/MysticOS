export interface ConditionalMonteCarloIndexMetadata {
    readonly methodId: string;
    readonly methodVersion: string;
    readonly status: string;
    readonly score: number;
}

export interface ConditionalMonteCarloConditioning {
    readonly structuralStateId: string;
    readonly csi: ConditionalMonteCarloIndexMetadata;
    readonly tir: ConditionalMonteCarloIndexMetadata;
}

export interface ConditionalMonteCarloExtremeThresholds {
    readonly lowerOrEqual?: number;
    readonly upperOrEqual?: number;
}

export interface ConditionalMonteCarloRolloutInput<TState> {
    readonly evaluationId: string;
    readonly version: string;
    readonly seed: number;
    readonly horizon: number;
    readonly iterationCount: number;
    readonly initialState: TState;
    readonly conditioning: ConditionalMonteCarloConditioning;
    readonly transition: (
        state: TState,
        random: () => number,
        horizonStep: number
    ) => TState;
    readonly project: (state: TState) => number;
    readonly extremeThresholds?: ConditionalMonteCarloExtremeThresholds;
}

export interface ConditionalMonteCarloStepSummary {
    readonly horizonStep: number;
    readonly mean: number;
    readonly standardDeviation: number;
    readonly minimum: number;
    readonly maximum: number;
    readonly quantiles: {
        readonly p05: number;
        readonly p25: number;
        readonly p50: number;
        readonly p75: number;
        readonly p95: number;
    };
    readonly lowerExtremeProbability: number | null;
    readonly upperExtremeProbability: number | null;
    readonly anyExtremeProbability: number | null;
}

export interface ConditionalMonteCarloRolloutResult {
    readonly evaluationId: string;
    readonly version: string;
    readonly seed: number;
    readonly horizon: number;
    readonly iterationCount: number;
    readonly conditioning: ConditionalMonteCarloConditioning;
    readonly steps: readonly ConditionalMonteCarloStepSummary[];
    readonly everExtremeProbability: number | null;
}

const MAX_EXECUTIONS = 5_000_000;

function createSeededRandom(seed: number): () => number {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6D2B79F5) >>> 0;
        let value = state;
        value = Math.imul(value ^ (value >>> 15), value | 1);
        value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
        return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
}

function cloneState<TState>(state: TState): TState {
    if (typeof structuredClone === "function") {
        return structuredClone(state);
    }
    if (Array.isArray(state)) {
        return state.slice() as TState;
    }
    if (state !== null && typeof state === "object") {
        return { ...state } as TState;
    }
    return state;
}

function quantile(sorted: readonly number[], probability: number): number {
    const position = (sorted.length - 1) * probability;
    const lowerIndex = Math.floor(position);
    const upperIndex = Math.ceil(position);
    const fraction = position - lowerIndex;
    return sorted[lowerIndex] + (sorted[upperIndex] - sorted[lowerIndex]) * fraction;
}

function validateInput<TState>(input: ConditionalMonteCarloRolloutInput<TState>): void {
    if (!input || typeof input !== "object") {
        throw new Error("A rollout input is required.");
    }
    if (typeof input.evaluationId !== "string" || input.evaluationId.trim().length === 0) {
        throw new Error("evaluationId must be a non-empty string.");
    }
    if (typeof input.version !== "string" || input.version.trim().length === 0) {
        throw new Error("version must be a non-empty string.");
    }
    if (!Number.isSafeInteger(input.seed) || input.seed < 0 || input.seed > 0xFFFFFFFF) {
        throw new Error("seed must be an integer between 0 and 4294967295.");
    }
    if (!Number.isSafeInteger(input.horizon) || input.horizon < 1) {
        throw new Error("horizon must be a positive integer.");
    }
    if (!Number.isSafeInteger(input.iterationCount) || input.iterationCount < 1) {
        throw new Error("iterationCount must be a positive integer.");
    }
    if (input.horizon * input.iterationCount > MAX_EXECUTIONS) {
        throw new Error(`Requested rollout exceeds the execution limit of ${MAX_EXECUTIONS} transitions.`);
    }
    if (typeof input.transition !== "function" || typeof input.project !== "function") {
        throw new Error("transition and project must be functions.");
    }

    const conditioning = input.conditioning;
    if (!conditioning || typeof conditioning !== "object"
        || typeof conditioning.structuralStateId !== "string"
        || conditioning.structuralStateId.trim().length === 0) {
        throw new Error("conditioning.structuralStateId must be a non-empty string.");
    }

    for (const [label, metadata] of [["CSI", conditioning.csi], ["TIR", conditioning.tir]] as const) {
        if (!metadata || typeof metadata !== "object"
            || typeof metadata.methodId !== "string" || metadata.methodId.trim().length === 0
            || typeof metadata.methodVersion !== "string" || metadata.methodVersion.trim().length === 0
            || typeof metadata.status !== "string" || metadata.status.trim().length === 0) {
            throw new Error(`conditioning.${label.toLowerCase()} metadata is invalid.`);
        }
        if (!Number.isFinite(metadata.score)
            || (label === "CSI" && (metadata.score < 0 || metadata.score > 1))) {
            throw new Error(`conditioning.${label} score must be finite${label === "CSI" ? " and between 0 and 1" : ""}.`);
        }
    }

    if (input.extremeThresholds !== undefined) {
        const thresholds = input.extremeThresholds;
        if (!thresholds || typeof thresholds !== "object"
            || (thresholds.lowerOrEqual === undefined && thresholds.upperOrEqual === undefined)) {
            throw new Error("At least one extreme threshold must be supplied when extremeThresholds is provided.");
        }
        if ((thresholds.lowerOrEqual !== undefined && !Number.isFinite(thresholds.lowerOrEqual))
            || (thresholds.upperOrEqual !== undefined && !Number.isFinite(thresholds.upperOrEqual))) {
            throw new Error("Extreme thresholds must be finite numbers.");
        }
    }
}

export function runConditionalMonteCarloRollout<TState>(
    input: ConditionalMonteCarloRolloutInput<TState>
): ConditionalMonteCarloRolloutResult {
    validateInput(input);

    const random = createSeededRandom(input.seed);
    const valuesByStep = Array.from({ length: input.horizon }, () => [] as number[]);
    const everExtremeCount = { count: 0 };
    const hasThresholds = input.extremeThresholds !== undefined;
    const thresholds = input.extremeThresholds;

    for (let iteration = 0; iteration < input.iterationCount; iteration += 1) {
        let state = cloneState(input.initialState);
        let hitExtreme = false;

        for (let step = 0; step < input.horizon; step += 1) {
            state = input.transition(state, random, step);
            const projected = input.project(state);
            if (!Number.isFinite(projected)) {
                throw new Error("project must return a finite number for every simulated state.");
            }

            valuesByStep[step].push(projected);
            const lowerHit = thresholds?.lowerOrEqual !== undefined
                && projected <= thresholds.lowerOrEqual;
            const upperHit = thresholds?.upperOrEqual !== undefined
                && projected >= thresholds.upperOrEqual;
            if (lowerHit || upperHit) {
                hitExtreme = true;
            }
            if (state !== null && typeof state === "object") {
                const numericValues = Object.values(state as Record<string, unknown>)
                    .filter((value): value is number => typeof value === "number");
                if (numericValues.some(value => !Number.isFinite(value))) {
                    throw new Error("transition must return a state with finite numeric fields.");
                }
            }
        }

        if (hitExtreme) {
            everExtremeCount.count += 1;
        }
    }

    const steps = valuesByStep.map((values, index): ConditionalMonteCarloStepSummary => {
        const sorted = values.slice().sort((left, right) => left - right);
        const mean = sorted.reduce((sum, value) => sum + value, 0) / sorted.length;
        const variance = sorted.reduce((sum, value) => sum + ((value - mean) ** 2), 0) / sorted.length;
        const lowerCount = thresholds?.lowerOrEqual === undefined
            ? null
            : sorted.filter(value => value <= thresholds.lowerOrEqual!).length;
        const upperCount = thresholds?.upperOrEqual === undefined
            ? null
            : sorted.filter(value => value >= thresholds.upperOrEqual!).length;
        const anyCount = hasThresholds
            ? sorted.filter(value =>
                (thresholds?.lowerOrEqual !== undefined && value <= thresholds.lowerOrEqual)
                || (thresholds?.upperOrEqual !== undefined && value >= thresholds.upperOrEqual)
            ).length
            : null;

        return {
            horizonStep: index + 1,
            mean,
            standardDeviation: Math.sqrt(variance),
            minimum: sorted[0],
            maximum: sorted[sorted.length - 1],
            quantiles: {
                p05: quantile(sorted, 0.05),
                p25: quantile(sorted, 0.25),
                p50: quantile(sorted, 0.5),
                p75: quantile(sorted, 0.75),
                p95: quantile(sorted, 0.95)
            },
            lowerExtremeProbability: lowerCount === null ? null : lowerCount / sorted.length,
            upperExtremeProbability: upperCount === null ? null : upperCount / sorted.length,
            anyExtremeProbability: anyCount === null ? null : anyCount / sorted.length
        };
    });

    return {
        evaluationId: input.evaluationId,
        version: input.version,
        seed: input.seed,
        horizon: input.horizon,
        iterationCount: input.iterationCount,
        conditioning: cloneState(input.conditioning),
        steps,
        everExtremeProbability: hasThresholds
            ? everExtremeCount.count / input.iterationCount
            : null
    };
}
