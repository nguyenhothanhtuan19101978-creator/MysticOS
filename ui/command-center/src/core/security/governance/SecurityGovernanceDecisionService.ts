import type {
    ThreatGovernanceReviewRequest
}
from "./ThreatGovernanceReviewTypes";


import type {
    SecurityGovernanceDecision
}
from "./SecurityGovernanceDecisionTypes";



export class SecurityGovernanceDecisionService {



    createDecision(

        request:ThreatGovernanceReviewRequest

    ):SecurityGovernanceDecision {


        return {

            id:
                crypto.randomUUID(),


            reviewRequest:
                request,


            status:
                "DEFERRED",


            rationale:
                "Awaiting Founder governance review",


            decidedAt:
                Date.now()

        };

    }


}



export const securityGovernanceDecisionService =

    new SecurityGovernanceDecisionService();
