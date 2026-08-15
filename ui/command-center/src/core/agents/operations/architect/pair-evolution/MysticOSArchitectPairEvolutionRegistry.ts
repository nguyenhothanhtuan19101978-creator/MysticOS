import type {
    MysticOSArchitectPairEvolutionProposal
} from "./MysticOSArchitectPairEvolutionProposal";

import type {
    MysticOSArchitectPairEvolutionReview
} from "./MysticOSArchitectPairEvolutionReview";

import type {
    MysticOSArchitectPairEvolutionDecision
} from "./MysticOSArchitectPairEvolutionGovernance";

export class MysticOSArchitectPairEvolutionRegistry {

    private readonly proposals =
        new Map<
            string,
            MysticOSArchitectPairEvolutionProposal
        >();

    private readonly reviews =
        new Map<
            string,
            MysticOSArchitectPairEvolutionReview
        >();

    private readonly decisions =
        new Map<
            string,
            MysticOSArchitectPairEvolutionDecision
        >();

    registerProposal(
        proposal:MysticOSArchitectPairEvolutionProposal
    ){

        this.proposals.set(
            proposal.proposalId,
            proposal
        );

        return proposal;

    }

    registerReview(
        review:MysticOSArchitectPairEvolutionReview
    ){

        this.reviews.set(
            review.reviewId,
            review
        );

        return review;

    }

    registerDecision(
        decision:MysticOSArchitectPairEvolutionDecision
    ){

        this.decisions.set(
            decision.decisionId,
            decision
        );

        return decision;

    }

    getPairHistory(
        pairId:string
    ){

        const proposals =
            [
                ...this.proposals.values()
            ].filter(
                proposal =>
                    proposal.pairId ===
                    pairId
            );

        const proposalIds =
            new Set(
                proposals.map(
                    proposal =>
                        proposal.proposalId
                )
            );

        return {

            proposals,

            reviews:
                [
                    ...this.reviews.values()
                ].filter(
                    review =>
                        proposalIds.has(
                            review.proposalId
                        )
                ),

            decisions:
                [
                    ...this.decisions.values()
                ].filter(
                    decision =>
                        proposalIds.has(
                            decision.proposalId
                        )
                )

        };

    }

}
