import type {
    GenericStructuralResearchContext,
    RegionalStructuralResearchContext
} from "./StructuralResearchContext";
import type { ShannonEntropyResult } from "./SymbolicEntropy";
import {
    COOCCURRENCE_GRAPH_METHOD_ID,
    COOCCURRENCE_GRAPH_METHOD_VERSION,
    type CooccurrenceGraphResult
} from "./CooccurrenceGraph";

export const COMPOSITE_STRUCTURAL_INDEX_V1_METHOD_ID = "composite-structural-index-v1" as const;
export const COMPOSITE_STRUCTURAL_INDEX_V1_METHOD_VERSION = "1.0.0" as const;

export type CompositeStructuralResearchContext =
    | GenericStructuralResearchContext
    | RegionalStructuralResearchContext;

export interface CompositeComponentProvenance {
    readonly datasetContentHash: string;
    readonly scopeId: string;
    readonly window: {
        readonly unit: "eligible-draws";
        readonly startInclusive: number;
        readonly endExclusive: number;
    };
}

export interface CompositeComponentInput<TMeasurement> {
    readonly measurement: TMeasurement;
    readonly provenance: CompositeComponentProvenance;
}

export interface CalculateCompositeStructuralIndexV1Input {
    readonly context: CompositeStructuralResearchContext;
    readonly symbolicEntropy: CompositeComponentInput<ShannonEntropyResult> | null;
    readonly graphTopology: CompositeComponentInput<CooccurrenceGraphResult> | null;
}

export interface CompositeComponentValue {
    readonly methodId: string;
    readonly methodVersion: string;
    readonly rawValue: number;
    readonly normalizedValue: number | null;
    readonly normalization: string;
    readonly sampleSize: number;
    readonly provenance: CompositeComponentProvenance;
}

export interface CompositeStructuralIndexV1Result {
    readonly methodId: typeof COMPOSITE_STRUCTURAL_INDEX_V1_METHOD_ID;
    readonly methodVersion: typeof COMPOSITE_STRUCTURAL_INDEX_V1_METHOD_VERSION;
    readonly status: "provisional" | "deferred";
    readonly score: number | null;
    readonly unit: "normalized-descriptive-index-0-to-1";
    readonly domain: "generic" | "regional";
    readonly datasetIdentity: CompositeStructuralResearchContext["datasetIdentity"];
    readonly scope: CompositeStructuralResearchContext["scope"];
    readonly window: CompositeStructuralResearchContext["window"];
    readonly researchStage: CompositeStructuralResearchContext["researchStage"];
    readonly validationPolicyVersion: string;
    readonly componentVector: {
        readonly symbolicEntropy: CompositeComponentValue | null;
        readonly graphTopology: CompositeComponentValue | null;
    };
    readonly configuration: {
        readonly componentMethodIds: {
            readonly symbolicEntropy: string;
            readonly graphTopology: typeof COOCCURRENCE_GRAPH_METHOD_ID;
        };
        readonly componentMethodVersions: {
            readonly symbolicEntropy: string;
            readonly graphTopology: typeof COOCCURRENCE_GRAPH_METHOD_VERSION;
        };
        readonly normalization: {
            readonly symbolicEntropy: "divide-by-log2-declared-alphabet-size";
            readonly graphTopology: "average-local-clustering-already-bounded-0-to-1";
        };
        readonly weights: {
            readonly symbolicEntropy: 0.5;
            readonly graphTopology: 0.5;
        };
        readonly aggregation: "equal-weight-arithmetic-mean";
        readonly missingComponentPolicy: "defer-without-imputation";
        readonly version: typeof COMPOSITE_STRUCTURAL_INDEX_V1_METHOD_VERSION;
    };
    readonly limitations: readonly string[];
}

const BASE_LIMITATIONS = [
    "CSI v1 is a provisional descriptive composite of exactly two predeclared components; it is not a prediction, probability, forecast, causal explanation, fairness verdict, or betting signal.",
    "Equal component weights are a fixed P3 design choice, not empirically calibrated or optimized.",
    "Symbolic entropy is an uncorrected empirical plug-in estimate and may have finite-sample bias.",
    "Graph clustering is unweighted local topology averaged across the declared node universe, including isolated nodes.",
    "No null model, significance test, historical separation calibration, threshold optimization, or out-of-sample validation is performed in P3.",
    "The component vector and provenance must be retained; the composite score must not be interpreted without them."
] as const;

