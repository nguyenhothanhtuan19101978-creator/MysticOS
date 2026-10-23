import type {

    MCKAgentInsight

} from "../intelligence/MCKAgentIntelligenceContract";


import type {

    MCKAgentDecisionProposal

} from "./MCKAgentDecisionContract";



export class MCKAgentDecisionIntelligenceEngine {



    decide(

        insight:

            MCKAgentInsight

    ):

        MCKAgentDecisionProposal {



        if(

            insight.type ===

            "RISK"

        ){


            return {


                decisionId:

                    `DECISION-${Date.now()}`,


                mckId:

                    insight.mckId,


                priority:

                    "HIGH",


                action:

                    "INVESTIGATE",


                reason:

                    insight.description,


                confidence:

                    insight.confidence,


                timestamp:

                    Date.now()

            };

        }





        return {


            decisionId:

                `DECISION-${Date.now()}`,


            mckId:

                insight.mckId,


            priority:

                "LOW",


            action:

                "CONTINUE",


            reason:

                insight.description,


            confidence:

                insight.confidence,


            timestamp:

                Date.now()

        };

    }

}