Write-Host ""
Write-Host "=== MCK-OPERATION-AGENT-041 ==="
Write-Host "Operational Agent Upgrade Verification & Reality Feedback Layer"
Write-Host ""

$root = "src/core/agents/operations/improvement/verification"

New-Item `
    -ItemType Directory `
    -Force `
    -Path "$root/tests" | Out-Null

Write-Host "[1/5] Create Upgrade Verification Contract"

@"
export interface OperationalUpgradeVerification {

    verificationId:string;

    planId:string;

    status:
        | "PENDING"
        | "IMPROVED"
        | "UNCHANGED"
        | "REGRESSED"
        | "INCONCLUSIVE";

    baselineScore:number;

    observedScore:number;

    improvementDelta:number;

    confidence:number;

}
"@ | Out-File `
    "$root/OperationalUpgradeVerification.ts" `
    -Encoding utf8

Write-Host "[2/5] Create Reality Feedback Contract"

@"
export interface OperationalUpgradeRealityFeedback {

    feedbackId:string;

    planId:string;

    observedOutcome:string;

    evidence:string[];

    verified:boolean;

}
"@ | Out-File `
    "$root/OperationalUpgradeRealityFeedback.ts" `
    -Encoding utf8

Write-Host "[3/5] Create Verification Context Contract"

@"
export interface OperationalUpgradeVerificationContext {

    planId:string;

    baselineScore:number;

    observedScore:number;

    evidenceAvailable:boolean;

    confidence:number;

}
"@ | Out-File `
    "$root/OperationalUpgradeVerificationContext.ts" `
    -Encoding utf8

Write-Host "[4/5] Create Verification Engine"

@"
import type {
    OperationalUpgradeVerification
} from "./OperationalUpgradeVerification";

import type {
    OperationalUpgradeVerificationContext
} from "./OperationalUpgradeVerificationContext";

export class OperationalUpgradeVerificationEngine {

    private readonly minimumConfidence:number = 80;

    verify(
        context:OperationalUpgradeVerificationContext
    ):OperationalUpgradeVerification {

        const verificationId =
            "verification-" +
            Date.now();

        const improvementDelta =
            context.observedScore -
            context.baselineScore;

        if (
            !context.planId
        ) {

            return {

                verificationId,

                planId:
                    context.planId,

                status:
                    "INCONCLUSIVE",

                baselineScore:
                    context.baselineScore,

                observedScore:
                    context.observedScore,

                improvementDelta,

                confidence:
                    context.confidence

            };

        }

        if (
            !context.evidenceAvailable
        ) {

            return {

                verificationId,

                planId:
                    context.planId,

                status:
                    "INCONCLUSIVE",

                baselineScore:
                    context.baselineScore,

                observedScore:
                    context.observedScore,

                improvementDelta,

                confidence:
                    context.confidence

            };

        }

        if (
            context.confidence <
            this.minimumConfidence
        ) {

            return {

                verificationId,

                planId:
                    context.planId,

                status:
                    "INCONCLUSIVE",

                baselineScore:
                    context.baselineScore,

                observedScore:
                    context.observedScore,

                improvementDelta,

                confidence:
                    context.confidence

            };

        }

        let status:
            | "IMPROVED"
            | "UNCHANGED"
            | "REGRESSED";

        if (
            improvementDelta > 0
        ) {

            status =
                "IMPROVED";

        } else if (
            improvementDelta === 0
        ) {

            status =
                "UNCHANGED";

        } else {

            status =
                "REGRESSED";

        }

        return {

            verificationId,

            planId:
                context.planId,

            status,

            baselineScore:
                context.baselineScore,

            observedScore:
                context.observedScore,

            improvementDelta,

            confidence:
                context.confidence

        };

    }

}
"@ | Out-File `
    "$root/OperationalUpgradeVerificationEngine.ts" `
    -Encoding utf8

Write-Host "[5/5] Create Verification Test"

@"
import {
    OperationalUpgradeVerificationEngine
} from "../OperationalUpgradeVerificationEngine";

export function OperationalUpgradeVerificationTest(){

    const engine =
        new OperationalUpgradeVerificationEngine();

    const improved =
        engine.verify({

            planId:
                "upgrade-plan-001",

            baselineScore:
                100,

            observedScore:
                120,

            evidenceAvailable:true,

            confidence:
                95

        });

    if (
        improved.status !==
        "IMPROVED"
    ) {

        throw new Error(
            "Expected IMPROVED verification"
        );

    }

    if (
        improved.improvementDelta !==
        20
    ) {

        throw new Error(
            "Improvement delta calculation failed"
        );

    }

    const unchanged =
        engine.verify({

            planId:
                "upgrade-plan-002",

            baselineScore:
                100,

            observedScore:
                100,

            evidenceAvailable:true,

            confidence:
                95

        });

    if (
        unchanged.status !==
        "UNCHANGED"
    ) {

        throw new Error(
            "Expected UNCHANGED verification"
        );

    }

    const regressed =
        engine.verify({

            planId:
                "upgrade-plan-003",

            baselineScore:
                100,

            observedScore:
                80,

            evidenceAvailable:true,

            confidence:
                95

        });

    if (
        regressed.status !==
        "REGRESSED"
    ) {

        throw new Error(
            "Expected REGRESSED verification"
        );

    }

    if (
        regressed.improvementDelta !==
        -20
    ) {

        throw new Error(
            "Regression delta calculation failed"
        );

    }

    const noEvidence =
        engine.verify({

            planId:
                "upgrade-plan-004",

            baselineScore:
                100,

            observedScore:
                130,

            evidenceAvailable:false,

            confidence:
                99

        });

    if (
        noEvidence.status !==
        "INCONCLUSIVE"
    ) {

        throw new Error(
            "Missing evidence must produce INCONCLUSIVE"
        );

    }

    const lowConfidence =
        engine.verify({

            planId:
                "upgrade-plan-005",

            baselineScore:
                100,

            observedScore:
                130,

            evidenceAvailable:true,

            confidence:
                50

        });

    if (
        lowConfidence.status !==
        "INCONCLUSIVE"
    ) {

        throw new Error(
            "Low confidence must produce INCONCLUSIVE"
        );

    }

    return
        "Operational Upgrade Verification PASS";

}
"@ | Out-File `
    "$root/tests/OperationalUpgradeVerification.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0) {

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-AGENT-041 TypeScript validation failed"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-AGENT-041 Complete"
Write-Host ""