function assertText(value: string, label: string): void {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(label + " must be a non-empty string.");
    }
}

function assertProvenance(
    provenance: CompositeComponentProvenance,
    context: CompositeStructuralResearchContext,
    componentName: string
): void {
    if (!provenance) throw new Error(componentName + " provenance is required.");
    assertText(provenance.datasetContentHash, componentName + " datasetContentHash");
    assertText(provenance.scopeId, componentName + " scopeId");
    if (provenance.datasetContentHash !== context.datasetIdentity.contentHash) {
        throw new Error(componentName + " dataset identity does not match the research context.");
    }
    const expectedScopeId = context.domain === "generic"
        ? ["generic", context.scope.lotteryTypeId, context.scope.regionId, "v" + context.scope.definitionVersion].join(":")
        : [
            "regional",
            context.scope.lotteryTypeId,
            context.scope.issuerId,
            context.scope.issuanceId,
            context.scope.regionId,
            context.scope.definitionVersion,
            context.scope.stationId,
            [...context.scope.tierIds].sort().join(",")
        ].join(":");
    if (provenance.scopeId !== expectedScopeId) {
        throw new Error(componentName + " scope does not match the research context.");
    }
    const window = provenance.window;
    if (!window || window.unit !== "eligible-draws" ||
        window.startInclusive !== context.window.startInclusive ||
        window.endExclusive !== context.window.endExclusive) {
        throw new Error(componentName + " window does not match the research context.");
    }
}

function validateEntropy(measurement: ShannonEntropyResult): CompositeComponentValue {
    if (!measurement || measurement.methodId !== "empirical-shannon-entropy" ||
        !Number.isFinite(measurement.entropyBits) || measurement.entropyBits < 0 ||
        !Number.isSafeInteger(measurement.observationCount) || measurement.observationCount < 1 ||
        !Array.isArray(measurement.alphabet) || measurement.alphabet.length < 1) {
        throw new Error("Symbolic entropy component must contain a finite valid Shannon entropy measurement.");
    }
    const maximumEntropy = Math.log2(measurement.alphabet.length);
    if (measurement.entropyBits > maximumEntropy + 1e-10) {
        throw new Error("Symbolic entropy exceeds the maximum allowed by its declared alphabet.");
    }
    return {
        methodId: measurement.methodId,
        methodVersion: measurement.methodVersion,
        rawValue: measurement.entropyBits,
        normalizedValue: maximumEntropy > 0 ? measurement.entropyBits / maximumEntropy : null,
        normalization: "divide-by-log2-declared-alphabet-size",
        sampleSize: measurement.observationCount,
        provenance: null as unknown as CompositeComponentProvenance
    };
}

function validateGraph(measurement: CooccurrenceGraphResult, expectedWindowCount: number): CompositeComponentValue {
    if (!measurement || measurement.methodId !== COOCCURRENCE_GRAPH_METHOD_ID ||
        measurement.methodVersion !== COOCCURRENCE_GRAPH_METHOD_VERSION ||
        !Number.isSafeInteger(measurement.eligibleDrawCount) ||
        measurement.eligibleDrawCount !== expectedWindowCount ||
        measurement.edgeWeightDenominator !== measurement.eligibleDrawCount ||
        !Number.isFinite(measurement.averageLocalClusteringCoefficient) ||
        measurement.averageLocalClusteringCoefficient < 0 ||
        measurement.averageLocalClusteringCoefficient > 1) {
        throw new Error("Graph topology component must contain a finite valid clustering measurement for the declared window.");
    }
    return {
        methodId: measurement.methodId,
        methodVersion: measurement.methodVersion,
        rawValue: measurement.averageLocalClusteringCoefficient,
        normalizedValue: measurement.averageLocalClusteringCoefficient,
        normalization: "average-local-clustering-already-bounded-0-to-1",
        sampleSize: measurement.eligibleDrawCount,
        provenance: null as unknown as CompositeComponentProvenance
    };
}

