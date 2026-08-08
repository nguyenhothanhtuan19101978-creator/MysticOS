import type {
    MCKGovernanceRequest
} from "./MCKGovernanceContract";


import type {
    MCKGovernanceDecision
} from "./MCKGovernanceDecision";



export class MCKGovernanceApprovalGate {



    evaluate(
        request:
            MCKGovernanceRequest

    ):
        MCKGovernanceDecision {



        const approved =
            request.authority ===
            "FOUNDER"
            ||
            request.authority ===
            "SYSTEM";



        return {


            approved,


            reason:
                approved
                    ?
                    "Governance approval granted"
                    :
                    "Governance approval denied",



            timestamp:
                Date.now()


        };


    }

}