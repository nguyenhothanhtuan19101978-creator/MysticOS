Write-Host ""
Write-Host "=== MCK-OPERATION-AGENT-039 ==="
Write-Host "Operational Agent Autonomous Upgrade Governance Layer"
Write-Host ""

$root = "src/core/agents/operations/improvement/governance"

New-Item `
    -ItemType Directory `
    -Force `
    -Path "$root/tests" | Out-Null

Write-Host "[1/5] Create Governance Decision Contract"

@"
export interface OperationalUpgradeGovernanceDecision {

    recommendationId:string;

    decision:
        | "ALLOW"
        | "REVIEW"
        | "BLOCK";

    reason:string;

    governanceRequired:boolean;

}
"@ | Out-File `
    "$root/OperationalUpgradeGovernanceDecision.ts" `
    -Encoding utf8

Write-Host "[2/5] Create Governance Policy Contract"

@"
export interface OperationalUpgradeGovernancePolicy {

    minimumConfidence:number;

    maximumAutoRisk:number;

    minimumBenefitForAllow:number;

}
"@ | Out-File `
    "$root/OperationalUpgradeGovernancePolicy.ts" `
    -Encoding utf8

Write-Host "[3/5] Create Governance Context Contract"

@"
export interface OperationalUpgradeGovernanceContext {

    agentId:string;

    recommendationId:string;

    evidenceAvailable:boolean;

    expectedBenefit:number;

    expectedRisk:number;

    confidence:number;

}
"@ | Out-File `
    "$root/OperationalUpgradeGovernanceContext.ts" `
    -Encoding utf8

Write-Host "[4/5] Create Governance Engine"

@"
import type {
    OperationalUpgradeGovernanceDecision
} from "./OperationalUpgradeGovernanceDecision";

import type {
    OperationalUpgradeGovernancePolicy
} from "./OperationalUpgradeGovernancePolicy";

import type {
    OperationalUpgradeGovernanceContext
} from "./OperationalUpgradeGovernanceContext";

export class OperationalUpgradeGovernanceEngine {

    constructor(
        private readonly policy:
            OperationalUpgradeGovernancePolicy = {

                minimumConfidence:80,

                maximumAutoRisk:30,

                minimumBenefitForAllow:75

            }
    ) {}

    evaluate(
        context:OperationalUpgradeGovernanceContext
    ):OperationalUpgradeGovernanceDecision {

        if (
            !context.recommendationId ||
            !context.agentId
        ) {

            return {

                recommendationId:
                    context.recommendationId,

                decision:
                    "BLOCK",

                reason:
                    "Missing governance identity.",

                governanceRequired:true

            };

        }

        if (
            !context.evidenceAvailable
        ) {

            return {

                recommendationId:
                    context.recommendationId,

                decision:
                    "BLOCK",

                reason:
                    "Upgrade evidence is unavailable.",

                governanceRequired:true

            };

        }

        if (
            context.confidence <
            this.policy.minimumConfidence
        ) {

            return {

                recommendationId:
                    context.recommendationId,

                decision:
                    "REVIEW",

                reason:
                    "Prediction confidence is below governance threshold.",

                governanceRequired:true

            };

        }

        if (
            context.expectedRisk >
            this.policy.maximumAutoRisk
        ) {

            return {

                recommendationId:
                    context.recommendationId,

                decision:
                    "REVIEW",

                reason:
                    "Expected risk exceeds autonomous governance threshold.",

                governanceRequired:true

            };

        }

        if (
            context.expectedBenefit <
            this.policy.minimumBenefitForAllow
        ) {

            return {

                recommendationId:
                    context.recommendationId,

                decision:
                    "REVIEW",

                reason:
                    "Expected benefit does not meet governance threshold.",

                governanceRequired:true

            };

        }

        return {

            recommendationId:
                context.recommendationId,

            decision:
                "ALLOW",

            reason:
                "Evidence, confidence, risk and expected benefit satisfy governance policy.",

            governanceRequired:true

        };

    }

}
"@ | Out-File `
    "$root/OperationalUpgradeGovernanceEngine.ts" `
    -Encoding utf8

Write-Host "[5/5] Create Governance Test"

@"
import {
    OperationalUpgradeGovernanceEngine
} from "../OperationalUpgradeGovernanceEngine";

export function OperationalUpgradeGovernanceTest(){

    const engine =
        new OperationalUpgradeGovernanceEngine();

    const allowed =
        engine.evaluate({

            agentId:
                "MYSTICOS-AGENT-OPERATION-001",

            recommendationId:
                "gap-cross-worksheet-correlation",

            evidenceAvailable:true,

            expectedBenefit:88,

            expectedRisk:22,

            confidence:91

        });

    if (
        allowed.decision !==
        "ALLOW"
    ) {

        throw new Error(
            "Expected ALLOW governance decision"
        );

    }

    if (
        allowed.governanceRequired !==
        true
    ) {

        throw new Error(
            "Governance boundary flag must remain enabled"
        );

    }

    const noEvidence =
        engine.evaluate({

            agentId:
                "MYSTICOS-AGENT-OPERATION-001",

            recommendationId:
                "gap-test",

            evidenceAvailable:false,

            expectedBenefit:95,

            expectedRisk:5,

            confidence:99

        });

    if (
        noEvidence.decision !==
        "BLOCK"
    ) {

        throw new Error(
            "Missing evidence must BLOCK"
        );

    }

    const lowConfidence =
        engine.evaluate({

            agentId:
                "MYSTICOS-AGENT-OPERATION-001",

            recommendationId:
                "gap-low-confidence",

            evidenceAvailable:true,

            expectedBenefit:90,

            expectedRisk:10,

            confidence:60

        });

    if (
        lowConfidence.decision !==
        "REVIEW"
    ) {

        throw new Error(
            "Low confidence must require REVIEW"
        );

    }

    const highRisk =
        engine.evaluate({

            agentId:
                "MYSTICOS-AGENT-OPERATION-001",

            recommendationId:
                "gap-high-risk",

            evidenceAvailable:true,

            expectedBenefit:95,

            expectedRisk:70,

            confidence:95

        });

    if (
        highRisk.decision !==
        "REVIEW"
    ) {

        throw new Error(
            "High risk must require REVIEW"
        );

    }

    const lowBenefit =
        engine.evaluate({

            agentId:
                "MYSTICOS-AGENT-OPERATION-001",

            recommendationId:
                "gap-low-benefit",

            evidenceAvailable:true,

            expectedBenefit:40,

            expectedRisk:10,

            confidence:95

        });

    if (
        lowBenefit.decision !==
        "REVIEW"
    ) {

        throw new Error(
            "Low benefit must require REVIEW"
        );

    }

    const invalidIdentity =
        engine.evaluate({

            agentId:"",

            recommendationId:"",

            evidenceAvailable:true,

            expectedBenefit:100,

            expectedRisk:0,

            confidence:100

        });

    if (
        invalidIdentity.decision !==
        "BLOCK"
    ) {

        throw new Error(
            "Invalid governance identity must BLOCK"
        );

    }

    return
        "Operational Upgrade Governance PASS";

}
"@ | Out-File `
    "$root/tests/OperationalUpgradeGovernance.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0) {

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-AGENT-039 TypeScript validation failed"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-AGENT-039 Complete"
Write-Host ""