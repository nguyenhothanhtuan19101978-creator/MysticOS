import {
    correctPValueMultiplicity,
    type AdjustedPValue,
    type MultiplicityOptions
} from "./StatisticalValidation";
import {
    evaluateSurrogateMetricTest,
    type SurrogateMetricTestInput,
    type SurrogateMetricTestResult
} from "./MetricEvaluation";

export interface MetricFamilyMember<TObservation> {
    readonly testId: string;
    readonly input: SurrogateMetricTestInput<TObservation>;
}

export interface MetricFamilyEvaluationInput<TObservation> {
    readonly family: readonly MetricFamilyMember<TObservation>[];
    readonly options: MultiplicityOptions;
}

export interface MetricFamilyEvaluationMember {
    readonly testId: string;
    readonly evaluation: SurrogateMetricTestResult;
    readonly adjustment: AdjustedPValue;
}

export interface MetricFamilyEvaluationResult {
    readonly familyId: string;
    readonly method: MultiplicityOptions["method"];
    readonly alpha: number;
    readonly familySize: number;
    readonly results: MetricFamilyEvaluationMember[];
}

/**
 * Evaluates a predeclared family of metric-based empirical tests and adjusts
 * their p-values as one family. Family membership is caller-defined; this
 * function does not discover, expand, or validate the scientific rationale
 * for grouping hypotheses.
 */
export function evaluateMetricFamily<TObservation>(
    input: MetricFamilyEvaluationInput<TObservation>
): MetricFamilyEvaluationResult {
    if (!input || !Array.isArray(input.family)) {
        throw new Error("family must be an array.");
    }

    // Validate correction options before running any potentially expensive metric.
    correctPValueMultiplicity([], input.options);

    const seen = new Set<string>();
    input.family.forEach((member, index) => {
        if (!member || typeof member.testId !== "string" || member.testId.trim().length === 0) {
            throw new Error(`testId at index ${index} must be a non-empty string.`);
        }
        if (seen.has(member.testId)) {
            throw new Error("testId values must be unique within a family.");
        }
        seen.add(member.testId);
        if (!member.input) {
            throw new Error(`input at family index ${index} is required.`);
        }
    });

    const evaluated = input.family.map(member => ({
        testId: member.testId,
        evaluation: evaluateSurrogateMetricTest(member.input)
    }));

    const adjustments = correctPValueMultiplicity(
        evaluated.map(member => ({
            testId: member.testId,
            pValue: member.evaluation.empiricalTest.pValue
        })),
        input.options
    );
    const adjustmentById = new Map(adjustments.map(item => [item.testId, item]));

    return {
        familyId: input.options.familyId,
        method: input.options.method,
        alpha: input.options.alpha,
        familySize: evaluated.length,
        results: evaluated.map(member => {
            const adjustment = adjustmentById.get(member.testId);
            if (!adjustment) {
                throw new Error(`Missing multiplicity adjustment for test ${member.testId}.`);
            }
            return { ...member, adjustment };
        })
    };
}
