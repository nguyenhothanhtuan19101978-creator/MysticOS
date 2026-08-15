import type {
    MysticOSArchitectPairEvolutionProposal
} from "./MysticOSArchitectPairEvolutionProposal";

import type {
    MysticOSArchitectPairEvolutionReview
} from "./MysticOSArchitectPairEvolutionReview";

export type MysticOSPairEvolutionDecision =
    | "ALLOW"
    | "REVIEW"
    | "DENY";

export interface MysticOSArchitectPairEvolutionDecision {

    decisionId:string;

    proposalId:string;

    pairId:string;

    decision:MysticOSPairEvolutionDecision;

    reason:string;

    proposerSupported:boolean;

    reviewerSupported:boolean;

    dissentDetected:boolean;

    constitutionalIntegrity:boolean;

    createdAt:number;

    sealed:boolean;

}

export class MysticOSArchitectPairEvolutionGovernance {

    evaluate(
        proposal:MysticOSArchitectPairEvolutionProposal,
        review:MysticOSArchitectPairEvolutionReview
    ):MysticOSArchitectPairEvolutionDecision {

        if (
            !proposal.sealed ||
            !review.sealed
        ){

            throw new Error(
                "Pair evolution requires sealed proposal and review."
            );

        }

        if (
            proposal.proposerId ===
            proposal.reviewerId
        ){

            throw new Error(
                "Architect cannot review its own evolution."
            );

        }

        const proposerSupported =
            proposal.proposerConfidence >=
            70;

        const reviewerSupported =
            review.decision ===
            "SUPPORT";

        const dissentDetected =
            review.decision !==
            "SUPPORT";

        let decision:
            "ALLOW" |
            "REVIEW" |
            "DENY";

        let reason:string;

        if (
            !proposal.constitutionalIntegrity
        ){

            decision =
                "DENY";

            reason =
                "Pair evolution violates constitutional integrity.";

        }
        else if (
            review.decision ===
            "REJECT"
        ){

            decision =
                "DENY";

            reason =
                "Reviewing architect rejected the evolution.";

        }
        else if (
            review.decision ===
            "CHALLENGE"
        ){

            decision =
                "REVIEW";

            reason =
                "Reviewing architect detected unresolved dissent.";

        }
        else if (
            proposerSupported &&
            reviewerSupported &&
            review.confidence >= 70 &&
            proposal.evidenceIds.length >= 2
        ){

            decision =
                "ALLOW";

            reason =
                "Both architects support evidence-backed evolution.";

        }
        else {

            decision =
                "REVIEW";

            reason =
                "Pair does not yet have sufficient agreement.";

        }

        return {

            decisionId:
                proposal.proposalId +
                "-pair-decision-" +
                Date.now(),

            proposalId:
                proposal.proposalId,

            pairId:
                proposal.pairId,

            decision,

            reason,

            proposerSupported,

            reviewerSupported,

            dissentDetected,

            constitutionalIntegrity:
                proposal.constitutionalIntegrity,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
