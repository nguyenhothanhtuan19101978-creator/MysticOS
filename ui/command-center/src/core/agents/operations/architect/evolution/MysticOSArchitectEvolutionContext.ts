import type {
    MysticOSArchitectEvolutionProposal
} from "./MysticOSArchitectEvolutionProposal";

import type {
    MysticOSArchitectEvolutionDecision
} from "./MysticOSArchitectEvolutionDecision";

export interface MysticOSArchitectEvolutionContext {

    pairId:string;

    proposals:
        MysticOSArchitectEvolutionProposal[];

    decisions:
        MysticOSArchitectEvolutionDecision[];

    allowedProposals:string[];

    reviewProposals:string[];

    deniedProposals:string[];

}

export class MysticOSArchitectEvolutionContextBuilder {

    build(
        pairId:string,
        proposals:MysticOSArchitectEvolutionProposal[],
        decisions:MysticOSArchitectEvolutionDecision[]
    ):MysticOSArchitectEvolutionContext {

        const pairProposals =
            proposals.filter(
                proposal =>
                    proposal.pairId ===
                    pairId
            );

        const pairProposalIds =
            new Set(
                pairProposals.map(
                    proposal =>
                        proposal.proposalId
                )
            );

        const pairDecisions =
            decisions.filter(
                decision =>
                    pairProposalIds.has(
                        decision.proposalId
                    )
            );

        return {

            pairId,

            proposals:
                pairProposals,

            decisions:
                pairDecisions,

            allowedProposals:
                pairDecisions
                    .filter(
                        decision =>
                            decision.decision ===
                            "ALLOW"
                    )
                    .map(
                        decision =>
                            decision.proposalId
                    ),

            reviewProposals:
                pairDecisions
                    .filter(
                        decision =>
                            decision.decision ===
                            "REVIEW"
                    )
                    .map(
                        decision =>
                            decision.proposalId
                    ),

            deniedProposals:
                pairDecisions
                    .filter(
                        decision =>
                            decision.decision ===
                            "DENY"
                    )
                    .map(
                        decision =>
                            decision.proposalId
                    )

        };

    }

}
