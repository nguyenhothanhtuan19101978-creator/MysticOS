import type {
    FounderIntentContract
} from "../intent/FounderIntentContract";



export type ConstitutionProposalStatus =

    | "CREATED"
    | "UNDER_REVIEW";



export interface FounderConstitutionProposal {


    proposalId:

        string;



    founderId:

        string;



    intentId:

        string;



    description:

        string;



    status:

        ConstitutionProposalStatus;



    createdAt:

        number;



}



export class FounderConstitutionGateway {



    createProposal(

        intent:

            FounderIntentContract

    ):

        FounderConstitutionProposal {



        return {


            proposalId:

                `CONSTITUTION-${Date.now()}`,



            founderId:

                intent.founderId,



            intentId:

                intent.intentId,



            description:

                intent.description,



            status:

                "CREATED",



            createdAt:

                Date.now()


        };


    }


}