import type {
    MysticOSArchitectPlan
} from "../planning/MysticOSArchitectPlan";

import type {
    MysticOSArchitectVerificationResult
} from "../verification/MysticOSArchitectVerificationResult";

import type {
    MysticOSArchitectLearningFeedback
} from "./MysticOSArchitectLearningFeedback";

export class MysticOSArchitectLearningFeedbackEngine {

    build(
        plan:
            MysticOSArchitectPlan,

        verification:
            MysticOSArchitectVerificationResult
    ):MysticOSArchitectLearningFeedback {

        let outcome:
            "SUCCESS"
            | "PARTIAL"
            | "FAILED";

        if (
            verification.status ===
            "VERIFIED"
        ){

            outcome =
                "SUCCESS";

        } else if (
            verification.status ===
            "PARTIAL"
        ){

            outcome =
                "PARTIAL";

        } else {

            outcome =
                "FAILED";

        }

        const lessons:string[] = [];

        const reusablePatterns:string[] = [];

        const improvementSignals:string[] = [];

        if (
            outcome ===
            "SUCCESS"
        ){

            lessons.push(
                "Planned execution aligned with observed reality."
            );

            reusablePatterns.push(
                "The validated execution sequence is reusable evidence."
            );

        }

        if (
            outcome ===
            "PARTIAL"
        ){

            lessons.push(
                "Execution produced only partial alignment with reality."
            );

            improvementSignals.push(
                "Investigate failed steps before repeating the plan."
            );

        }

        if (
            outcome ===
            "FAILED"
        ){

            lessons.push(
                "Execution could not be reconciled with observed reality."
            );

            improvementSignals.push(
                "Do not reuse the failed execution pattern without additional evidence."
            );

        }

        if (
            verification.failedSteps.length > 0
        ){

            improvementSignals.push(
                "Review failed execution steps: " +
                verification.failedSteps.join(", ")
            );

        }

        return {

            feedbackId:
                "learning-feedback-" +
                Date.now(),

            planId:
                plan.planId,

            cycleId:
                plan.cycleId,

            outcome,

            realityAlignment:
                verification.realityAlignment,

            verifiedSteps:
                verification.verifiedSteps,

            failedSteps:
                verification.failedSteps,

            lessons,

            reusablePatterns,

            improvementSignals,

            memoryEligible:
                verification.learningEligible,

            createdAt:
                Date.now()

        };

    }

}
