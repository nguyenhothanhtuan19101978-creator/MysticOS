import type {
    GovernanceDecisionContract
}
from "../contracts/GovernanceDecisionContract";


export interface GovernanceDecisionView {

    approved:boolean;

    explanation:string;

    evidenceRequired:boolean;

}



export class GovernanceDecisionAdapter {


    adapt(
        decision:GovernanceDecisionContract
    )
    :
    GovernanceDecisionView
    {

        return {

            approved:
            decision.status === "APPROVED",

            explanation:
            decision.reason,

            evidenceRequired:
            decision.evidenceRequired

        };

    }

}
