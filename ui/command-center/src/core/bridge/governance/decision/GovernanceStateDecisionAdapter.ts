/**
 * MCK-BRIDGE-002.3.2
 * Governance State Decision Adapter
 */


import type {
    GovernanceStateDecisionContext
} from "./GovernanceStateDecisionContext";


import type {
    GovernanceStateDecisionResult
} from "./GovernanceStateDecisionResult";


export class GovernanceStateDecisionAdapter {


    decide(
        context: GovernanceStateDecisionContext
    ): GovernanceStateDecisionResult {


        if (!context.state.approved) {


            return {

                decisionId:
                    context.decisionId,


                status:
                    "ESCALATED",


                reason:
                    "State requires governance review",


                timestamp:
                    new Date().toISOString()

            };

        }


        return {

            decisionId:
                context.decisionId,


            status:
                "APPROVED",


            reason:
                "State approved by governance boundary",


            timestamp:
                new Date().toISOString()

        };

    }

}