import type {
    MysticOSArchitectImprovementOpportunity
} from "./MysticOSArchitectImprovementOpportunity";

import type {
    MysticOSArchitectImprovementProposal
} from "./MysticOSArchitectImprovementProposal";

export class MysticOSArchitectImprovementRegistry {

    private readonly opportunities =
        new Map<
            string,
            MysticOSArchitectImprovementOpportunity
        >();

    private readonly proposals =
        new Map<
            string,
            MysticOSArchitectImprovementProposal
        >();

    registerOpportunity(
        opportunity:MysticOSArchitectImprovementOpportunity
    ){

        if (
            !opportunity.sealed
        ){

            throw new Error(
                "Only sealed opportunities may be registered."
            );

        }

        this.opportunities.set(
            opportunity.opportunityId,
            opportunity
        );

        return opportunity;

    }

    registerProposal(
        proposal:MysticOSArchitectImprovementProposal
    ){

        if (
            !proposal.sealed
        ){

            throw new Error(
                "Only sealed proposals may be registered."
            );

        }

        this.proposals.set(
            proposal.proposalId,
            proposal
        );

        return proposal;

    }

    getOpportunities(
        pairId:string,
        capabilityId:string
    ){

        return [
            ...this.opportunities.values()
        ].filter(
            opportunity =>
                opportunity.pairId === pairId &&
                opportunity.capabilityId === capabilityId
        );

    }

    getProposals(
        pairId:string
    ){

        return [
            ...this.proposals.values()
        ].filter(
            proposal =>
                proposal.pairId === pairId
        );

    }

}
