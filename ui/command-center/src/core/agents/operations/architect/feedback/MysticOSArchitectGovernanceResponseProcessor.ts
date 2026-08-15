import type {
    MysticOSArchitectGovernanceResponse
} from "./MysticOSArchitectGovernanceResponse";

import type {
    MysticOSArchitectFeedbackEvent
} from "./MysticOSArchitectFeedbackEvent";

export class MysticOSArchitectGovernanceResponseProcessor {

    process(
        response:MysticOSArchitectGovernanceResponse
    ):MysticOSArchitectFeedbackEvent {

        if (
            !response.sealed
        ){

            throw new Error(
                "Unsealed governance response cannot enter architect feedback."
            );

        }

        let outcome:
            "ACCEPTED"
            | "MODIFIED"
            | "REJECTED"
            | "ESCALATED";

        let learningSignals:string[];

        switch (
            response.action
        ){

            case "ALLOW":

                outcome =
                    "ACCEPTED";

                learningSignals =
                    [
                        "Architect proposal aligned with governance.",
                        "Preserve successful reasoning path.",
                        "Record evidence-to-decision relationship."
                    ];

                break;

            case "CONDITIONAL":

                outcome =
                    "MODIFIED";

                learningSignals =
                    [
                        "Architect reasoning was directionally valid.",
                        "Governance constraints must become future planning inputs.",
                        "Conditions must be incorporated into subsequent proposals."
                    ];

                break;

            case "REJECT":

                outcome =
                    "REJECTED";

                learningSignals =
                    [
                        "Architect proposal failed governance requirements.",
                        "Record rejection rationale.",
                        "Avoid repeating rejected reasoning without new evidence."
                    ];

                break;

            case "ESCALATE":

                outcome =
                    "ESCALATED";

                learningSignals =
                    [
                        "Evidence was insufficient or conflicting.",
                        "Do not infer missing governance intent.",
                        "Escalation becomes a future evidence requirement."
                    ];

                break;

        }

        return {

            feedbackId:
                response.responseId +
                "-feedback-" +
                Date.now(),

            pairId:
                response.pairId,

            proposalId:
                response.proposalId,

            decisionId:
                response.decisionId,

            responseId:
                response.responseId,

            outcome,

            governanceRationale:
                response.rationale,

            conditions:
                [
                    ...response.conditions
                ],

            requiredChanges:
                [
                    ...response.requiredChanges
                ],

            evidenceIds:
                [
                    ...response.governanceEvidenceIds
                ],

            learningSignals,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
