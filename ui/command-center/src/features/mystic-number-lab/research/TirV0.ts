import type {
    GenericResearchDatasetIdentity,
    GenericEligibilityScope,
    RegionalResearchDatasetIdentity,
    RegionalEligibilityScope
} from "../validation/ResearchEligibility";
import type {
    GenericStructuralResearchContext,
    RegionalStructuralResearchContext
} from "./StructuralResearchContext";

export const TIR_V0_METHOD_ID = "topological-information-resonance" as const;
export const TIR_V0_METHOD_VERSION = "0.1.0" as const;

export type TirLensId = "information" | "network" | "dynamics";
export type TirLensDirection =
    | "lower-is-more-concentrated"
    | "higher-is-more-cohesive";
export type TirStructuralResearchContext =
    | GenericStructuralResearchContext
    | RegionalStructuralResearchContext;

export interface TirLensFeatureEncoding {
    readonly encodingId: string;
    readonly encodingVersion: string;
    readonly coordinateSystem: "numeric-euclidean" | "categorical" | "ordinal" | "other";
}

export interface TirLensMethodIdentity {
    readonly methodId: string;
    readonly methodVersion: string;
    readonly statisticId: string;
    readonly statisticVersion: string;
    readonly direction: TirLensDirection;
    readonly transformationId: string;
    readonly transformationVersion: string;
    readonly featureEncoding?: TirLensFeatureEncoding;
}

export interface TirLensStandardizationInput {
    readonly lens: TirLensId;
    readonly method: TirLensMethodIdentity;
    readonly context: TirStructuralResearchContext;
    readonly evaluationOrigin: string;
    readonly observedStatistic: number;
    readonly nullMean: number;
    readonly nullStandardDeviation: number;
    readonly nullSampleCount: number;
    readonly minimumNullSampleCount: number;
    readonly nullModelId: string;
    readonly nullModelVersion: string;
}

export interface TirLensProvenance {
    readonly lens: TirLensId;
    readonly method: TirLensMethodIdentity;
    readonly context: TirStructuralResearchContext;
    readonly evaluationOrigin: string;
    readonly observedStatistic: number;
    readonly nullMean: number;
    readonly nullStandardDeviation: number;
    readonly nullSampleCount: number;
    readonly minimumNullSampleCount: number;
    readonly nullModelId: string;
    readonly nullModelVersion: string;
}

export interface TirStandardizedLensScore {
    readonly lens: TirLensId;
    readonly zScore: number;
    readonly provenance: TirLensProvenance;
}

export interface TirGateConfiguration {
    readonly gateId: string;
    readonly gateVersion: string;
    readonly minimumZScore: number;
}

export interface TirAggregationConfiguration {
    readonly method: "gated-geometric-mean";
    readonly version: string;
}

export interface TirV0Configuration {
    readonly gate: TirGateConfiguration;
    readonly aggregation: TirAggregationConfiguration;
}

export interface TirV0EvaluationInput {
    readonly lenses: Partial<Record<TirLensId, TirStandardizedLensScore>>;
    readonly config: TirV0Configuration;
}

export type TirV0Status =
    | "not_scored"
    | "descriptive_only"
    | "candidate_resonance"
    | "inconclusive";

export type TirDominantLens = TirLensId;

export interface TirV0Provenance {
    readonly domain: "generic" | "regional";
    readonly scope: GenericEligibilityScope | RegionalEligibilityScope;
    readonly datasetIdentity: GenericResearchDatasetIdentity | RegionalResearchDatasetIdentity;
    readonly validationPolicyVersion: string;
    readonly window: TirStructuralResearchContext["window"];
    readonly observationUnit: string;
    readonly eligibleDrawCount: number;
    readonly windowObservationCount: number;
    readonly evaluationOrigin: string;
}

export interface TirV0Result {
    readonly methodId: typeof TIR_V0_METHOD_ID;
    readonly methodVersion: typeof TIR_V0_METHOD_VERSION;
    readonly status: TirV0Status;
    readonly compositeScore?: number;
    readonly gatePassed: boolean;
    readonly dominantLens?: TirDominantLens;
    readonly singleLensExcursion: boolean;
    readonly unavailableLenses: readonly TirLensId[];
    readonly provenance?: TirV0Provenance;
    readonly configuration: TirV0Configuration;
    readonly lensScores?: Readonly<Record<TirLensId, number>>;
    readonly limitations: readonly string[];
}

