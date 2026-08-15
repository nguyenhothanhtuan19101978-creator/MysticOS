Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-010 ==="
Write-Host "Architect Governed Plan Execution Gateway"
Write-Host ""

$root = "src/core/agents/operations/architect/execution"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/5] Create Execution Contract"

@"
import type {
    MysticOSArchitectPlan
} from "../planning/MysticOSArchitectPlan";

import type {
    MysticOSArchitectGovernancePreflightResult
} from "../validation/MysticOSArchitectGovernancePreflight";

export type MysticOSArchitectExecutionDecision =
    | "EXECUTE"
    | "BLOCK"
    | "REVIEW";

export interface MysticOSArchitectExecutionGateResult {

    planId:string;

    decision:
        MysticOSArchitectExecutionDecision;

    authorized:boolean;

    executableSteps:string[];

    blockedSteps:string[];

    reason:string;

    preflight:
        MysticOSArchitectGovernancePreflightResult;

}

export interface MysticOSArchitectExecutionReceipt {

    receiptId:string;

    planId:string;

    executedSteps:string[];

    executionStartedAt:number;

    executionCompletedAt:number;

    successful:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectExecutionGateResult.ts" `
    -Encoding utf8

Write-Host "[2/5] Create Execution Gate"

@"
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
"@ | Out-File `
    "$root/MysticOSArchitectExecutionGate.ts" `
    -Encoding utf8

Write-Host "[3/5] Create Execution Runtime"

@"
import type {
    MysticOSArchitectPlan
} from "../planning/MysticOSArchitectPlan";

import type {
    MysticOSArchitectExecutionReceipt
} from "./MysticOSArchitectExecutionGateResult";

import type {
    MysticOSArchitectExecutionGateResult
} from "./MysticOSArchitectExecutionGateResult";

export class MysticOSArchitectExecutionRuntime {

    execute(
        plan:
            MysticOSArchitectPlan,

        gate:
            MysticOSArchitectExecutionGateResult
    ):MysticOSArchitectExecutionReceipt {

        const started =
            Date.now();

        if (
            !gate.authorized ||
            gate.decision !==
            "EXECUTE"
        ){

            return {

                receiptId:
                    "receipt-" +
                    Date.now(),

                planId:
                    plan.planId,

                executedSteps:[],

                executionStartedAt:
                    started,

                executionCompletedAt:
                    Date.now(),

                successful:false

            };

        }

        const executedSteps =
            [...gate.executableSteps];

        return {

            receiptId:
                "receipt-" +
                Date.now(),

            planId:
                plan.planId,

            executedSteps,

            executionStartedAt:
                started,

            executionCompletedAt:
                Date.now(),

            successful:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectExecutionRuntime.ts" `
    -Encoding utf8

Write-Host "[4/5] Create Execution Adapter"

@"
import type {
    MysticOSArchitectPlan
} from "../planning/MysticOSArchitectPlan";

import type {
    MysticOSArchitectGovernancePreflightResult
} from "../validation/MysticOSArchitectGovernancePreflight";

import {
    MysticOSArchitectExecutionGate
} from "./MysticOSArchitectExecutionGate";

import {
    MysticOSArchitectExecutionRuntime
} from "./MysticOSArchitectExecutionRuntime";

export class MysticOSArchitectGovernedExecutionAdapter {

    private readonly gate:
        MysticOSArchitectExecutionGate;

    private readonly runtime:
        MysticOSArchitectExecutionRuntime;

    constructor(){

        this.gate =
            new MysticOSArchitectExecutionGate();

        this.runtime =
            new MysticOSArchitectExecutionRuntime();

    }

    execute(
        plan:
            MysticOSArchitectPlan,

        preflight:
            MysticOSArchitectGovernancePreflightResult,

        governanceDecision?:
            "ALLOW"
            | "REVIEW"
            | "BLOCK"
    ){

        const gate =
            this.gate.evaluate(
                plan,
                preflight,
                governanceDecision
            );

        const receipt =
            this.runtime.execute(
                plan,
                gate
            );

        return {

            gate,

            receipt

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectGovernedExecutionAdapter.ts" `
    -Encoding utf8

Write-Host "[5/5] Create Execution Test"

@"
import {
    MysticOSArchitectExecutionGate
} from "../MysticOSArchitectExecutionGate";

export function MysticOSArchitectExecutionGateTest(){

    const gate =
        new MysticOSArchitectExecutionGate();

    const plan = {

        planId:
            "plan-execution-001",

        cycleId:
            "cycle-execution-001",

        goal:
            "Execute governed operational upgrade.",

        evidence:[
            "evidence-001"
        ],

        steps:[

            {
                stepId:
                    "govern",

                order:1,

                capability:
                    "UPGRADE_GOVERNANCE" as const,

                objective:
                    "Govern upgrade.",

                dependsOn:[],

                risk:
                    "HIGH" as const

            },

            {
                stepId:
                    "execute",

                order:2,

                capability:
                    "UPGRADE_EXECUTION_BOUNDARY" as const,

                objective:
                    "Execute upgrade.",

                dependsOn:[
                    "govern"
                ],

                risk:
                    "HIGH" as const

            }

        ],

        expectedOutcome:
            "Verified upgrade.",

        riskLevel:
            "HIGH" as const,

        governanceRequired:true,

        createdAt:
            Date.now()

    };

    const preflight = {

        planId:
            plan.planId,

        decision:
            "REVIEW" as const,

        validation:{

            planId:
                plan.planId,

            valid:true,

            governanceEligible:true,

            findings:[],

            riskScore:70

        },

        reason:
            "High-risk plan requires governance review."

    };

    const blocked =
        gate.evaluate(
            plan,
            preflight,
            "BLOCK"
        );

    if (
        blocked.authorized
    ){

        throw new Error(
            "BLOCK must never authorize execution"
        );

    }

    if (
        blocked.decision !==
        "BLOCK"
    ){

        throw new Error(
            "BLOCK decision is invalid"
        );

    }

    const review =
        gate.evaluate(
            plan,
            preflight,
            "REVIEW"
        );

    if (
        review.authorized
    ){

        throw new Error(
            "REVIEW must never authorize execution"
        );

    }

    if (
        review.decision !==
        "REVIEW"
    ){

        throw new Error(
            "REVIEW decision is invalid"
        );

    }

    const allowedPreflight = {

        ...preflight,

        decision:
            "ALLOW" as const

    };

    const allowed =
        gate.evaluate(
            plan,
            allowedPreflight,
            "ALLOW"
        );

    if (
        !allowed.authorized
    ){

        throw new Error(
            "Explicit ALLOW must authorize execution"
        );

    }

    if (
        allowed.decision !==
        "EXECUTE"
    ){

        throw new Error(
            "ALLOW must produce EXECUTE decision"
        );

    }

    if (
        !allowed.executableSteps.includes(
            "execute"
        )
    ){

        throw new Error(
            "Execution step was not released"
        );

    }

    return
        "MysticOS Architect Governed Execution PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectExecutionGate.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-010 TypeScript validation failed"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-010 Complete"
Write-Host ""