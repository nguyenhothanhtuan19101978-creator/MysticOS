Write-Host ""
Write-Host "=== MCK-OPERATION-AGENT-040 ==="
Write-Host "Operational Agent Upgrade Execution Boundary Layer"
Write-Host ""

$root = "src/core/agents/operations/improvement/execution"

New-Item `
    -ItemType Directory `
    -Force `
    -Path "$root/tests" | Out-Null

Write-Host "[1/5] Create Execution Plan Contract"

@"
export interface OperationalUpgradeExecutionPlan {

    planId:string;

    recommendationId:string;

    targetCapability:string;

    executionMode:
        | "AUTHORIZED"
        | "REVIEW_REQUIRED"
        | "BLOCKED";

    constitutionImpact:boolean;

    requiresFounderApproval:boolean;

}
"@ | Out-File `
    "$root/OperationalUpgradeExecutionPlan.ts" `
    -Encoding utf8

Write-Host "[2/5] Create Execution Boundary Contract"

@"
export interface OperationalUpgradeExecutionBoundary {

    governanceDecision:
        | "ALLOW"
        | "REVIEW"
        | "BLOCK";

    constitutionImpact:boolean;

    founderApprovalRequired:boolean;

}
"@ | Out-File `
    "$root/OperationalUpgradeExecutionBoundary.ts" `
    -Encoding utf8

Write-Host "[3/5] Create Execution Context Contract"

@"
export interface OperationalUpgradeExecutionContext {

    agentId:string;

    recommendationId:string;

    targetCapability:string;

    governanceDecision:
        | "ALLOW"
        | "REVIEW"
        | "BLOCK";

    constitutionImpact:boolean;

}
"@ | Out-File `
    "$root/OperationalUpgradeExecutionContext.ts" `
    -Encoding utf8

Write-Host "[4/5] Create Execution Boundary Engine"

@"
import type {
    OperationalUpgradeExecutionPlan
} from "./OperationalUpgradeExecutionPlan";

import type {
    OperationalUpgradeExecutionContext
} from "./OperationalUpgradeExecutionContext";

export class OperationalUpgradeExecutionEngine {

    createPlan(
        context:OperationalUpgradeExecutionContext
    ):OperationalUpgradeExecutionPlan {

        const planId =
            "upgrade-plan-" +
            Date.now();

        if (
            !context.agentId ||
            !context.recommendationId ||
            !context.targetCapability
        ) {

            return {

                planId,

                recommendationId:
                    context.recommendationId,

                targetCapability:
                    context.targetCapability,

                executionMode:
                    "BLOCKED",

                constitutionImpact:
                    context.constitutionImpact,

                requiresFounderApproval:true

            };

        }

        if (
            context.governanceDecision ===
            "BLOCK"
        ) {

            return {

                planId,

                recommendationId:
                    context.recommendationId,

                targetCapability:
                    context.targetCapability,

                executionMode:
                    "BLOCKED",

                constitutionImpact:
                    context.constitutionImpact,

                requiresFounderApproval:
                    true

            };

        }

        if (
            context.governanceDecision ===
            "REVIEW"
        ) {

            return {

                planId,

                recommendationId:
                    context.recommendationId,

                targetCapability:
                    context.targetCapability,

                executionMode:
                    "REVIEW_REQUIRED",

                constitutionImpact:
                    context.constitutionImpact,

                requiresFounderApproval:
                    true

            };

        }

        if (
            context.constitutionImpact
        ) {

            return {

                planId,

                recommendationId:
                    context.recommendationId,

                targetCapability:
                    context.targetCapability,

                executionMode:
                    "REVIEW_REQUIRED",

                constitutionImpact:true,

                requiresFounderApproval:true

            };

        }

        return {

            planId,

            recommendationId:
                context.recommendationId,

            targetCapability:
                context.targetCapability,

            executionMode:
                "AUTHORIZED",

            constitutionImpact:false,

            requiresFounderApproval:false

        };

    }

}
"@ | Out-File `
    "$root/OperationalUpgradeExecutionEngine.ts" `
    -Encoding utf8

Write-Host "[5/5] Create Execution Boundary Test"

@"
import {
    OperationalUpgradeExecutionEngine
} from "../OperationalUpgradeExecutionEngine";

export function OperationalUpgradeExecutionTest(){

    const engine =
        new OperationalUpgradeExecutionEngine();

    const authorized =
        engine.createPlan({

            agentId:
                "MYSTICOS-AGENT-OPERATION-001",

            recommendationId:
                "gap-cross-worksheet-correlation",

            targetCapability:
                "CROSS_WORKSHEET_CORRELATION",

            governanceDecision:
                "ALLOW",

            constitutionImpact:false

        });

    if (
        authorized.executionMode !==
        "AUTHORIZED"
    ) {

        throw new Error(
            "ALLOW without Constitution impact must be AUTHORIZED"
        );

    }

    if (
        authorized.requiresFounderApproval !==
        false
    ) {

        throw new Error(
            "Non-Constitution upgrade must not require Founder approval"
        );

    }

    const constitutionUpgrade =
        engine.createPlan({

            agentId:
                "MYSTICOS-AGENT-OPERATION-001",

            recommendationId:
                "constitution-change",

            targetCapability:
                "CONSTITUTION_EVOLUTION",

            governanceDecision:
                "ALLOW",

            constitutionImpact:true

        });

    if (
        constitutionUpgrade.executionMode !==
        "REVIEW_REQUIRED"
    ) {

        throw new Error(
            "Constitution impact must require REVIEW"
        );

    }

    if (
        constitutionUpgrade.requiresFounderApproval !==
        true
    ) {

        throw new Error(
            "Constitution impact must require Founder approval"
        );

    }

    const review =
        engine.createPlan({

            agentId:
                "MYSTICOS-AGENT-OPERATION-001",

            recommendationId:
                "review-upgrade",

            targetCapability:
                "ANOMALY_DETECTION",

            governanceDecision:
                "REVIEW",

            constitutionImpact:false

        });

    if (
        review.executionMode !==
        "REVIEW_REQUIRED"
    ) {

        throw new Error(
            "REVIEW decision must remain REVIEW_REQUIRED"
        );

    }

    const blocked =
        engine.createPlan({

            agentId:
                "MYSTICOS-AGENT-OPERATION-001",

            recommendationId:
                "blocked-upgrade",

            targetCapability:
                "UNSAFE_CAPABILITY",

            governanceDecision:
                "BLOCK",

            constitutionImpact:false

        });

    if (
        blocked.executionMode !==
        "BLOCKED"
    ) {

        throw new Error(
            "BLOCK decision must remain BLOCKED"
        );

    }

    const invalid =
        engine.createPlan({

            agentId:"",

            recommendationId:"",

            targetCapability:"",

            governanceDecision:
                "ALLOW",

            constitutionImpact:false

        });

    if (
        invalid.executionMode !==
        "BLOCKED"
    ) {

        throw new Error(
            "Invalid execution identity must BLOCK"
        );

    }

    return
        "Operational Upgrade Execution Boundary PASS";

}
"@ | Out-File `
    "$root/tests/OperationalUpgradeExecution.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0) {

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-AGENT-040 TypeScript validation failed"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-AGENT-040 Complete"
Write-Host ""