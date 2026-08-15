Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-009 ==="
Write-Host "Architect Plan Validation & Governance Preflight Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/validation"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/5] Create Validation Contract"

@"
export type MysticOSArchitectValidationSeverity =
    | "INFO"
    | "WARNING"
    | "CRITICAL";

export interface MysticOSArchitectPlanValidationFinding {

    findingId:string;

    severity:
        MysticOSArchitectValidationSeverity;

    rule:string;

    message:string;

    passed:boolean;

}

export interface MysticOSArchitectPlanValidationResult {

    planId:string;

    valid:boolean;

    governanceEligible:boolean;

    findings:
        MysticOSArchitectPlanValidationFinding[];

    riskScore:number;

}
"@ | Out-File `
    "$root/MysticOSArchitectPlanValidationResult.ts" `
    -Encoding utf8

Write-Host "[2/5] Create Validation Rules"

@"
import type {
    MysticOSArchitectPlan
} from "../planning/MysticOSArchitectPlan";

import type {
    MysticOSArchitectPlanValidationFinding
} from "./MysticOSArchitectPlanValidationResult";

export class MysticOSArchitectPlanValidationRules {

    validate(
        plan:
            MysticOSArchitectPlan
    ):MysticOSArchitectPlanValidationFinding[] {

        const findings:
            MysticOSArchitectPlanValidationFinding[] = [];

        findings.push({

            findingId:
                "PLAN-001",

            severity:
                plan.goal.trim().length > 0
                    ? "INFO"
                    : "CRITICAL",

            rule:
                "GOAL_REQUIRED",

            message:
                plan.goal.trim().length > 0
                    ? "Plan goal is defined."
                    : "Plan goal is missing.",

            passed:
                plan.goal.trim().length > 0

        });

        findings.push({

            findingId:
                "PLAN-002",

            severity:
                plan.evidence.length > 0
                    ? "INFO"
                    : "CRITICAL",

            rule:
                "EVIDENCE_REQUIRED",

            message:
                plan.evidence.length > 0
                    ? "Plan contains evidence."
                    : "Plan has no evidence.",

            passed:
                plan.evidence.length > 0

        });

        findings.push({

            findingId:
                "PLAN-003",

            severity:
                plan.steps.length > 0
                    ? "INFO"
                    : "CRITICAL",

            rule:
                "STEPS_REQUIRED",

            message:
                plan.steps.length > 0
                    ? "Plan contains execution steps."
                    : "Plan contains no steps.",

            passed:
                plan.steps.length > 0

        });

        const executionStep =
            plan.steps.find(
                step =>
                    step.capability ===
                    "UPGRADE_EXECUTION_BOUNDARY"
            );

        const governanceStep =
            plan.steps.find(
                step =>
                    step.capability ===
                    "UPGRADE_GOVERNANCE"
            );

        if (
            executionStep
        ){

            findings.push({

                findingId:
                    "PLAN-004",

                severity:
                    governanceStep &&
                    executionStep.dependsOn.includes(
                        governanceStep.stepId
                    )
                        ? "INFO"
                        : "CRITICAL",

                rule:
                    "EXECUTION_REQUIRES_GOVERNANCE",

                message:
                    governanceStep &&
                    executionStep.dependsOn.includes(
                        governanceStep.stepId
                    )
                        ? "Execution depends on governance."
                        : "Execution does not depend on governance.",

                passed:
                    Boolean(
                        governanceStep &&
                        executionStep.dependsOn.includes(
                            governanceStep.stepId
                        )
                    )

            });

        }

        if (
            plan.riskLevel ===
            "HIGH"
        ){

            findings.push({

                findingId:
                    "PLAN-005",

                severity:
                    plan.governanceRequired
                        ? "INFO"
                        : "CRITICAL",

                rule:
                    "HIGH_RISK_GOVERNANCE",

                message:
                    plan.governanceRequired
                        ? "High-risk plan requires governance."
                        : "High-risk plan bypasses governance.",

                passed:
                    plan.governanceRequired

            });

        }

        findings.push({

            findingId:
                "PLAN-006",

            severity:
                plan.expectedOutcome.trim().length > 0
                    ? "INFO"
                    : "WARNING",

            rule:
                "EXPECTED_OUTCOME",

            message:
                plan.expectedOutcome.trim().length > 0
                    ? "Expected outcome is defined."
                    : "Expected outcome is missing.",

            passed:
                plan.expectedOutcome.trim().length > 0

        });

        return findings;

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectPlanValidationRules.ts" `
    -Encoding utf8

Write-Host "[3/5] Create Validation Engine"

@"
import type {
    MysticOSArchitectPlan
} from "../planning/MysticOSArchitectPlan";

import type {
    MysticOSArchitectPlanValidationResult
} from "./MysticOSArchitectPlanValidationResult";

import {
    MysticOSArchitectPlanValidationRules
} from "./MysticOSArchitectPlanValidationRules";

export class MysticOSArchitectPlanValidationEngine {

    private readonly rules:
        MysticOSArchitectPlanValidationRules;

    constructor(){

        this.rules =
            new MysticOSArchitectPlanValidationRules();

    }

