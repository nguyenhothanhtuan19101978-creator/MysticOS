import type {

    MCKAgentDecisionProposal

} from "../decision/MCKAgentDecisionContract";


import type {

    MCKAgentExecutionPlan

} from "./MCKAgentPlanningContract";



export class MCKAgentRecommendationPlanningEngine {



    createPlan(

        decision:

            MCKAgentDecisionProposal

    ):

        MCKAgentExecutionPlan {



        return {


            planId:

                `PLAN-${Date.now()}`,


            mckId:

                decision.mckId,


            objective:

                decision.reason,


            steps: [


                {


                    stepId:

                        "STEP-001",


                    action:

                        decision.action,


                    description:

                        decision.reason,


                    priority:

                        decision.priority

                }


            ],



            confidence:

                decision.confidence,


            createdAt:

                Date.now()

        };

    }

}