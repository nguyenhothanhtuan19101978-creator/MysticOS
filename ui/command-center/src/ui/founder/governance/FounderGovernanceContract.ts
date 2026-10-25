export type FounderGovernanceState =

    | "PENDING"

    | "VALIDATED"

    | "APPROVED"

    | "DENIED";



export interface FounderGovernanceContract {


    id:

        string;



    commandId:

        string;



    state:

        FounderGovernanceState;



    constitutionEvidence:

        string;



    allowed:

        boolean;

}