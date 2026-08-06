import type { DecisionGovernanceEvaluationRequest } from "./DecisionGovernanceEvaluationRequest";
import type { DecisionGovernanceEvaluationResult } from "./DecisionGovernanceEvaluationResult";
import type { DecisionGovernancePolicy } from "./DecisionGovernancePolicy";

export interface DecisionGovernancePolicyContract {
    getPolicy(): DecisionGovernancePolicy;

    evaluate(
        request: DecisionGovernanceEvaluationRequest,
    ): DecisionGovernanceEvaluationResult;
}