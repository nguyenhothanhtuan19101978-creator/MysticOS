import {
    MysticOSArchitectAutonomousPlanningEngine
} from "../MysticOSArchitectAutonomousPlanningEngine";

export function MysticOSArchitectAutonomousPlanningTest(){

    const engine =
        new MysticOSArchitectAutonomousPlanningEngine();

    const plan =
        engine.createPlan({

            cycleId:
                "cycle-plan-001",

            goal:
                "Improve operational worksheet processing.",

            insight:{

                insightId:
                    "insight-plan-001",

                cycleId:
                    "cycle-plan-001",

                sourceExperienceIds:[
                    "experience-001"
                ],

                patterns:[
                    "Historical operational evidence exists."
                ],

                recommendations:[
                    "Inspect capability gaps before execution."
                ],

                confidence:80,

                timestamp:
                    Date.now()

            },

            selection:{

                cycleId:
                    "cycle-plan-001",

                selectedCapabilities:[

                    "WORKSHEET_INGESTION",
                    "WORKSHEET_SEMANTIC_INTERPRETATION",
                    "CAPABILITY_GAP_DETECTION",
                    "IMPROVEMENT_IMPACT_PREDICTION",
                    "UPGRADE_GOVERNANCE",
                    "UPGRADE_EXECUTION_BOUNDARY",
                    "UPGRADE_VERIFICATION",
                    "REALITY_FEEDBACK"

                ],

                reasoningBasis:[
                    "Historical evidence"
                ],

                confidence:80

            },

            evidence:[
                "worksheet-evidence-001"
            ]

        });

    if (
        plan.steps.length !==
        8
    ){

        throw new Error(
            "Planning must include all selected capabilities"
        );

    }

    if (
        plan.riskLevel !==
        "HIGH"
    ){

        throw new Error(
            "Execution plan must be HIGH risk"
        );

    }

    if (
        plan.governanceRequired !==
        true
    ){

        throw new Error(
            "High-risk plan must require governance"
        );

    }

    const executionStep =
        plan.steps.find(
            step =>
                step.capability ===
                "UPGRADE_EXECUTION_BOUNDARY"
        );

    if (
        !executionStep
    ){

        throw new Error(
            "Execution step missing"
        );

    }

    const governanceStep =
        plan.steps.find(
            step =>
                step.capability ===
                "UPGRADE_GOVERNANCE"
        );

    if (
        !governanceStep
    ){

        throw new Error(
            "Governance step missing"
        );

    }

    if (
        !executionStep.dependsOn.includes(
            governanceStep.stepId
        )
    ){

        throw new Error(
            "Execution must depend on governance"
        );

    }

    if (
        executionStep.order <=
        governanceStep.order
    ){

        throw new Error(
            "Execution must occur after governance"
        );

    }

    return
        "MysticOS Architect Autonomous Planning PASS";

}
