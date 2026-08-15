import type {
    MysticOSArchitectImprovementClosure
} from "./MysticOSArchitectImprovementClosure";

export class MysticOSArchitectLearningFeedbackAdapter {

    toLearningSignal(
        closure:MysticOSArchitectImprovementClosure
    ){

        if (
            !closure.sealed
        ){

            throw new Error(
                "Unsealed closure cannot produce learning."
            );

        }

        return {

            signalId:
                closure.closureId +
                "-learning",

            pairId:
                closure.pairId,

            capabilityId:
                closure.capabilityId,

            type:
                closure.learningSignal ===
                "POSITIVE"
                    ? "SUCCESS"
                    : closure.learningSignal ===
                      "NEGATIVE"
                        ? "REGRESSION"
                        : "INSUFFICIENT_EVIDENCE",

            sourceExecutionId:
                closure.executionId,

            sourceVerificationId:
                closure.verificationId,

            sourceDeliberationId:
                null,

            lesson:
                closure.reason,

            confidence:
                closure.learningSignal ===
                "POSITIVE"
                    ? 90
                    : closure.learningSignal ===
                      "NEGATIVE"
                        ? 95
                        : 40,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
