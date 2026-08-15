Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-008 ==="
Write-Host "Architect Autonomous Planning Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/planning"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/5] Create Planning Contract"

@"
import type {
    MysticOSArchitectCapabilityId
} from "../capabilities/MysticOSArchitectCapabilityId";

export interface MysticOSArchitectPlanStep {

    stepId:string;

    order:number;

    capability:
        MysticOSArchitectCapabilityId;

    objective:string;

    dependsOn:string[];

    risk:
        "LOW"
        | "MEDIUM"
        | "HIGH";

}

export interface MysticOSArchitectPlan {

    planId:string;

    cycleId:string;

    goal:string;

    evidence:string[];

    steps:
        MysticOSArchitectPlanStep[];

    expectedOutcome:string;

    riskLevel:
        "LOW"
        | "MEDIUM"
        | "HIGH";

    governanceRequired:boolean;

    createdAt:number;

}
"@ | Out-File `
    "$root/MysticOSArchitectPlan.ts" `
    -Encoding utf8

Write-Host "[2/5] Create Planning Context"

@"
import type {
    MysticOSArchitectCapabilitySelection
} from "../selection/MysticOSArchitectCapabilitySelection";

import type {
    MysticOSArchitectReasoningInsight
} from "../reasoning/MysticOSArchitectReasoningInsight";

export interface MysticOSArchitectPlanningContext {

    cycleId:string;

    goal:string;

    insight:
        MysticOSArchitectReasoningInsight;

    selection:
        MysticOSArchitectCapabilitySelection;

    evidence:string[];

}
"@ | Out-File `
    "$root/MysticOSArchitectPlanningContext.ts" `
    -Encoding utf8

Write-Host "[3/5] Create Planning Engine"

@"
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
"@ | Out-File `
    "$root/MysticOSArchitectAutonomousPlanningEngine.ts" `
    -Encoding utf8

Write-Host "[4/5] Create Planning Adapter"

@"
import type {
    MysticOSArchitectCapabilitySelection
} from "../selection/MysticOSArchitectCapabilitySelection";

import type {
    MysticOSArchitectReasoningInsight
} from "../reasoning/MysticOSArchitectReasoningInsight";

import {
    MysticOSArchitectAutonomousPlanningEngine
} from "./MysticOSArchitectAutonomousPlanningEngine";

export class MysticOSArchitectPlanningAdapter {

    private readonly engine:
        MysticOSArchitectAutonomousPlanningEngine;

    constructor(){

        this.engine =
            new MysticOSArchitectAutonomousPlanningEngine();

    }

    plan(
        cycleId:string,
        goal:string,
        insight:
            MysticOSArchitectReasoningInsight,
        selection:
            MysticOSArchitectCapabilitySelection,
        evidence:string[] = []
    ){

        return this.engine.createPlan({

            cycleId,

            goal,

            insight,

            selection,

            evidence

        });

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectPlanningAdapter.ts" `
    -Encoding utf8

Write-Host "[5/5] Create Planning Test"

@"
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
"@ | Out-File `
    "$root/tests/MysticOSArchitectAutonomousPlanning.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-008 TypeScript validation failed"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-008 Complete"
Write-Host ""