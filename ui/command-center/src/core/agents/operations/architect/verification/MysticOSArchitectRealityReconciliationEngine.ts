import type {
    MysticOSArchitectPlan
} from "../planning/MysticOSArchitectPlan";

import type {
    MysticOSArchitectExecutionReceipt
} from "../execution/MysticOSArchitectExecutionGateResult";

import type {
    MysticOSArchitectRealityObservation,
    MysticOSArchitectVerificationResult
} from "./MysticOSArchitectVerificationResult";

export class MysticOSArchitectRealityReconciliationEngine {

    verify(
        plan:
            MysticOSArchitectPlan,

        receipt:
            MysticOSArchitectExecutionReceipt,

        observations:
            MysticOSArchitectRealityObservation[]
    ):MysticOSArchitectVerificationResult {

        const executed =
            new Set(
                receipt.executedSteps
            );

        const relevant =
            plan.steps.filter(
                step =>
                    executed.has(
                        step.stepId
                    )
            );

        const verifiedSteps =
            observations
                .filter(
                    observation =>
                        observation.matched
                )
                .map(
                    observation =>
                        observation.stepId
                );

        const failedSteps =
            relevant
                .map(
                    step =>
                        step.stepId
                )
                .filter(
                    stepId =>
                        !verifiedSteps.includes(
                            stepId
                        )
                );

        const total =
            relevant.length;

        const realityAlignment =
            total === 0
                ? 0
                : Math.round(
                    verifiedSteps.length /
                    total *
                    100
                );

        let status:
            "VERIFIED"
            | "PARTIAL"
            | "FAILED";

        if (
            total === 0
        ){

            status =
                "FAILED";

        } else if (
            verifiedSteps.length ===
            total
        ){

            status =
                "VERIFIED";

        } else if (
            verifiedSteps.length > 0
        ){

            status =
                "PARTIAL";

        } else {

            status =
                "FAILED";

        }

        return {

            planId:
                plan.planId,

            status,

            verifiedSteps,

            failedSteps,

            observations,

            realityAlignment,

            learningEligible:
                status !== "FAILED",

            verifiedAt:
                Date.now()

        };

    }

}
