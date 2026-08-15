import type {
    MysticOSArchitectImprovementProposal
} from "./MysticOSArchitectImprovementProposal";

export class MysticOSArchitectImprovementGovernance {

    evaluate(
        proposal:MysticOSArchitectImprovementProposal
    ):MysticOSArchitectImprovementProposal {

        if (
            !proposal.sealed
        ){

            throw new Error(
                "Only sealed improvement proposals may enter governance."
            );

        }

        const evidenceScore =
            Math.min(
                100,
                proposal.evidenceIds.length * 25
            );

        if (
            proposal.risk >= 80
        ){

            return {

                ...proposal,

                governanceStatus:
                    "DENY"

            };

        }

        if (
            evidenceScore < 50
        ){

            return {

                ...proposal,

                governanceStatus:
                    "REVIEW"

            };

        }

        if (
            proposal.expectedBenefit >
            proposal.risk
        ){

            return {

                ...proposal,

                governanceStatus:
                    "ALLOW"

            };

        }

        return {

            ...proposal,

            governanceStatus:
                "REVIEW"

        };

    }

}
