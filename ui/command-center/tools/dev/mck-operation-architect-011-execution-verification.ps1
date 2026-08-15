# tools/dev/mck-operation-architect-011-execution-verification.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-011 ==="
Write-Host "Architect Execution Verification & Reality Reconciliation Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/verification"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/5] Create Verification Contract"

@"
export type MysticOSArchitectVerificationStatus =
    | "VERIFIED"
    | "PARTIAL"
    | "FAILED";

export interface MysticOSArchitectRealityObservation {

    observationId:string;

    stepId:string;

    expected:string;

    actual:string;

    matched:boolean;

    observedAt:number;

}

export interface MysticOSArchitectVerificationResult {

    planId:string;

    status:
        MysticOSArchitectVerificationStatus;

    verifiedSteps:string[];

    failedSteps:string[];

    observations:
        MysticOSArchitectRealityObservation[];

    realityAlignment:number;

    learningEligible:boolean;

    verifiedAt:number;

}
"@ | Out-File `
    "$root/MysticOSArchitectVerificationResult.ts" `
    -Encoding utf8

Write-Host "[2/5] Create Reality Reconciliation Engine"

@"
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
"@ | Out-File `
    "$root/MysticOSArchitectRealityReconciliationEngine.ts" `
    -Encoding utf8

Write-Host "[3/5] Create Verification Engine"

@"
import type {
    MysticOSArchitectPlan
} from "../planning/MysticOSArchitectPlan";

import type {
    MysticOSArchitectExecutionReceipt
} from "../execution/MysticOSArchitectExecutionGateResult";

import {
    MysticOSArchitectRealityReconciliationEngine
} from "./MysticOSArchitectRealityReconciliationEngine";

export class MysticOSArchitectExecutionVerificationEngine {

    private readonly reconciliation:
        MysticOSArchitectRealityReconciliationEngine;

    constructor(){

        this.reconciliation =
            new MysticOSArchitectRealityReconciliationEngine();

    }

    verify(
        plan:
            MysticOSArchitectPlan,

        receipt:
            MysticOSArchitectExecutionReceipt,

        observations = []
    ){

        return this.reconciliation.verify(
            plan,
            receipt,
            observations
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectExecutionVerificationEngine.ts" `
    -Encoding utf8

Write-Host "[4/5] Create Verification Adapter"

@"
import type {
    MysticOSArchitectPlan
} from "../planning/MysticOSArchitectPlan";

import type {
    MysticOSArchitectExecutionReceipt
} from "../execution/MysticOSArchitectExecutionGateResult";

import type {
    MysticOSArchitectRealityObservation
} from "./MysticOSArchitectVerificationResult";

import {
    MysticOSArchitectExecutionVerificationEngine
} from "./MysticOSArchitectExecutionVerificationEngine";

export class MysticOSArchitectVerificationAdapter {

    private readonly engine:
        MysticOSArchitectExecutionVerificationEngine;

    constructor(){

        this.engine =
            new MysticOSArchitectExecutionVerificationEngine();

    }

    verify(
        plan:
            MysticOSArchitectPlan,

        receipt:
            MysticOSArchitectExecutionReceipt,

        observations:
            MysticOSArchitectRealityObservation[]
    ){

        return this.engine.verify(
            plan,
            receipt,
            observations
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectVerificationAdapter.ts" `
    -Encoding utf8

Write-Host "[5/5] Create Verification Test"

@"
import {
    MysticOSArchitectRealityReconciliationEngine
} from "../MysticOSArchitectRealityReconciliationEngine";

export function MysticOSArchitectExecutionVerificationTest(){

    const engine =
        new MysticOSArchitectRealityReconciliationEngine();

    const plan = {

        planId:
            "plan-verification-001",

        cycleId:
            "cycle-verification-001",

        goal:
            "Verify operational upgrade.",

        evidence:[
            "evidence-001"
        ],

        steps:[

            {
                stepId:
                    "step-001",

                order:1,

                capability:
                    "UPGRADE_VERIFICATION" as const,

                objective:
                    "Verify result.",

                dependsOn:[],

                risk:
                    "LOW" as const

            },

            {
                stepId:
                    "step-002",

                order:2,

                capability:
                    "REALITY_FEEDBACK" as const,

                objective:
                    "Capture reality feedback.",

                dependsOn:[
                    "step-001"
                ],

                risk:
                    "LOW" as const

            }

        ],

        expectedOutcome:
            "Reality matches the intended operational result.",

        riskLevel:
            "LOW" as const,

        governanceRequired:false,

        createdAt:
            Date.now()

    };

    const receipt = {

        receiptId:
            "receipt-001",

        planId:
            plan.planId,

        executedSteps:[
            "step-001",
            "step-002"
        ],

        executionStartedAt:
            Date.now(),

        executionCompletedAt:
            Date.now(),

        successful:true

    };

    const observations = [

        {

            observationId:
                "observation-001",

            stepId:
                "step-001",

            expected:
                "Verification completed.",

            actual:
                "Verification completed.",

            matched:true,

            observedAt:
                Date.now()

        },

        {

            observationId:
                "observation-002",

            stepId:
                "step-002",

            expected:
                "Reality feedback captured.",

            actual:
                "Reality feedback captured.",

            matched:true,

            observedAt:
                Date.now()

        }

    ];

    const verified =
        engine.verify(
            plan,
            receipt,
            observations
        );

    if (
        verified.status !==
        "VERIFIED"
    ){

        throw new Error(
            "Fully matching reality must be VERIFIED"
        );

    }

    if (
        verified.realityAlignment !==
        100
    ){

        throw new Error(
            "Reality alignment must reach 100%"
        );

    }

    if (
        !verified.learningEligible
    ){

        throw new Error(
            "Verified execution must be learning eligible"
        );

    }

    const partial =
        engine.verify(
            plan,
            receipt,
            [
                observations[0]
            ]
        );

    if (
        partial.status !==
        "PARTIAL"
    ){

        throw new Error(
            "Partial reality match must be PARTIAL"
        );

    }

    if (
        partial.realityAlignment !==
        50
    ){

        throw new Error(
            "Partial alignment must be 50%"
        );

    }

    const failed =
        engine.verify(
            plan,
            receipt,
            []
        );

    if (
        failed.status !==
        "FAILED"
    ){

        throw new Error(
            "No matching observations must be FAILED"
        );

    }

    if (
        failed.learningEligible
    ){

        throw new Error(
            "Failed verification must not be learning eligible"
        );

    }

    return
        "MysticOS Architect Execution Verification PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectExecutionVerification.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-011 TypeScript validation failed"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-011 Complete"
Write-Host ""