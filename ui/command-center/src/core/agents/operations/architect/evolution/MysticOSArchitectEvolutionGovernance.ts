import type {
    MysticOSArchitectEvolutionProposal
} from "./MysticOSArchitectEvolutionProposal";

import type {
    MysticOSArchitectEvolutionDecision
} from "./MysticOSArchitectEvolutionDecision";

export class MysticOSArchitectEvolutionGovernance {

    evaluate(
        proposal:MysticOSArchitectEvolutionProposal
    ):MysticOSArchitectEvolutionDecision {

        if (
            !proposal.sealed
        ){

            throw new Error(
                "Only sealed evolution proposals may enter governance."
            );

        }

        const evidenceScore =
            Math.min(
                100,
                proposal.evidenceIds.length * 25
            );

        const riskScore =
            Math.round(
                (
                    proposal.operationalRisk +
                    proposal.constitutionalRisk
                ) / 2
            );

        const constitutionalIntegrity =
            proposal.constitutionalRisk <
            50;

        let decision:
            "ALLOW" |
            "REVIEW" |
            "DENY";

        let reason:string;

        if (
            !constitutionalIntegrity
        ){

            decision =
                "DENY";

            reason =
                "Evolution proposal crosses constitutional safety boundary.";

        }
        else if (
            riskScore >= 80
        ){

            decision =
                "DENY";

            reason =
                "Evolution risk is above autonomous execution threshold.";

        }
        else if (
            evidenceScore < 50
        ){

            decision =
                "REVIEW";

            reason =
                "Evolution proposal requires additional evidence.";

        }
        else if (
            proposal.expectedBenefit >
            riskScore &&
            proposal.reversibility >=
            60
        ){

            decision =
                "ALLOW";

            reason =
                "Evidence, benefit and reversibility satisfy governance requirements.";

        }
        else {

            decision =
                "REVIEW";

            reason =
                "Proposal requires additional governance review.";

        }

        return {

            decisionId:
                proposal.proposalId +
                "-decision-" +
                Date.now(),

            proposalId:
                proposal.proposalId,

            decision,

            evidenceScore,

            riskScore,

            constitutionalIntegrity,

            reason,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