const LENS_IDS: readonly TirLensId[] = ["information", "network", "dynamics"];

const EXPECTED_DIRECTIONS: Readonly<Record<TirLensId, TirLensDirection>> = {
    information: "lower-is-more-concentrated",
    network: "higher-is-more-cohesive",
    dynamics: "lower-is-more-concentrated"
};

const TIR_LIMITATIONS = [
    "TIR v0 is a descriptive research candidate; its aggregation formula and gate are not empirically validated.",
    "The three lenses may be dependent; a geometric mean does not establish independent or stronger evidence.",
    "TIR is not a probability, forecast, fairness assessment, causal explanation, anomaly verdict or betting signal.",
    "Null generation, calibration, significance testing and threshold optimization are outside P3."
] as const;

function requireText(value: unknown, field: string): asserts value is string {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(field + " must be a non-empty string.");
    }
}

function requireFinite(value: number, field: string): void {
    if (typeof value !== "number" || !Number.isFinite(value)) {
        throw new Error(field + " must be finite.");
    }
}

function cloneContext(context: TirStructuralResearchContext): TirStructuralResearchContext {
    if (context.domain === "generic") {
        return {
            ...context,
            scope: { ...context.scope },
            symbolEncoding: { ...context.symbolEncoding },
            observationOrdering: { ...context.observationOrdering },
            method: { ...context.method },
            window: { ...context.window },
            datasetIdentity: { ...context.datasetIdentity },
            completeness: {
                ...context.completeness,
                calendarDateGaps: context.completeness.calendarDateGaps.map(gap => ({ ...gap })),
                limitations: [...context.completeness.limitations]
            }
        };
    }
    return {
        ...context,
        scope: { ...context.scope, tierIds: [...context.scope.tierIds] },
        symbolEncoding: { ...context.symbolEncoding },
        observationOrdering: { ...context.observationOrdering },
        method: { ...context.method },
        window: { ...context.window },
        datasetIdentity: { ...context.datasetIdentity },
        completeness: {
            ...context.completeness,
            calendarDateGaps: context.completeness.calendarDateGaps.map(gap => ({ ...gap })),
            limitations: [...context.completeness.limitations]
        }
    };
}

function validateContext(context: TirStructuralResearchContext): void {
    if (!context || (context.domain !== "generic" && context.domain !== "regional")) {
        throw new Error("A valid structural research context is required.");
    }
    if (context.schemaVersion !== 1 ||
        !context.scope ||
        !context.datasetIdentity ||
        !context.window ||
        context.window.unit !== "eligible-draws" ||
        !Number.isSafeInteger(context.window.startInclusive) ||
        !Number.isSafeInteger(context.window.endExclusive) ||
        context.window.startInclusive < 0 ||
        context.window.endExclusive <= context.window.startInclusive ||
        context.window.endExclusive > context.eligibleDrawCount ||
        context.windowObservationCount !== context.window.endExclusive - context.window.startInclusive ||
        !Number.isSafeInteger(context.eligibleDrawCount) ||
        context.eligibleDrawCount < 1) {
        throw new Error("Structural research context has invalid dataset or window metadata.");
    }
    requireText(context.validationPolicyVersion, "context.validationPolicyVersion");
    requireText(context.observationUnit, "context.observationUnit");
    requireText(context.datasetIdentity.datasetVersion, "context.datasetIdentity.datasetVersion");
    requireText(context.datasetIdentity.contentHash, "context.datasetIdentity.contentHash");
    if (!/^sha256:[a-f0-9]{64}$/i.test(context.datasetIdentity.contentHash) ||
        context.datasetIdentity.drawCount !== context.eligibleDrawCount) {
        throw new Error("Structural research context dataset identity is invalid.");
    }
}

