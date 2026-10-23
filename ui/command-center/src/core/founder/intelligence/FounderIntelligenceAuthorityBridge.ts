import type { DecisionHandoff }
from "./FounderIntelligenceDecisionHandoff";


export interface AuthorityValidation {

    accepted: boolean;

    reason: string;
}



export class FounderIntelligenceAuthorityBridge {



    static validate(
        handoff: DecisionHandoff
    ): AuthorityValidation {


        if (!handoff.insightId) {

            return {

                accepted: false,

                reason:
                    "Decision reference missing"
            };
        }


        if (!handoff.source) {

            return {

                accepted: false,

                reason:
                    "Insight source missing"
            };
        }


        return {

            accepted: true,

            reason:
                "Authority bridge validated. Founder approval required."
        };
    }
}
