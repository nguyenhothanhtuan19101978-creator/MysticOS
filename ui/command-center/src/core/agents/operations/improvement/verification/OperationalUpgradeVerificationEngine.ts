import type {
    OperationalUpgradeVerification
} from "./OperationalUpgradeVerification";

import type {
    OperationalUpgradeVerificationContext
} from "./OperationalUpgradeVerificationContext";

export class OperationalUpgradeVerificationEngine {

    private readonly minimumConfidence:number = 80;

    verify(
        context:OperationalUpgradeVerificationContext
    ):OperationalUpgradeVerification {

        const verificationId =
            "verification-" +
            Date.now();

        const improvementDelta =
            context.observedScore -
            context.baselineScore;

        if (
            !context.planId
        ) {

            return {

                verificationId,

                planId:
                    context.planId,

                status:
                    "INCONCLUSIVE",

                baselineScore:
                    context.baselineScore,

                observedScore:
                    context.observedScore,

                improvementDelta,

                confidence:
                    context.confidence

            };

        }

        if (
            !context.evidenceAvailable
        ) {

            return {

                verificationId,

                planId:
                    context.planId,

                status:
                    "INCONCLUSIVE",

                baselineScore:
                    context.baselineScore,

                observedScore:
                    context.observedScore,

                improvementDelta,

                confidence:
                    context.confidence

            };

        }

        if (
            context.confidence <
            this.minimumConfidence
        ) {

            return {

                verificationId,

                planId:
                    context.planId,

                status:
                    "INCONCLUSIVE",

                baselineScore:
                    context.baselineScore,

                observedScore:
                    context.observedScore,

                improvementDelta,

                confidence:
                    context.confidence

            };

        }

        let status:
            | "IMPROVED"
            | "UNCHANGED"
            | "REGRESSED";

        if (
            improvementDelta > 0
        ) {

            status =
                "IMPROVED";

        } else if (
            improvementDelta === 0
        ) {

            status =
                "UNCHANGED";

        } else {

            status =
                "REGRESSED";

        }

        return {

            verificationId,

            planId:
                context.planId,

            status,

            baselineScore:
                context.baselineScore,

            observedScore:
                context.observedScore,

            improvementDelta,

            confidence:
                context.confidence

        };

    }

}
