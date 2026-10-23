export type EvolutionProposalStatus =

    | "DRAFT"

    | "REVIEW"

    | "APPROVED"

    | "REJECTED";



export interface ConstitutionEvolutionProposal {


    constitutionId:

        string;


    proposalId:

        string;


    sourceLearning:

        string;


    targetArea:

        string;


    status:

        EvolutionProposalStatus;


    confidence:

        number;


    createdAt:

        number;

}