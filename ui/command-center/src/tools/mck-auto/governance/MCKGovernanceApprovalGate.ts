import type {
    MCKGovernanceRequest
} from "./MCKGovernanceContract";


import type {
    MCKGovernanceDecision
} from "./MCKGovernanceDecision";


import {
    MCKAuthorityCheck
} from "./checks/MCKAuthorityCheck";


import {
    MCKEvidenceCheck
} from "./checks/MCKEvidenceCheck";


import {
    MCKConstitutionAlignmentCheck
} from "./checks/MCKConstitutionAlignmentCheck";



export class MCKGovernanceApprovalGate {



    evaluate(
        request:
            MCKGovernanceRequest

    ):
        MCKGovernanceDecision {



        const authority =
            new MCKAuthorityCheck()
                .verify(
                    request.authority
                );



        const evidence =
            new MCKEvidenceCheck()
                .verify(
                    "MCK-EVIDENCE-001"
                );



        const constitution =
            new MCKConstitutionAlignmentCheck()
                .verify(
                    true
                );



        const approved =
            authority.valid
            &&
            evidence.available
            &&
            constitution.aligned;



        return {


            approved,


            reason:
                approved
                    ?
                    "Constitutional governance approval granted"
                    :
                    "Governance approval rejected",



            timestamp:
                Date.now()


        };


    }


}