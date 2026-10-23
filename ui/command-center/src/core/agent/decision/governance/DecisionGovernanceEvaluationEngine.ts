import type {
    DecisionGovernanceEvaluationRequest,
} from "./DecisionGovernanceEvaluationRequest";

import type {
    DecisionGovernanceEvaluationResult,
} from "./DecisionGovernanceEvaluationResult";

import type {
    DecisionGovernancePolicyContract,
} from "./DecisionGovernancePolicyContract";

export class DecisionGovernanceEvaluationEngine {

    private readonly policy:
        DecisionGovernancePolicyContract;

    constructor(
        policy: DecisionGovernancePolicyContract,
    ) {
        this.policy = policy;
    }

    evaluate(
        request: DecisionGovernanceEvaluationRequest,
    ): DecisionGovernanceEvaluationResult {

        return this.policy.evaluate(
            request,
        );

    }

}