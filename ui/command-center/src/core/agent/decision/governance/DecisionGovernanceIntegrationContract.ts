import type { DecisionGovernanceEvaluationRequest } from "./DecisionGovernanceEvaluationRequest";
import type { DecisionGovernanceObservation } from "./DecisionGovernanceObservation";

export interface DecisionGovernanceIntegrationContract {
    evaluate(
        request: DecisionGovernanceEvaluationRequest,
    ): DecisionGovernanceObservation;
}