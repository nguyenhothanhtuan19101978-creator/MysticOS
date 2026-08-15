import type {
    MysticOSArchitectImprovementProposal
} from "./MysticOSArchitectImprovementProposal";

export class MysticOSArchitectImprovementGovernanceBoundary {

    evaluate(
        proposal:MysticOSArchitectImprovementProposal,
        deliberationOutcome:
            "CONSENSUS"
            | "DISSENT"
            | "INCONCLUSIVE"
    ){

        if (
            !proposal.sealed
        ){

            throw new Error(
                "Unsealed improvement proposal cannot enter governance."
            );

        }

        if (
            deliberationOutcome !==
            "CONSENSUS"
        ){

            return {

                allowed:
                    false,

                status:
                    "BLOCKED",

                reason:
                    deliberationOutcome ===
                    "DISSENT"
                        ? "Architect dissent blocks autonomous improvement."
                        : "Incomplete deliberation blocks autonomous improvement."

            };

        }

        return {

            allowed:
                true,

            status:
                "GOVERNANCE_REQUIRED",

            reason:
                "Architect consensus permits governance review but does not bypass it."

        };

    }

}
