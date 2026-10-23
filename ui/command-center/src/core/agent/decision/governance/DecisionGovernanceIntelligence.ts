import type { DecisionGovernanceEvaluationRequest } from "./DecisionGovernanceEvaluationRequest";
import type { DecisionGovernanceEvaluationResult } from "./DecisionGovernanceEvaluationResult";

export interface DecisionGovernanceIntelligence {
    evaluate(
        request: DecisionGovernanceEvaluationRequest,
    ): DecisionGovernanceEvaluationResult;
}