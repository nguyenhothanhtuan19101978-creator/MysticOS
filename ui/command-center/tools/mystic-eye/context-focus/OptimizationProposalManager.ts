export interface OptimizationProposal {

    proposal: string;

    impact: string;

}


export class OptimizationProposalManager {


    create(
        analysis: unknown
    ): OptimizationProposal {


        return {

            proposal:
                "optimization-improvement",

            impact:
                "low-risk"

        };

    }


}
