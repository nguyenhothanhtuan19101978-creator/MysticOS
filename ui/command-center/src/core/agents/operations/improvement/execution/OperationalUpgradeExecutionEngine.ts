import type {
    OperationalUpgradeExecutionPlan
} from "./OperationalUpgradeExecutionPlan";

import type {
    OperationalUpgradeExecutionContext
} from "./OperationalUpgradeExecutionContext";

export class OperationalUpgradeExecutionEngine {

    createPlan(
        context:OperationalUpgradeExecutionContext
    ):OperationalUpgradeExecutionPlan {

        const planId =
            "upgrade-plan-" +
            Date.now();

        if (
            !context.agentId ||
            !context.recommendationId ||
            !context.targetCapability
        ) {

            return {

                planId,

                recommendationId:
                    context.recommendationId,

                targetCapability:
                    context.targetCapability,

                executionMode:
                    "BLOCKED",

                constitutionImpact:
                    context.constitutionImpact,

                requiresFounderApproval:true

            };

        }

        if (
            context.governanceDecision ===
            "BLOCK"
        ) {

            return {

                planId,

                recommendationId:
                    context.recommendationId,

                targetCapability:
                    context.targetCapability,

                executionMode:
                    "BLOCKED",

                constitutionImpact:
                    context.constitutionImpact,

                requiresFounderApproval:
                    true

            };

        }

        if (
            context.governanceDecision ===
            "REVIEW"
        ) {

            return {

                planId,

                recommendationId:
                    context.recommendationId,

                targetCapability:
                    context.targetCapability,

                executionMode:
                    "REVIEW_REQUIRED",

                constitutionImpact:
                    context.constitutionImpact,

                requiresFounderApproval:
                    true

            };

        }

        if (
            context.constitutionImpact
        ) {

            return {

                planId,

                recommendationId:
                    context.recommendationId,

                targetCapability:
                    context.targetCapability,

                executionMode:
                    "REVIEW_REQUIRED",

                constitutionImpact:true,

                requiresFounderApproval:true

            };

        }

        return {

            planId,

            recommendationId:
                context.recommendationId,

            targetCapability:
                context.targetCapability,

            executionMode:
                "AUTHORIZED",

            constitutionImpact:false,

            requiresFounderApproval:false

        };

    }

}
