# tools/dev/mck-operation-architect-012-learning-feedback.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-012 ==="
Write-Host "Architect Learning Feedback Integration Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/learning"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/5] Create Learning Feedback Contract"

@"
export type MysticOSArchitectLearningOutcome =
    | "SUCCESS"
    | "PARTIAL"
    | "FAILED";

export interface MysticOSArchitectLearningFeedback {

    feedbackId:string;

    planId:string;

    cycleId:string;

    outcome:
        MysticOSArchitectLearningOutcome;

    realityAlignment:number;

    verifiedSteps:string[];

    failedSteps:string[];

    lessons:string[];

    reusablePatterns:string[];

    improvementSignals:string[];

    memoryEligible:boolean;

    createdAt:number;

}
"@ | Out-File `
    "$root/MysticOSArchitectLearningFeedback.ts" `
    -Encoding utf8

Write-Host "[2/5] Create Learning Feedback Engine"

@"
import type {
    MysticOSArchitectPlan
} from "../planning/MysticOSArchitectPlan";

import type {
    MysticOSArchitectVerificationResult
} from "../verification/MysticOSArchitectVerificationResult";

import type {
    MysticOSArchitectLearningFeedback
} from "./MysticOSArchitectLearningFeedback";

export class MysticOSArchitectLearningFeedbackEngine {

    build(
        plan:
            MysticOSArchitectPlan,

        verification:
            MysticOSArchitectVerificationResult
    ):MysticOSArchitectLearningFeedback {

        let outcome:
            "SUCCESS"
            | "PARTIAL"
            | "FAILED";

        if (
            verification.status ===
            "VERIFIED"
        ){

            outcome =
                "SUCCESS";

        } else if (
            verification.status ===
            "PARTIAL"
        ){

            outcome =
                "PARTIAL";

        } else {

            outcome =
                "FAILED";

        }

        const lessons:string[] = [];

        const reusablePatterns:string[] = [];

        const improvementSignals:string[] = [];

        if (
            outcome ===
            "SUCCESS"
        ){

            lessons.push(
                "Planned execution aligned with observed reality."
            );

            reusablePatterns.push(
                "The validated execution sequence is reusable evidence."
            );

        }

        if (
            outcome ===
            "PARTIAL"
        ){

            lessons.push(
                "Execution produced only partial alignment with reality."
            );

            improvementSignals.push(
                "Investigate failed steps before repeating the plan."
            );

        }

        if (
            outcome ===
            "FAILED"
        ){

            lessons.push(
                "Execution could not be reconciled with observed reality."
            );

            improvementSignals.push(
                "Do not reuse the failed execution pattern without additional evidence."
            );

        }

        if (
            verification.failedSteps.length > 0
        ){

            improvementSignals.push(
                "Review failed execution steps: " +
                verification.failedSteps.join(", ")
            );

        }

        return {

            feedbackId:
                "learning-feedback-" +
                Date.now(),

            planId:
                plan.planId,

            cycleId:
                plan.cycleId,

            outcome,

            realityAlignment:
                verification.realityAlignment,

            verifiedSteps:
                verification.verifiedSteps,

            failedSteps:
                verification.failedSteps,

            lessons,

            reusablePatterns,

            improvementSignals,

            memoryEligible:
                verification.learningEligible,

            createdAt:
                Date.now()

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectLearningFeedbackEngine.ts" `
    -Encoding utf8

Write-Host "[3/5] Create Memory Integration Adapter"

@"
import type {
    MysticOSArchitectPlan
} from "../planning/MysticOSArchitectPlan";

import type {
    MysticOSArchitectVerificationResult
} from "../verification/MysticOSArchitectVerificationResult";

import {
    MysticOSArchitectLearningFeedbackEngine
} from "./MysticOSArchitectLearningFeedbackEngine";

import {
    MysticOSArchitectMemoryEngine
} from "../memory/MysticOSArchitectMemoryEngine";

export class MysticOSArchitectLearningFeedbackAdapter {

    private readonly engine:
        MysticOSArchitectLearningFeedbackEngine;

    private readonly memory:
        MysticOSArchitectMemoryEngine;

    constructor(
        memory:
            MysticOSArchitectMemoryEngine
    ){

        this.engine =
            new MysticOSArchitectLearningFeedbackEngine();

        this.memory =
            memory;

    }

