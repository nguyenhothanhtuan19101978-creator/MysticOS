import {
    evaluateEmpiricalNullTest,
    type EmpiricalAlternative,
    type EmpiricalNullTestResult
} from "./StatisticalValidation";
import type { NullModelIdentity } from "./NullModels";

export interface MetricEvaluationContext {
    readonly role: "observed" | "surrogate";
    readonly replicateIndex: number | null;
    /** Zero-based index of the left observation at an artificial circular seam. */
    readonly seamAfterIndex: number | null;
}

export interface MetricAdapter<TObservation> {
    readonly id: string;
    readonly version: string;
    readonly seamHandling: "seam-agnostic" | "uses-seam-metadata";
    evaluate(
        observations: readonly TObservation[],
        context: MetricEvaluationContext
    ): number;
}

export interface SurrogateReplicateMetadata {
    readonly seamAfterIndex: number;
}

export interface SurrogateMetricTestInput<TObservation> {
    readonly observations: readonly TObservation[];
    readonly surrogateReplicates: readonly (readonly TObservation[])[];
    readonly metric: MetricAdapter<TObservation>;
    readonly alternative: EmpiricalAlternative;
    readonly nullModel: NullModelIdentity;
    readonly replicateMetadata?: readonly SurrogateReplicateMetadata[];
}

export interface SurrogateMetricTestResult {
    readonly observedStatistic: number;
    readonly surrogateStatistics: number[];
    readonly empiricalTest: EmpiricalNullTestResult;
    readonly metric: { readonly id: string; readonly version: string };
    readonly nullModel: NullModelIdentity;
}

/**
 * Applies one versioned metric identically to the observed sequence and every
 * surrogate, then delegates finite-sample inference to evaluateEmpiricalNullTest.
 * Seam metadata is supplied by the sampler; this adapter never infers or repairs
 * a seam. The metric declares whether it needs that metadata.
 */
export function evaluateSurrogateMetricTest<TObservation>(
    input: SurrogateMetricTestInput<TObservation>
): SurrogateMetricTestResult {
    if (!input || !Array.isArray(input.observations) || input.observations.length === 0) {
        throw new Error("Observed sequence must contain at least one observation.");
    }
    if (!Array.isArray(input.surrogateReplicates) || input.surrogateReplicates.length === 0) {
        throw new Error("At least one surrogate replicate is required.");
    }

    const { metric, nullModel } = input;
    if (!metric || typeof metric.id !== "string" || metric.id.trim().length === 0) {
        throw new Error("Metric id must be a non-empty string.");
    }
    if (typeof metric.version !== "string" || metric.version.trim().length === 0) {
        throw new Error("Metric version must be a non-empty string.");
    }
    if (typeof metric.evaluate !== "function") {
        throw new Error("Metric evaluate must be a function.");
    }
    if (metric.seamHandling !== "seam-agnostic" &&
        metric.seamHandling !== "uses-seam-metadata") {
        throw new Error("Metric seamHandling declaration is invalid.");
    }
    if (!nullModel || typeof nullModel.id !== "string" || nullModel.id.trim().length === 0 ||
        typeof nullModel.version !== "string" || nullModel.version.trim().length === 0) {
        throw new Error("Null model id and version must be non-empty strings.");
    }

    const observationCount = input.observations.length;
    input.surrogateReplicates.forEach((replicate, index) => {
        if (!Array.isArray(replicate) || replicate.length !== observationCount) {
            throw new Error(`Surrogate replicate ${index} must have the same observation count as the observed sequence.`);
        }
    });

    const metadata = input.replicateMetadata;
    if (metric.seamHandling === "uses-seam-metadata" && !metadata) {
        throw new Error("Replicate metadata is required for a metric that uses seam metadata.");
    }
    if (metadata && metadata.length !== input.surrogateReplicates.length) {
        throw new Error("Replicate metadata count must match the surrogate replicate count.");
    }
    metadata?.forEach((item, index) => {
        if (!item || !Number.isSafeInteger(item.seamAfterIndex) ||
            item.seamAfterIndex < 0 || item.seamAfterIndex >= observationCount - 1) {
            throw new Error(`replicateMetadata[${index}].seamAfterIndex must identify a valid seam boundary.`);
        }
    });

    const observedStatistic = metric.evaluate(input.observations, {
        role: "observed",
        replicateIndex: null,
        seamAfterIndex: null
    });
    if (!Number.isFinite(observedStatistic)) {
        throw new Error("Metric result for observed sequence must be finite.");
    }

    const surrogateStatistics = input.surrogateReplicates.map((replicate, index) => {
        const statistic = metric.evaluate(replicate, {
            role: "surrogate",
            replicateIndex: index,
            seamAfterIndex: metadata?.[index]?.seamAfterIndex ?? null
        });
        if (!Number.isFinite(statistic)) {
            throw new Error(`Metric result for surrogate replicate ${index} must be finite.`);
        }
        return statistic;
    });

    const empiricalTest = evaluateEmpiricalNullTest({
        observedStatistic,
        surrogateStatistics,
        alternative: input.alternative,
        nullModelId: nullModel.id,
        nullModelVersion: nullModel.version,
        statisticId: metric.id,
        statisticVersion: metric.version
    });

    return {
        observedStatistic,
        surrogateStatistics,
        empiricalTest,
        metric: { id: metric.id, version: metric.version },
        nullModel: { id: nullModel.id, version: nullModel.version }
    };
}
