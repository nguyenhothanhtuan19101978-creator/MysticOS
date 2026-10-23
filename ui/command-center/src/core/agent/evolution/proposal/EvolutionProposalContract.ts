export type EvolutionProposalStatus =

    "CREATED" |
    "PENDING_REVIEW" |
    "APPROVED" |
    "REJECTED";



export interface EvolutionProposalContract {


    proposalId:

        string;



    observationId:

        string;



    sourceAgent:

        string;



    targetArea:

        string;



    improvement:

        string;



    expectedBenefit:

        string;



    confidence:

        number;



    status:

        EvolutionProposalStatus;



    createdAt:

        number;

}