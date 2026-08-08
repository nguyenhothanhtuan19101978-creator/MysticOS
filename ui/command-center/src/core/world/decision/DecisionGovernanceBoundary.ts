import type {
    WorldDecisionContract
} from "./WorldDecisionContract";



export type GovernanceRiskLevel =

    | "LOW"

    | "MEDIUM"

    | "HIGH";





export interface DecisionGovernanceResult {


    approved:
        boolean;



    riskLevel:
        GovernanceRiskLevel;



    reason:
        string;



    confidence:
        number;



    decisionId:
        string;

}





export class DecisionGovernanceBoundary {



    evaluate(

        decision:
            WorldDecisionContract

    ):
        DecisionGovernanceResult {



        if (

            decision.confidence >= 0.85

            &&

            decision.priority === "CRITICAL"

        ) {


            return {


                approved:
                    false,


                riskLevel:
                    "HIGH",


                reason:
                    "Critical decision requires governance review",


                confidence:
                    decision.confidence,


                decisionId:
                    decision.decisionId

            };

        }





        if (

            decision.confidence >= 0.6

        ) {


            return {


                approved:
                    true,


                riskLevel:
                    "MEDIUM",


                reason:
                    "Decision passed governance threshold",


                confidence:
                    decision.confidence,


                decisionId:
                    decision.decisionId

            };

        }





        return {


            approved:
                true,


            riskLevel:
                "LOW",


            reason:
                "Low confidence decision accepted for observation",


            confidence:
                decision.confidence,


            decisionId:
                decision.decisionId

        };

    }

}