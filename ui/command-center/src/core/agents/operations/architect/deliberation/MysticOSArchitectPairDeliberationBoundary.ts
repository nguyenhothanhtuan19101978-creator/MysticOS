import type {
    MysticOSArchitectDeliberationOutcome
} from "./MysticOSArchitectDeliberationOutcome";

export class MysticOSArchitectPairDeliberationBoundary {

    canProceed(
        outcome:MysticOSArchitectDeliberationOutcome
    ){

        if (
            !outcome.sealed
        ){

            throw new Error(
                "Unsealed deliberation outcome cannot proceed."
            );

        }

        return {

            proposalId:
                outcome.proposalId,

            proceed:
                outcome.outcome ===
                "CONSENSUS",

            requiresGovernance:
                outcome.outcome ===
                "CONSENSUS",

            blockedByDissent:
                outcome.outcome ===
                "DISSENT",

            requiresMoreEvidence:
                outcome.outcome ===
                "INCONCLUSIVE",

            confidence:
                outcome.consensusConfidence

        };

    }

}
