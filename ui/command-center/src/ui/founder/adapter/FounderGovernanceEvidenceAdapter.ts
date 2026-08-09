import type {

    FounderGovernanceContract

}
from "../governance/FounderGovernanceContract";



export interface GovernanceEvidence {


    evidenceId:

        string;



    source:

        string;



    valid:

        boolean;

}



export function createGovernanceEvidence(

    governance:

        FounderGovernanceContract

): GovernanceEvidence {



    return {


        evidenceId:

            governance.id,



        source:

            "CONSTITUTION_BOUNDARY",



        valid:

            governance.allowed

    };

}