/**
 * P3 descriptive CSI v1. Both inputs must refer to the same validated dataset,
 * exact scope and eligible-draw window. A missing or unnormalizable component
 * defers the composite; no zero-fill, imputation, or partial score is allowed.
 */
export function calculateCompositeStructuralIndexV1(
    input: CalculateCompositeStructuralIndexV1Input
): CompositeStructuralIndexV1Result {
    const { context, symbolicEntropy, graphTopology } = input;
    if (!context || context.researchStage !== "descriptive_measurement") {
        throw new Error("CSI v1 P3 requires a descriptive_measurement research context.");
    }
    if (context.window.unit !== "eligible-draws" ||
        context.window.endExclusive - context.window.startInclusive !== context.windowObservationCount) {
        throw new Error("CSI v1 research context window metadata is inconsistent.");
    }

    let entropyComponent: CompositeComponentValue | null = null;
    let graphComponent: CompositeComponentValue | null = null;
    if (symbolicEntropy) {
        assertProvenance(symbolicEntropy.provenance, context, "Symbolic entropy");
        entropyComponent = {
            ...validateEntropy(symbolicEntropy.measurement),
            provenance: {
                ...symbolicEntropy.provenance,
                window: { ...symbolicEntropy.provenance.window }
            }
        };
    }
    if (graphTopology) {
        assertProvenance(graphTopology.provenance, context, "Graph topology");
        if (graphTopology.measurement.scopeId !== graphTopology.provenance.scopeId) {
            throw new Error("Graph topology scope does not match its provenance.");
        }
        graphComponent = {
            ...validateGraph(
                graphTopology.measurement,
                context.windowObservationCount
            ),
            provenance: {
                ...graphTopology.provenance,
                window: { ...graphTopology.provenance.window }
            }
        };
    }

    const bothPresent = entropyComponent !== null && graphComponent !== null;
    const bothNormalizable = bothPresent &&
        entropyComponent.normalizedValue !== null &&
        graphComponent.normalizedValue !== null;
    const score = bothNormalizable
        ? 0.5 * (entropyComponent.normalizedValue as number) +
            0.5 * (graphComponent.normalizedValue as number)
        : null;

    const limitations: string[] = [...BASE_LIMITATIONS];
    if (!bothPresent) {
        limitations.push("CSI score is deferred because a required component is missing; no component is imputed or replaced with zero.");
    } else if (!bothNormalizable) {
        limitations.push("CSI score is deferred because the declared symbolic alphabet has fewer than two symbols and entropy cannot be normalized.");
    }

    return {
        methodId: COMPOSITE_STRUCTURAL_INDEX_V1_METHOD_ID,
        methodVersion: COMPOSITE_STRUCTURAL_INDEX_V1_METHOD_VERSION,
        status: score === null ? "deferred" : "provisional",
        score,
        unit: "normalized-descriptive-index-0-to-1",
        domain: context.domain,
        datasetIdentity: { ...context.datasetIdentity },
        scope: context.domain === "regional"
            ? { ...context.scope, tierIds: [...context.scope.tierIds] }
            : { ...context.scope },
        window: { ...context.window },
        researchStage: context.researchStage,
        validationPolicyVersion: context.validationPolicyVersion,
        componentVector: {
            symbolicEntropy: entropyComponent,
            graphTopology: graphComponent
        },
        configuration: {
            componentMethodIds: {
                symbolicEntropy: "empirical-shannon-entropy",
                graphTopology: COOCCURRENCE_GRAPH_METHOD_ID
            },
            componentMethodVersions: {
                symbolicEntropy: symbolicEntropy?.measurement.methodVersion ?? "1.0.0",
                graphTopology: COOCCURRENCE_GRAPH_METHOD_VERSION
            },
            normalization: {
                symbolicEntropy: "divide-by-log2-declared-alphabet-size",
                graphTopology: "average-local-clustering-already-bounded-0-to-1"
            },
            weights: { symbolicEntropy: 0.5, graphTopology: 0.5 },
            aggregation: "equal-weight-arithmetic-mean",
            missingComponentPolicy: "defer-without-imputation",
            version: COMPOSITE_STRUCTURAL_INDEX_V1_METHOD_VERSION
        },
        limitations
    };
}
