import type {
    MysticOSArchitectDecision
} from "./MysticOSArchitectDecision";

import type {
    MysticOSArchitectDecisionSynthesisInput
} from "./MysticOSArchitectDecisionSynthesisInput";

export class MysticOSArchitectDecisionSynthesisEngine {

    synthesize(
        input:MysticOSArchitectDecisionSynthesisInput
    ):MysticOSArchitectDecision {

        if (
            !input.sealed
        ){

            throw new Error(
                "Unsealed synthesis input cannot produce a decision."
            );

        }

        let action:
            "PROCEED"
            | "PROCEED_WITH_CONDITIONS"
            | "REJECT"
            | "ESCALATE";

        let rationale:string;

        let executionAuthorized =
            false;

        if (
            input.arbitrationDecision ===
            "REJECT"
        ){

            action =
                "REJECT";

            rationale =
                "Constitutional arbitration rejected the disputed architectural path.";

        }
        else if (
            input.arbitrationDecision ===
            "ESCALATE"
        ){

            action =
                "ESCALATE";

            rationale =
                "Authoritative evidence was insufficient or conflicting; governance escalation is mandatory.";

        }
        else if (
            input.arbitrationDecision ===
            "CONDITIONAL"
        ){

            action =
                "PROCEED_WITH_CONDITIONS";

            rationale =
                "Architectural progression is viable only under explicit governance conditions.";

        }
        else if (
            input.arbitrationDecision ===
            "ALLOW"
        ){

            action =
                "PROCEED";

            rationale =
                "The architect pair and authoritative arbitration evidence permit progression.";

        }
        else {

            action =
                "ESCALATE";

            rationale =
                "No authoritative arbitration result exists.";

        }

        if (
            action ===
            "PROCEED"
        ){

            executionAuthorized =
                false;

        }

        return {

            decisionId:
                input.proposalId +
                "-decision-" +
                Date.now(),

            pairId:
                input.pairId,

            proposalId:
                input.proposalId,

            action,

            rationale,

            conditions:
                [
                    ...input.arbitrationConditions
                ],

            evidenceIds:
                [
                    ...input.evidenceIds
                ],

            architectReviewIds:
                [
                    ...input.architectReviewIds
                ],

            dissentIds:
                [
                    ...input.dissentIds
                ],

            arbitrationId:
                input.arbitrationId,

            founderIntentVerified:
                input.founderIntentVerified,

            confidence:
                input.confidence,

            executionAuthorized,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