function validateMethod(lens: TirLensId, method: TirLensMethodIdentity): void {
    if (!method) throw new Error("A lens method identity is required.");
    requireText(method.methodId, "method.methodId");
    requireText(method.methodVersion, "method.methodVersion");
    requireText(method.statisticId, "method.statisticId");
    requireText(method.statisticVersion, "method.statisticVersion");
    requireText(method.transformationId, "method.transformationId");
    requireText(method.transformationVersion, "method.transformationVersion");
    if (method.direction !== EXPECTED_DIRECTIONS[lens]) {
        throw new Error("The declared direction is incompatible with the " + lens + " lens.");
    }
    if (lens === "dynamics") {
        if (!method.featureEncoding) {
            throw new Error("The dynamics lens requires an explicit numeric feature encoding.");
        }
        requireText(method.featureEncoding.encodingId, "featureEncoding.encodingId");
        requireText(method.featureEncoding.encodingVersion, "featureEncoding.encodingVersion");
        if (method.featureEncoding.coordinateSystem !== "numeric-euclidean") {
            throw new Error("The dynamics lens requires numeric Euclidean feature encoding; categorical labels are not coordinates.");
        }
    }
}

function cloneMethod(method: TirLensMethodIdentity): TirLensMethodIdentity {
    return {
        ...method,
        ...(method.featureEncoding ? { featureEncoding: { ...method.featureEncoding } } : {})
    };
}

/** Standardize one observed lens against caller-supplied, versioned null metadata. */
export function standardizeTirLens(input: TirLensStandardizationInput): TirStandardizedLensScore {
    if (!input || !LENS_IDS.includes(input.lens)) {
        throw new Error("A supported TIR lens is required.");
    }
    validateMethod(input.lens, input.method);
    validateContext(input.context);
    requireText(input.evaluationOrigin, "evaluationOrigin");
    if (!Number.isFinite(Date.parse(input.evaluationOrigin))) {
        throw new Error("evaluationOrigin must be a valid date-time.");
    }
    requireFinite(input.observedStatistic, "observedStatistic");
    requireFinite(input.nullMean, "nullMean");
    requireFinite(input.nullStandardDeviation, "nullStandardDeviation");
    if (input.nullStandardDeviation <= 0) {
        throw new Error("Null standard deviation must be positive; zero or invalid null scale is unscorable.");
    }
    if (!Number.isSafeInteger(input.nullSampleCount) ||
        !Number.isSafeInteger(input.minimumNullSampleCount) ||
        input.minimumNullSampleCount < 1 ||
        input.nullSampleCount < input.minimumNullSampleCount) {
        throw new Error("Null sample count must meet the explicit minimum sample count.");
    }
    requireText(input.nullModelId, "nullModelId");
    requireText(input.nullModelVersion, "nullModelVersion");

    const difference = input.method.direction === "lower-is-more-concentrated"
        ? input.nullMean - input.observedStatistic
        : input.observedStatistic - input.nullMean;
    const zScore = difference / input.nullStandardDeviation;
    requireFinite(zScore, "standardized zScore");

    const provenance: TirLensProvenance = {
        lens: input.lens,
        method: cloneMethod(input.method),
        context: cloneContext(input.context),
        evaluationOrigin: input.evaluationOrigin,
        observedStatistic: input.observedStatistic,
        nullMean: input.nullMean,
        nullStandardDeviation: input.nullStandardDeviation,
        nullSampleCount: input.nullSampleCount,
        minimumNullSampleCount: input.minimumNullSampleCount,
        nullModelId: input.nullModelId,
        nullModelVersion: input.nullModelVersion
    };
    return { lens: input.lens, zScore, provenance };
}

function stableValue(value: unknown): unknown {
    if (Array.isArray(value)) return value.map(stableValue);
    if (value && typeof value === "object") {
        return Object.fromEntries(
            Object.keys(value as Record<string, unknown>).sort().map(key => [
                key,
                stableValue((value as Record<string, unknown>)[key])
            ])
        );
    }
    return value;
}

function compatibilityKey(provenance: TirLensProvenance): string {
    const context = provenance.context;
    return JSON.stringify(stableValue({
        domain: context.domain,
        scope: context.scope,
        datasetIdentity: context.datasetIdentity,
        validationPolicyVersion: context.validationPolicyVersion,
        window: context.window,
        observationUnit: context.observationUnit,
        eligibleDrawCount: context.eligibleDrawCount,
        windowObservationCount: context.windowObservationCount,
        evaluationOrigin: provenance.evaluationOrigin
    }));
}

