import type { DecisionGovernanceEvaluationRequest } from "./DecisionGovernanceEvaluationRequest";
import type { DecisionGovernanceEvaluationResult } from "./DecisionGovernanceEvaluationResult";
import type { DecisionGovernanceIntelligence } from "./DecisionGovernanceIntelligence";

export class DecisionGovernanceRuntimeFacade {

    private readonly intelligence:
        DecisionGovernanceIntelligence;

    constructor(
        intelligence: DecisionGovernanceIntelligence,
    ) {
        this.intelligence = intelligence;
    }

    evaluate(
        request: DecisionGovernanceEvaluationRequest,
    ): DecisionGovernanceEvaluationResult {

        return this.intelligence.evaluate(
            request,
        );

    }

}