import type {

    EvolutionObservationContract

} from "../observation/EvolutionObservationContract";


import type {

    EvolutionProposalContract

} from "./EvolutionProposalContract";



export class EvolutionProposalEngine {



    private readonly proposals:

        EvolutionProposalContract[] = [];



    createProposal(

        observation:

            EvolutionObservationContract

    ): EvolutionProposalContract {



        const proposal:

            EvolutionProposalContract = {



            proposalId:

                crypto.randomUUID(),



            observationId:

                observation.observationId,



            sourceAgent:

                observation.sourceAgent,



            targetArea:

                observation.targetArea,



            improvement:

                this.generateImprovement(

                    observation

                ),



            expectedBenefit:

                this.generateBenefit(

                    observation

                ),



            confidence:

                observation.confidence,



            status:

                "CREATED",



            createdAt:

                Date.now()

        };



        this.proposals.push(

            proposal

        );



        return proposal;

    }



    submitForReview(

        proposalId:

            string

    ):

        EvolutionProposalContract | undefined {



        const proposal =

            this.find(

                proposalId

            );



        if (!proposal) {

            return undefined;

        }



        proposal.status =

            "PENDING_REVIEW";



        return proposal;

    }



    getHistory():

        EvolutionProposalContract[] {



        return [

            ...this.proposals

        ];

    }



    private generateImprovement(

        observation:

            EvolutionObservationContract

    ): string {



        return (

            `Improve ${observation.targetArea}: ${observation.issue}`

        );

    }



    private generateBenefit(

        observation:

            EvolutionObservationContract

    ): string {



        return (

            `Reduce impact level ${observation.impact} through optimization`

        );

    }



    private find(

        id:

            string

    ) {



        return this.proposals.find(

            item =>

                item.proposalId === id

        );

    }

}