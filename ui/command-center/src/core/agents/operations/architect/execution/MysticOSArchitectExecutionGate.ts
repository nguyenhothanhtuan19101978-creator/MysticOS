import type {
    MysticOSArchitectPlan
} from "../planning/MysticOSArchitectPlan";

import type {
    MysticOSArchitectGovernancePreflightResult
} from "../validation/MysticOSArchitectGovernancePreflight";

import type {
    MysticOSArchitectExecutionGateResult
} from "./MysticOSArchitectExecutionGateResult";

export class MysticOSArchitectExecutionGate {

    evaluate(
        plan:
            MysticOSArchitectPlan,

        preflight:
            MysticOSArchitectGovernancePreflightResult,

        governanceDecision?:
            "ALLOW"
            | "REVIEW"
            | "BLOCK"
    ):MysticOSArchitectExecutionGateResult {

        const executableSteps =
            plan.steps
                .filter(
                    step =>
                        step.capability !==
                        "UPGRADE_EXECUTION_BOUNDARY" ||
                        governanceDecision ===
                        "ALLOW"
                )
                .map(
                    step =>
                        step.stepId
                );

        const blockedSteps =
            plan.steps
                .filter(
                    step =>
                        !executableSteps.includes(
                            step.stepId
                        )
                )
                .map(
                    step =>
                        step.stepId
                );

        if (
            preflight.decision ===
            "BLOCK"
        ){

            return {

                planId:
                    plan.planId,

                decision:
                    "BLOCK",

                authorized:false,

                executableSteps:[],

                blockedSteps:
                    plan.steps.map(
                        step =>
                            step.stepId
                    ),

                reason:
                    "Plan preflight blocked execution.",

                preflight

            };

        }

        if (
            governanceDecision ===
            "BLOCK"
        ){

            return {

                planId:
                    plan.planId,

                decision:
                    "BLOCK",

                authorized:false,

                executableSteps:[],

                blockedSteps:
                    plan.steps.map(
                        step =>
                            step.stepId
                    ),

                reason:
                    "Governance explicitly blocked execution.",

                preflight

            };

        }

        if (
            governanceDecision ===
            "REVIEW" ||
            preflight.decision ===
            "REVIEW"
        ){

            return {

                planId:
                    plan.planId,

                decision:
                    "REVIEW",

                authorized:false,

                executableSteps:[],

                blockedSteps:
                    plan.steps.map(
                        step =>
                            step.stepId
                    ),

                reason:
                    "Execution requires governance review.",

                preflight

            };

        }

        if (
            governanceDecision !==
            "ALLOW"
        ){

            return {

                planId:
                    plan.planId,

                decision:
                    "REVIEW",

                authorized:false,

                executableSteps:[],

                blockedSteps:
                    plan.steps.map(
                        step =>
                            step.stepId
                    ),

                reason:
                    "No explicit ALLOW decision was provided.",

                preflight

            };

        }

        return {

            planId:
                plan.planId,

            decision:
                "EXECUTE",

            authorized:true,

            executableSteps,

            blockedSteps,

            reason:
                "Plan passed validation and received explicit governance authorization.",

            preflight

        };

    }

}
