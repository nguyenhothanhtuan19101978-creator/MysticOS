# tools/dev/mck-operation-architect-013-cycle-coordinator.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-013 ==="
Write-Host "Architect Closed-Loop Autonomous Cycle Coordinator"
Write-Host ""

$root = "src/core/agents/operations/architect/cycle"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/5] Create Cycle Contract"

@"
export type MysticOSArchitectCyclePhase =
    | "OBSERVE"
    | "INTERPRET"
    | "REASON"
    | "SELECT"
    | "PLAN"
    | "VALIDATE"
    | "GOVERN"
    | "EXECUTE"
    | "VERIFY"
    | "RECONCILE"
    | "LEARN"
    | "COMPLETE"
    | "HALTED";

export type MysticOSArchitectCycleStatus =
    | "RUNNING"
    | "COMPLETED"
    | "HALTED";

export interface MysticOSArchitectCycleState {

    cycleId:string;

    phase:
        MysticOSArchitectCyclePhase;

    status:
        MysticOSArchitectCycleStatus;

    planId?:string;

    governanceDecision?:
        "ALLOW"
        | "REVIEW"
        | "BLOCK";

    executionAuthorized:boolean;

    verificationStatus?:
        "VERIFIED"
        | "PARTIAL"
        | "FAILED";

    learningCompleted:boolean;

    haltReason?:string;

    startedAt:number;

    completedAt?:number;

}
"@ | Out-File `
    "$root/MysticOSArchitectCycleState.ts" `
    -Encoding utf8

Write-Host "[2/5] Create Cycle Transition Contract"

@"
import type {
    MysticOSArchitectCyclePhase,
    MysticOSArchitectCycleState
} from "./MysticOSArchitectCycleState";

export interface MysticOSArchitectCycleTransition {

    from:
        MysticOSArchitectCyclePhase;

    to:
        MysticOSArchitectCyclePhase;

    reason:string;

    timestamp:number;

}

export class MysticOSArchitectCycleTransitionEngine {

    transition(
        state:
            MysticOSArchitectCycleState,

        to:
            MysticOSArchitectCyclePhase,

        reason:string
    ):MysticOSArchitectCycleState {

        return {

            ...state,

            phase:
                to,

            completedAt:
                to === "COMPLETE" ||
                to === "HALTED"
                    ? Date.now()
                    : state.completedAt

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectCycleTransitionEngine.ts" `
    -Encoding utf8

Write-Host "[3/5] Create Closed Loop Coordinator"

@"
import type {
    MysticOSArchitectPlan
} from "../planning/MysticOSArchitectPlan";

import type {
    MysticOSArchitectPlanValidationResult
} from "../validation/MysticOSArchitectPlanValidationResult";

import type {
    MysticOSArchitectVerificationResult
} from "../verification/MysticOSArchitectVerificationResult";

import type {
    MysticOSArchitectLearningFeedback
} from "../learning/MysticOSArchitectLearningFeedback";

import {
    MysticOSArchitectCycleTransitionEngine
} from "./MysticOSArchitectCycleTransitionEngine";

import type {
    MysticOSArchitectCycleState
} from "./MysticOSArchitectCycleState";

export interface MysticOSArchitectCycleInput {

    cycleId:string;

    plan:
        MysticOSArchitectPlan;

    validation:
        MysticOSArchitectPlanValidationResult;

    governanceDecision?:
        "ALLOW"
        | "REVIEW"
        | "BLOCK";

    executionAuthorized:boolean;

    verification?:
        MysticOSArchitectVerificationResult;

    learning?:
        MysticOSArchitectLearningFeedback;

}

export class MysticOSArchitectClosedLoopCycleCoordinator {

    private readonly transition:
        MysticOSArchitectCycleTransitionEngine;

    constructor(){

        this.transition =
            new MysticOSArchitectCycleTransitionEngine();

    }

    coordinate(
        input:
            MysticOSArchitectCycleInput
    ):MysticOSArchitectCycleState {

        let state:
            MysticOSArchitectCycleState = {

                cycleId:
                    input.cycleId,

                phase:
                    "OBSERVE",

                status:
                    "RUNNING",

                planId:
                    input.plan.planId,

                governanceDecision:
                    input.governanceDecision,

                executionAuthorized:
                    false,

                learningCompleted:
                    false,

                startedAt:
                    Date.now()

            };

        state =
            this.transition.transition(
                state,
                "INTERPRET",
                "Operational observation received."
            );

        state =
            this.transition.transition(
                state,
                "REASON",
                "Architect reasoning initiated."
            );

        state =
            this.transition.transition(
                state,
                "SELECT",
                "Adaptive capability selection completed."
            );

        state =
            this.transition.transition(
                state,
                "PLAN",
                "Autonomous plan available."
            );

        if (
            !input.validation.valid
        ){

            return this.halt(
                state,
                "Plan validation failed."
            );

        }

        state =
            this.transition.transition(
                state,
                "VALIDATE",
                "Plan validation passed."
            );

        if (
            input.governanceDecision !==
            "ALLOW"
        ){

            state =
                this.transition.transition(
                    state,
                    "GOVERN",
                    "Governance authorization not granted."
                );

            return this.halt(
                state,
                input.governanceDecision ===
                    "REVIEW"
                    ? "Governance review required."
                    : "Explicit governance ALLOW required."
            );

        }

        state =
            this.transition.transition(
                state,
                "GOVERN",
                "Governance ALLOW received."
            );

        if (
            !input.executionAuthorized
        ){

            return this.halt(
                state,
                "Execution authorization is missing."
            );

        }

        state =
            {

                ...state,

                phase:
                    "EXECUTE",

                executionAuthorized:true

            };

        if (
            !input.verification
        ){

            return this.halt(
                state,
                "Execution verification result is missing."
            );

        }

        state =
            this.transition.transition(
                state,
                "VERIFY",
                "Execution verification received."
            );

        state =
            this.transition.transition(
                state,
                "RECONCILE",
                "Reality reconciliation completed."
            );

        if (
            !input.learning ||
            !input.learning.memoryEligible
        ){

            return this.halt(
                state,
                "Learning feedback is unavailable or not eligible."
            );

        }

        state =
            {

                ...state,

                phase:
                    "LEARN",

                learningCompleted:true

            };

        return {

            ...state,

            phase:
                "COMPLETE",

            status:
                "COMPLETED",

            completedAt:
                Date.now()

        };

    }