function validateConfiguration(config: TirV0Configuration): void {
    if (!config || !config.gate || !config.aggregation) {
        throw new Error("An explicit TIR gate and aggregation configuration are required.");
    }
    requireText(config.gate.gateId, "gate.gateId");
    requireText(config.gate.gateVersion, "gate.gateVersion");
    requireFinite(config.gate.minimumZScore, "gate.minimumZScore");
    if (config.gate.minimumZScore <= 0) {
        throw new Error("The TIR gate minimum Z-score must be positive.");
    }
    if (config.aggregation.method !== "gated-geometric-mean") {
        throw new Error("Unsupported TIR aggregation method.");
    }
    requireText(config.aggregation.version, "aggregation.version");
}

function cloneConfiguration(config: TirV0Configuration): TirV0Configuration {
    return {
        gate: { ...config.gate },
        aggregation: { ...config.aggregation }
    };
}

function createResultProvenance(provenance: TirLensProvenance): TirV0Provenance {
    const context = provenance.context;
    const cloned = cloneContext(context);
    return {
        domain: cloned.domain,
        scope: cloned.scope,
        datasetIdentity: cloned.datasetIdentity,
        validationPolicyVersion: cloned.validationPolicyVersion,
        window: cloned.window,
        observationUnit: cloned.observationUnit,
        eligibleDrawCount: cloned.eligibleDrawCount,
        windowObservationCount: cloned.windowObservationCount,
        evaluationOrigin: provenance.evaluationOrigin
    };
}

/**
 * Evaluate the descriptive TIR v0 candidate. Missing lenses fail closed;
 * no partial score, null generation, calibration or inferential claim is made.
 */
export function evaluateTirV0(input: TirV0EvaluationInput): TirV0Result {
    if (!input) throw new Error("TIR evaluation input is required.");
    validateConfiguration(input.config);
    const configuration = cloneConfiguration(input.config);
    const unavailableLenses = LENS_IDS.filter(lens => !input.lenses?.[lens]);

    if (unavailableLenses.length > 0) {
        return {
            methodId: TIR_V0_METHOD_ID,
            methodVersion: TIR_V0_METHOD_VERSION,
            status: "not_scored",
            gatePassed: false,
            singleLensExcursion: false,
            unavailableLenses,
            configuration,
            limitations: [...TIR_LIMITATIONS, "All three compatible lenses are required; no partial composite is emitted."]
        };
    }

    const scores = input.lenses as Record<TirLensId, TirStandardizedLensScore>;
    for (const lens of LENS_IDS) {
        if (scores[lens].lens !== lens) {
            throw new Error("Lens score identity does not match its declared " + lens + " slot.");
        }
    }

    const baseline = scores.information.provenance;
    const baselineKey = compatibilityKey(baseline);
    for (const lens of LENS_IDS.slice(1)) {
        if (compatibilityKey(scores[lens].provenance) !== baselineKey) {
            throw new Error("TIR lens provenance is incompatible: dataset, scope, policy, window or evaluation origin differs.");
        }
    }

    const lensScores: Record<TirLensId, number> = {
        information: scores.information.zScore,
        network: scores.network.zScore,
        dynamics: scores.dynamics.zScore
    };
    for (const lens of LENS_IDS) requireFinite(lensScores[lens], lens + ".zScore");

    const gate = configuration.gate.minimumZScore;
    const passingCount = LENS_IDS.filter(lens => lensScores[lens] >= gate).length;
    const gatePassed = passingCount === LENS_IDS.length;
    const orderedScores = LENS_IDS.map(lens => ({ lens, score: lensScores[lens] }));
    const dominantLens = orderedScores.reduce((best, current) =>
        current.score > best.score ? current : best
    ).lens;
    const compositeScore = gatePassed
        ? Math.cbrt(lensScores.information * lensScores.network * lensScores.dynamics)
        : 0;
    requireFinite(compositeScore, "TIR compositeScore");

    return {
        methodId: TIR_V0_METHOD_ID,
        methodVersion: TIR_V0_METHOD_VERSION,
        status: gatePassed ? "candidate_resonance" : "descriptive_only",
        compositeScore,
        gatePassed,
        dominantLens,
        singleLensExcursion: passingCount === LENS_IDS.length - 1,
        unavailableLenses: [],
        provenance: createResultProvenance(baseline),
        configuration,
        lensScores,
        limitations: [...TIR_LIMITATIONS]
    };
}
