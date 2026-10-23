import type { DecisionGovernanceEvaluationResult } from "./DecisionGovernanceEvaluationResult";

export interface DecisionGovernanceEvaluationEvidence {
    readonly evaluation: DecisionGovernanceEvaluationResult;
    readonly recordedAt: string;
}