    private halt(
        state:
            MysticOSArchitectCycleState,

        reason:string
    ):MysticOSArchitectCycleState {

        return {

            ...state,

            phase:
                "HALTED",

            status:
                "HALTED",

            executionAuthorized:
                state.executionAuthorized,

            learningCompleted:
                false,

            haltReason:
                reason,

            completedAt:
                Date.now()

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectClosedLoopCycleCoordinator.ts" `
    -Encoding utf8

Write-Host "[4/5] Create Cycle Adapter"

@"
import {
    MysticOSArchitectClosedLoopCycleCoordinator
} from "./MysticOSArchitectClosedLoopCycleCoordinator";

export class MysticOSArchitectCycleAdapter {

    private readonly coordinator:
        MysticOSArchitectClosedLoopCycleCoordinator;

    constructor(){

        this.coordinator =
            new MysticOSArchitectClosedLoopCycleCoordinator();

    }

    run(input:any){

        return this.coordinator.coordinate(
            input
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectCycleAdapter.ts" `
    -Encoding utf8

Write-Host "[5/5] Create Cycle Test"

@"
import {
    MysticOSArchitectClosedLoopCycleCoordinator
} from "../MysticOSArchitectClosedLoopCycleCoordinator";

export function MysticOSArchitectClosedLoopCycleTest(){

    const coordinator =
        new MysticOSArchitectClosedLoopCycleCoordinator();

    const plan = {

        planId:
            "plan-cycle-001",

        cycleId:
            "cycle-001",

        goal:
            "Improve operational capability.",

        evidence:[
            "evidence-001"
        ],

        steps:[],

        expectedOutcome:
            "Reality aligned.",

        riskLevel:
            "LOW" as const,

        governanceRequired:false,

        createdAt:
            Date.now()

    };

    const validation = {

        planId:
            plan.planId,

        valid:true,

        governanceEligible:true,

        findings:[],

        riskScore:10

    };

    const learning = {

        feedbackId:
            "feedback-001",

        planId:
            plan.planId,

        cycleId:
            plan.cycleId,

        outcome:
            "SUCCESS" as const,

        realityAlignment:100,

        verifiedSteps:[],

        failedSteps:[],

        lessons:[
            "Reality aligned with plan."
        ],

        reusablePatterns:[
            "Validated execution sequence."
        ],

        improvementSignals:[],

        memoryEligible:true,

        createdAt:
            Date.now()

    };

    const success =
        coordinator.coordinate({

            cycleId:
                "cycle-001",

            plan,

            validation,

            governanceDecision:
                "ALLOW",

            executionAuthorized:true,

            verification:{

                planId:
                    plan.planId,

                status:
                    "VERIFIED",

                verifiedSteps:[],

                failedSteps:[],

                observations:[],

                realityAlignment:100,

                learningEligible:true,

                verifiedAt:
                    Date.now()

            },

            learning

        });

    if (
        success.status !==
        "COMPLETED"
    ){

        throw new Error(
            "Successful cycle must complete"
        );

    }

    if (
        success.phase !==
        "COMPLETE"
    ){

        throw new Error(
            "Successful cycle must reach COMPLETE"
        );

    }

    if (
        !success.learningCompleted
    ){

        throw new Error(
            "Successful cycle must complete learning"
        );

    }

    const blocked =
        coordinator.coordinate({

            cycleId:
                "cycle-blocked",

            plan,

            validation,

            governanceDecision:
                "BLOCK",

            executionAuthorized:false

        });

    if (
        blocked.status !==
        "HALTED"
    ){

        throw new Error(
            "Blocked governance must halt cycle"
        );

    }

    if (
        blocked.executionAuthorized
    ){

        throw new Error(
            "Blocked cycle must never authorize execution"
        );

    }

    const review =
        coordinator.coordinate({

            cycleId:
                "cycle-review",

            plan,

            validation,

            governanceDecision:
                "REVIEW",

            executionAuthorized:false

        });

    if (
        review.status !==
        "HALTED"
    ){

        throw new Error(
            "Review cycle must halt"
        );

    }

    return
        "MysticOS Architect Closed Loop Cycle PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectClosedLoopCycle.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-013 TypeScript validation failed"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-013 Complete"
Write-Host ""