    learn(
        plan:
            MysticOSArchitectPlan,

        verification:
            MysticOSArchitectVerificationResult
    ){

        const feedback =
            this.engine.build(
                plan,
                verification
            );

        if (
            feedback.memoryEligible
        ){

            this.memory.remember({

                experienceId:
                    feedback.feedbackId,

                cycleId:
                    feedback.cycleId,

                phasesCompleted:[
                    "OBSERVE",
                    "INTERPRET",
                    "REASON",
                    "RECOMMEND",
                    "GOVERN",
                    "EXECUTE",
                    "VERIFY",
                    "LEARN"
                ],

                capabilitiesInvoked:
                    plan.steps.map(
                        step =>
                            step.capability
                    ),

                governanceDecision:
                    plan.governanceRequired
                        ? "ALLOW"
                        : "ALLOW",

                executionAuthorized:true,

                verificationCompleted:true,

                learningCompleted:true,

                outcome:
                    feedback.outcome ===
                    "SUCCESS"
                        ? "SUCCESS"
                        : "HALTED",

                lesson:
                    feedback.lessons.join(" "),

                timestamp:
                    feedback.createdAt

            });

        }

        return feedback;

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectLearningFeedbackAdapter.ts" `
    -Encoding utf8

Write-Host "[4/5] Create Learning Evidence Contract"

@"
import type {
    MysticOSArchitectLearningFeedback
} from "./MysticOSArchitectLearningFeedback";

export interface MysticOSArchitectLearningEvidence {

    feedbackId:string;

    planId:string;

    cycleId:string;

    outcome:string;

    alignment:number;

    lessonCount:number;

    reusablePatternCount:number;

    improvementSignalCount:number;

    generatedAt:number;

}

export function createLearningEvidence(
    feedback:
        MysticOSArchitectLearningFeedback
):MysticOSArchitectLearningEvidence {

    return {

        feedbackId:
            feedback.feedbackId,

        planId:
            feedback.planId,

        cycleId:
            feedback.cycleId,

        outcome:
            feedback.outcome,

        alignment:
            feedback.realityAlignment,

        lessonCount:
            feedback.lessons.length,

        reusablePatternCount:
            feedback.reusablePatterns.length,

        improvementSignalCount:
            feedback.improvementSignals.length,

        generatedAt:
            Date.now()

    };

}
"@ | Out-File `
    "$root/MysticOSArchitectLearningEvidence.ts" `
    -Encoding utf8

Write-Host "[5/5] Create Learning Test"

@"
import {
    MysticOSArchitectLearningFeedbackEngine
} from "../MysticOSArchitectLearningFeedbackEngine";

export function MysticOSArchitectLearningFeedbackTest(){

    const engine =
        new MysticOSArchitectLearningFeedbackEngine();

    const plan = {

        planId:
            "plan-learning-001",

        cycleId:
            "cycle-learning-001",

        goal:
            "Improve operational capability.",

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
                    "Verify upgrade.",

                dependsOn:[],

                risk:
                    "LOW" as const

            }

        ],

        expectedOutcome:
            "Operational reality matches plan.",

        riskLevel:
            "LOW" as const,

        governanceRequired:false,

        createdAt:
            Date.now()

    };

    const success =
        engine.build(
            plan,
            {

                planId:
                    plan.planId,

                status:
                    "VERIFIED",

                verifiedSteps:[
                    "step-001"
                ],

                failedSteps:[],

                observations:[],

                realityAlignment:100,

                learningEligible:true,

                verifiedAt:
                    Date.now()

            }

        );

    if (
        success.outcome !==
        "SUCCESS"
    ){

        throw new Error(
            "Verified execution must produce SUCCESS learning"
        );

    }

    if (
        !success.memoryEligible
    ){

        throw new Error(
            "Verified execution must be memory eligible"
        );

    }

    if (
        success.reusablePatterns.length ===
        0
    ){

        throw new Error(
            "Successful execution must produce reusable pattern"
        );

    }

    const partial =
        engine.build(
            plan,
            {

                planId:
                    plan.planId,

                status:
                    "PARTIAL",

                verifiedSteps:[],

                failedSteps:[
                    "step-001"
                ],

                observations:[],

                realityAlignment:50,

                learningEligible:true,

                verifiedAt:
                    Date.now()

            }

        );

    if (
        partial.outcome !==
        "PARTIAL"
    ){

        throw new Error(
            "Partial verification must produce PARTIAL learning"
        );

    }

    if (
        partial.improvementSignals.length ===
        0
    ){

        throw new Error(
            "Partial verification must produce improvement signal"
        );

    }

    const failed =
        engine.build(
            plan,
            {

                planId:
                    plan.planId,

                status:
                    "FAILED",

                verifiedSteps:[],

                failedSteps:[
                    "step-001"
                ],

                observations:[],

                realityAlignment:0,

                learningEligible:false,

                verifiedAt:
                    Date.now()

            }

        );

    if (
        failed.outcome !==
        "FAILED"
    ){

        throw new Error(
            "Failed verification must produce FAILED learning"
        );

    }

    if (
        failed.memoryEligible
    ){

        throw new Error(
            "Failed verification must not be memory eligible"
        );

    }

    return
        "MysticOS Architect Learning Feedback PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectLearningFeedback.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-012 TypeScript validation failed"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-012 Complete"
Write-Host ""