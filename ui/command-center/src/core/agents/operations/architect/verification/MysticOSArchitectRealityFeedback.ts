import type {
    MysticOSArchitectEvolutionVerification
} from "./MysticOSArchitectEvolutionVerification";

export interface MysticOSArchitectRealityFeedback {

    feedbackId:string;

    executionId:string;

    capabilityId:string;

    verificationStatus:
        "PASS"
        | "FAIL"
        | "INCONCLUSIVE";

    learningSignal:
        "POSITIVE"
        | "NEGATIVE"
        | "INSUFFICIENT";

    recommendation:
        "ACTIVATE"
        | "ROLLBACK"
        | "CONTINUE_OBSERVATION";

    verificationId:string;

    createdAt:number;

    sealed:boolean;

}

export class MysticOSArchitectRealityFeedbackBuilder {

    build(
        verification:MysticOSArchitectEvolutionVerification
    ):MysticOSArchitectRealityFeedback {

        if (
            !verification.sealed
        ){

            throw new Error(
                "Reality feedback requires sealed verification."
            );

        }

        const learningSignal =
            verification.status ===
            "PASS"
                ? "POSITIVE"
                : verification.status ===
                  "FAIL"
                    ? "NEGATIVE"
                    : "INSUFFICIENT";

        const recommendation =
            verification.status ===
            "PASS"
                ? "ACTIVATE"
                : verification.status ===
                  "FAIL"
                    ? "ROLLBACK"
                    : "CONTINUE_OBSERVATION";

        return {

            feedbackId:
                verification.verificationId +
                "-feedback",

            executionId:
                verification.executionId,

            capabilityId:
                verification.capabilityId,

            verificationStatus:
                verification.status,

            learningSignal,

            recommendation,

            verificationId:
                verification.verificationId,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