    validate(
        plan:
            MysticOSArchitectPlan
    ):MysticOSArchitectPlanValidationResult {

        const findings =
            this.rules.validate(
                plan
            );

        const critical =
            findings.filter(
                finding =>
                    finding.severity ===
                    "CRITICAL" &&
                    !finding.passed
            );

        const warnings =
            findings.filter(
                finding =>
                    finding.severity ===
                    "WARNING" &&
                    !finding.passed
            );

        const riskScore =
            Math.min(
                100,
                critical.length * 40 +
                warnings.length * 10 +
                (
                    plan.riskLevel === "HIGH"
                        ? 30
                        : plan.riskLevel === "MEDIUM"
                            ? 15
                            : 0
                )
            );

        return {

            planId:
                plan.planId,

            valid:
                critical.length === 0,

            governanceEligible:
                critical.length === 0,

            findings,

            riskScore

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectPlanValidationEngine.ts" `
    -Encoding utf8

Write-Host "[4/5] Create Governance Preflight"

@"
import type {
    MysticOSArchitectPlan
} from "../planning/MysticOSArchitectPlan";

import {
    MysticOSArchitectPlanValidationEngine
} from "./MysticOSArchitectPlanValidationEngine";

export type MysticOSArchitectPreflightDecision =
    | "ALLOW"
    | "REVIEW"
    | "BLOCK";

export interface MysticOSArchitectGovernancePreflightResult {

    planId:string;

    decision:
        MysticOSArchitectPreflightDecision;

    validation:
        ReturnType<
            MysticOSArchitectPlanValidationEngine["validate"]
        >;

    reason:string;

}

export class MysticOSArchitectGovernancePreflight {

    private readonly validator:
        MysticOSArchitectPlanValidationEngine;

    constructor(){

        this.validator =
            new MysticOSArchitectPlanValidationEngine();

    }

    evaluate(
        plan:
            MysticOSArchitectPlan
    ):MysticOSArchitectGovernancePreflightResult {

        const validation =
            this.validator.validate(
                plan
            );

        if (
            !validation.valid
        ){

            return {

                planId:
                    plan.planId,

                decision:
                    "BLOCK",

                validation,

                reason:
                    "Plan failed mandatory architecture validation."

            };

        }

        if (
            plan.riskLevel ===
            "HIGH"
        ){

            return {

                planId:
                    plan.planId,

                decision:
                    "REVIEW",

                validation,

                reason:
                    "High-risk plan requires governance review."

            };

        }

        return {

            planId:
                plan.planId,

            decision:
                "ALLOW",

            validation,

            reason:
                "Plan passed preflight validation."

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectGovernancePreflight.ts" `
    -Encoding utf8

Write-Host "[5/5] Create Validation Test"

@"
import {
    MysticOSArchitectPlanValidationEngine
} from "../MysticOSArchitectPlanValidationEngine";

import {
    MysticOSArchitectGovernancePreflight
} from "../MysticOSArchitectGovernancePreflight";

export function MysticOSArchitectPlanValidationTest(){

    const validator =
        new MysticOSArchitectPlanValidationEngine();

    const preflight =
        new MysticOSArchitectGovernancePreflight();

    const validPlan = {

        planId:
            "plan-valid-001",

        cycleId:
            "cycle-valid-001",

        goal:
            "Improve worksheet processing.",

        evidence:[
            "worksheet-evidence-001"
        ],

        steps:[

            {
                stepId:
                    "step-governance",

                order:1,

                capability:
                    "UPGRADE_GOVERNANCE" as const,

                objective:
                    "Evaluate upgrade.",

                dependsOn:[],

                risk:
                    "HIGH" as const

            },

            {
                stepId:
                    "step-execute",

                order:2,

                capability:
                    "UPGRADE_EXECUTION_BOUNDARY" as const,

                objective:
                    "Execute authorized upgrade.",

                dependsOn:[
                    "step-governance"
                ],

                risk:
                    "HIGH" as const

            }

        ],

        expectedOutcome:
            "Verified operational improvement.",

        riskLevel:
            "HIGH" as const,

        governanceRequired:true,

        createdAt:
            Date.now()

    };

    const validation =
        validator.validate(
            validPlan
        );

    if (
        !validation.valid
    ){

        throw new Error(
            "Valid plan must pass validation"
        );

    }

    if (
        !validation.governanceEligible
    ){

        throw new Error(
            "Valid plan must be governance eligible"
        );

    }

    const review =
        preflight.evaluate(
            validPlan
        );

    if (
        review.decision !==
        "REVIEW"
    ){

        throw new Error(
            "High-risk valid plan must enter REVIEW"
        );

    }

    const invalidPlan = {

        ...validPlan,

        planId:
            "plan-invalid-001",

        evidence:[],

        steps:[
            {

                stepId:
                    "step-execute-only",

                order:1,

                capability:
                    "UPGRADE_EXECUTION_BOUNDARY" as const,

                objective:
                    "Unauthorized execution.",

                dependsOn:[],

                risk:
                    "HIGH" as const

            }

        ],

        governanceRequired:false

    };

    const invalidValidation =
        validator.validate(
            invalidPlan
        );

    if (
        invalidValidation.valid
    ){

        throw new Error(
            "Invalid plan must fail validation"
        );

    }

    const blocked =
        preflight.evaluate(
            invalidPlan
        );

    if (
        blocked.decision !==
        "BLOCK"
    ){

        throw new Error(
            "Invalid plan must be BLOCKED"
        );

    }

    return
        "MysticOS Architect Plan Validation PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectPlanValidation.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-009 TypeScript validation failed"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-009 Complete"
Write-Host ""