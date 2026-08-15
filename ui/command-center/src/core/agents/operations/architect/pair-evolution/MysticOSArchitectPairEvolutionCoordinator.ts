import type {
    MysticOSArchitectPairEvolutionProposal
} from "./MysticOSArchitectPairEvolutionProposal";

import type {
    MysticOSArchitectPairEvolutionReview
} from "./MysticOSArchitectPairEvolutionReview";

import type {
    MysticOSArchitectPairEvolutionDecision
} from "./MysticOSArchitectPairEvolutionGovernance";

export class MysticOSArchitectPairEvolutionCoordinator {

    coordinate(
        proposal:MysticOSArchitectPairEvolutionProposal,
        review:MysticOSArchitectPairEvolutionReview,
        decision:MysticOSArchitectPairEvolutionDecision
    ){

        if (
            !proposal.sealed ||
            !review.sealed ||
            !decision.sealed
        ){

            throw new Error(
                "Pair evolution coordination requires sealed artifacts."
            );

        }

        return {

            pairId:
                proposal.pairId,

            proposalId:
                proposal.proposalId,

            proposerId:
                proposal.proposerId,

            reviewerId:
                proposal.reviewerId,

            capabilityId:
                proposal.capabilityId,

            decision:
                decision.decision,

            dissentDetected:
                decision.dissentDetected,

            executionAllowed:
                decision.decision ===
                "ALLOW",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
