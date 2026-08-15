import type {
    MysticOSArchitectProposal
} from "./MysticOSArchitectProposal";

export class MysticOSArchitectProposalRegistry {

    private readonly proposals =
        new Map<
            string,
            MysticOSArchitectProposal
        >();

    register(
        proposal:MysticOSArchitectProposal
    ){

        if (
            !proposal.sealed
        ){

            throw new Error(
                "Only sealed proposals may enter the registry."
            );

        }

        this.proposals.set(
            proposal.proposalId,
            proposal
        );

        return proposal;

    }

    get(
        proposalId:string
    ){

        return this.proposals.get(
            proposalId
        );

    }

    getPairProposals(
        pairId:string
    ){

        return [
            ...this.proposals.values()
        ].filter(
            proposal =>
                proposal.pairId ===
                pairId
        );

    }

    getCounterProposal(
        originalProposalId:string
    ){

        return [
            ...this.proposals.values()
        ].find(
            proposal =>
                proposal.basedOnProposalId ===
                originalProposalId
        );

    }

}
