import type {
    MysticOSRealityVerification
} from "./MysticOSRealityVerification";

export type MysticOSRealityFeedbackType =
    | "SUCCESS"
    | "PARTIAL_SUCCESS"
    | "FAILURE"
    | "UNKNOWN";

export interface MysticOSRealityFeedback {

    feedbackId:string;

    decisionId:string;

    verificationId:string;

    type:MysticOSRealityFeedbackType;

    learningSignal:number;

    summary:string;

    requiresReconsideration:boolean;

    createdAt:number;

    sealed:boolean;

}

export class MysticOSRealityFeedbackFactory {

    create(
        verification:MysticOSRealityVerification
    ):MysticOSRealityFeedback {

        let type:
            MysticOSRealityFeedbackType;

        let learningSignal:number;

        let summary:string;

        switch (
            verification.verdict
        ){

            case "CONFIRMED":

                type =
                    "SUCCESS";

                learningSignal =
                    100;

                summary =
                    "Expected operational outcome was confirmed by reality.";

                break;

            case "PARTIALLY_CONFIRMED":

                type =
                    "PARTIAL_SUCCESS";

                learningSignal =
                    65;

                summary =
                    "Reality partially confirmed the expected outcome.";

                break;

            case "FAILED":

                type =
                    "FAILURE";

                learningSignal =
                    0;

                summary =
                    "Observed reality contradicted the expected outcome.";

                break;

            default:

                type =
                    "UNKNOWN";

                learningSignal =
                    50;

                summary =
                    "Reality evidence was insufficient for a reliable verdict.";

        }

        return {

            feedbackId:
                verification.verificationId +
                "-feedback",

            decisionId:
                verification.decisionId,

            verificationId:
                verification.verificationId,

            type,

            learningSignal,

            summary,

            requiresReconsideration:
                verification.verdict ===
                    "FAILED" ||
                verification.verdict ===
                    "INCONCLUSIVE",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
