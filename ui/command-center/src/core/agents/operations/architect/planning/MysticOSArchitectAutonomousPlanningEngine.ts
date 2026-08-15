import type {
    MysticOSArchitectCapabilityId
} from "../capabilities/MysticOSArchitectCapabilityId";

import type {
    MysticOSArchitectPlan,
    MysticOSArchitectPlanStep
} from "./MysticOSArchitectPlan";

import type {
    MysticOSArchitectPlanningContext
} from "./MysticOSArchitectPlanningContext";

export class MysticOSArchitectAutonomousPlanningEngine {

    createPlan(
        context:
            MysticOSArchitectPlanningContext
    ):MysticOSArchitectPlan {

        const steps:
            MysticOSArchitectPlanStep[] = [];

        let order = 1;

        for (
            const capability
            of context.selection.selectedCapabilities
        ){

            let risk:
                "LOW"
                | "MEDIUM"
                | "HIGH" =
                    "LOW";

            if (
                capability ===
                "UPGRADE_GOVERNANCE"
            ){

                risk = "HIGH";

            }

            if (
                capability ===
                "UPGRADE_EXECUTION_BOUNDARY"
            ){

                risk = "HIGH";

            }

            if (
                capability ===
                "IMPROVEMENT_IMPACT_PREDICTION"
            ){

                risk = "MEDIUM";

            }

            const dependsOn =
                capability ===
                "UPGRADE_EXECUTION_BOUNDARY"
                    ? steps
                        .filter(
                            step =>
                                step.capability ===
                                "UPGRADE_GOVERNANCE"
                        )
                        .map(
                            step =>
                                step.stepId
                        )
                    : [];

            steps.push({

                stepId:
                    "plan-step-" +
                    order,

                order,

                capability,

                objective:
                    this.objectiveFor(
                        capability
                    ),

                dependsOn,

                risk

            });

            order += 1;

        }

        const riskLevel =
            steps.some(
                step =>
                    step.risk ===
                    "HIGH"
            )
                ? "HIGH"
                : steps.some(
                    step =>
                        step.risk ===
                        "MEDIUM"
                )
                    ? "MEDIUM"
                    : "LOW";

        return {

            planId:
                "architect-plan-" +
                Date.now(),

            cycleId:
                context.cycleId,

            goal:
                context.goal,

            evidence:[
                ...context.evidence,
                ...context.insight.patterns
            ],

            steps,

            expectedOutcome:
                "Execute selected capabilities only after governance authorization.",

            riskLevel,

            governanceRequired:
                steps.some(
                    step =>
                        step.risk ===
                        "HIGH"
                ),

            createdAt:
                Date.now()

        };

    }

    private objectiveFor(
        capability:
            MysticOSArchitectCapabilityId
    ):string {

        switch (
            capability
        ){

            case "WORKSHEET_INGESTION":

                return "Acquire operational worksheet evidence.";

            case "WORKSHEET_SEMANTIC_INTERPRETATION":

                return "Interpret worksheet structure and meaning.";

            case "CAPABILITY_GAP_DETECTION":

                return "Identify operational capability gaps.";

            case "IMPROVEMENT_IMPACT_PREDICTION":

                return "Predict impact of proposed improvements.";

            case "UPGRADE_GOVERNANCE":

                return "Evaluate proposed upgrade under governance.";

            case "UPGRADE_EXECUTION_BOUNDARY":

                return "Execute only governance-authorized upgrade actions.";

            case "UPGRADE_VERIFICATION":

                return "Verify the operational result.";

            case "REALITY_FEEDBACK":

                return "Capture reality feedback for future learning.";

        }

    }

}
