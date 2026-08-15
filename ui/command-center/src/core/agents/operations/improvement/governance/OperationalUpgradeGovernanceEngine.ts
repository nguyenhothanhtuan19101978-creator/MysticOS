import type {
    OperationalUpgradeGovernanceDecision
} from "./OperationalUpgradeGovernanceDecision";

import type {
    OperationalUpgradeGovernancePolicy
} from "./OperationalUpgradeGovernancePolicy";

import type {
    OperationalUpgradeGovernanceContext
} from "./OperationalUpgradeGovernanceContext";

export class OperationalUpgradeGovernanceEngine {

    constructor(
        private readonly policy:
            OperationalUpgradeGovernancePolicy = {

                minimumConfidence:80,

                maximumAutoRisk:30,

                minimumBenefitForAllow:75

            }
    ) {}

    evaluate(
        context:OperationalUpgradeGovernanceContext
    ):OperationalUpgradeGovernanceDecision {

        if (
            !context.recommendationId ||
            !context.agentId
        ) {

            return {

                recommendationId:
                    context.recommendationId,

                decision:
                    "BLOCK",

                reason:
                    "Missing governance identity.",

                governanceRequired:true

            };

        }

        if (
            !context.evidenceAvailable
        ) {

            return {

                recommendationId:
                    context.recommendationId,

                decision:
                    "BLOCK",

                reason:
                    "Upgrade evidence is unavailable.",

                governanceRequired:true

            };

        }

        if (
            context.confidence <
            this.policy.minimumConfidence
        ) {

            return {

                recommendationId:
                    context.recommendationId,

                decision:
                    "REVIEW",

                reason:
                    "Prediction confidence is below governance threshold.",

                governanceRequired:true

            };

        }

        if (
            context.expectedRisk >
            this.policy.maximumAutoRisk
        ) {

            return {

                recommendationId:
                    context.recommendationId,

                decision:
                    "REVIEW",

                reason:
                    "Expected risk exceeds autonomous governance threshold.",

                governanceRequired:true

            };

        }

        if (
            context.expectedBenefit <
            this.policy.minimumBenefitForAllow
        ) {

            return {

                recommendationId:
                    context.recommendationId,

                decision:
                    "REVIEW",

                reason:
                    "Expected benefit does not meet governance threshold.",

                governanceRequired:true

            };

        }

        return {

            recommendationId:
                context.recommendationId,

            decision:
                "ALLOW",

            reason:
                "Evidence, confidence, risk and expected benefit satisfy governance policy.",

            governanceRequired:true

        };

    }

}
