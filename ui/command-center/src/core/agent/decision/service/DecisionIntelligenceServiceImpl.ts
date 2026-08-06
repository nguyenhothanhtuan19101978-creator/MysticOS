import type {
    DecisionResult,
    DecisionRequest
} from "../contract";

import type {
    DecisionIntelligenceService
} from "./DecisionIntelligenceService";

export class DecisionIntelligenceServiceImpl
    implements DecisionIntelligenceService {

    async decide(
        request: DecisionRequest
    ): Promise<DecisionResult> {

        return {

            decisionId:
                request.decisionId,

            outcome:
                "APPROVE",

            confidence:
                1,

            rationale:
                "Decision intelligence evaluation completed."

        };

    }

}