import type {

    SecurityGovernanceDecision

}
from "../governance/SecurityGovernanceDecisionTypes";



import type {

    SecurityResponsePlan

}
from "./SecurityResponseTypes";





export class SecurityResponsePlanner {



    createPlan(

        decision:SecurityGovernanceDecision

    ):SecurityResponsePlan {



        return {


            id:

                crypto.randomUUID(),


            decisionId:

                decision.id,


            action:

                decision.status === "APPROVED"

                    ? "REQUEST_REVIEW"

                    : "LOG_ONLY",


            reason:

                decision.rationale,


            approved:

                decision.status === "APPROVED",


            createdAt:

                Date.now()


        };


    }


}





export const securityResponsePlanner =

    new SecurityResponsePlanner();
