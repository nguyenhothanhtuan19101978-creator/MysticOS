import type {
    MysticOSArchitectFeedbackEvent
} from "./MysticOSArchitectFeedbackEvent";

export class MysticOSArchitectFeedbackBoundary {

    canEnterLearning(
        feedback:MysticOSArchitectFeedbackEvent
    ){

        if (
            !feedback.sealed
        ){

            return {

                allowed:false,

                reason:
                    "Unsealed feedback cannot enter architect learning."

            };

        }

        if (
            feedback.learningSignals.length ===
            0
        ){

            return {

                allowed:false,

                reason:
                    "Feedback must contain at least one learning signal."

            };

        }

        return {

            allowed:true,

            reason:
                "Governance feedback is structurally valid for architect learning."

        };

    }

    requiresReplanning(
        feedback:MysticOSArchitectFeedbackEvent
    ){

        return (
            feedback.outcome ===
            "MODIFIED" ||
            feedback.outcome ===
            "REJECTED" ||
            feedback.outcome ===
            "ESCALATED"
        );

    }

}
