import type {
    MysticOSArchitectGovernanceResponse
} from "../feedback/MysticOSArchitectGovernanceResponse";

import type {
    MysticOSArchitectFeedbackEvent
} from "../feedback/MysticOSArchitectFeedbackEvent";

import type {
    MysticOSArchitectExperience
} from "./MysticOSArchitectExperience";

export class MysticOSArchitectExperienceMemoryEngine {

    record(
        response:MysticOSArchitectGovernanceResponse,
        feedback:MysticOSArchitectFeedbackEvent,
        originalRationale:string
    ):MysticOSArchitectExperience {

        if (
            !response.sealed ||
            !feedback.sealed
        ){

            throw new Error(
                "Only sealed governance artifacts may enter experience memory."
            );

        }

        let outcome:
            "SUCCESS"
            | "MODIFIED"
            | "FAILED"
            | "ESCALATED";

        switch (
            feedback.outcome
        ){

            case "ACCEPTED":
                outcome = "SUCCESS";
                break;

            case "MODIFIED":
                outcome = "MODIFIED";
                break;

            case "REJECTED":
                outcome = "FAILED";
                break;

            case "ESCALATED":
                outcome = "ESCALATED";
                break;

        }

        const counterfactualLesson =
            this.buildCounterfactualLesson(
                outcome,
                feedback
            );

        return {

            experienceId:
                feedback.feedbackId +
                "-experience-" +
                Date.now(),

            pairId:
                feedback.pairId,

            proposalId:
                feedback.proposalId,

            decisionId:
                feedback.decisionId,

            feedbackId:
                feedback.feedbackId,

            outcome,

            originalRationale,

            governanceRationale:
                feedback.governanceRationale,

            conditions:
                [
                    ...feedback.conditions
                ],

            requiredChanges:
                [
                    ...feedback.requiredChanges
                ],

            evidenceIds:
                [
                    ...feedback.evidenceIds
                ],

            learningSignals:
                [
                    ...feedback.learningSignals
                ],

            counterfactualLesson,

            confidence:
                response.confidence,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

    private buildCounterfactualLesson(
        outcome:
            "SUCCESS"
            | "MODIFIED"
            | "FAILED"
            | "ESCALATED",
        feedback:MysticOSArchitectFeedbackEvent
    ){

        switch (
            outcome
        ){

            case "SUCCESS":

                return
                    "Preserve the reasoning pattern while verifying that the same evidence conditions remain valid.";

            case "MODIFIED":

                return
                    "The reasoning direction was useful, but future proposals should incorporate governance constraints before submission.";

            case "FAILED":

                return
                    "Do not repeat the rejected reasoning path without materially new evidence or a changed architectural context.";

            case "ESCALATED":

                return
                    "When authoritative evidence is insufficient or conflicting, escalate rather than infer missing intent.";

        }

    }

}
