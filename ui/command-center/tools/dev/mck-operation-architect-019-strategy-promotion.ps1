# tools/dev/mck-operation-architect-019-strategy-promotion.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-019 ==="
Write-Host "Architect Experiment-to-Strategy Promotion Governance Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/strategy-promotion"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/5] Create Promotion Contract"

@"
export type MysticOSArchitectPromotionDecision =
    | "REJECT"
    | "CANDIDATE"
    | "PROMOTE";

export interface MysticOSArchitectPromotionEvidence {

    experimentId:string;

    cycleId:string;

    observedAlignment:number;

    improvement:number;

    hypothesisSupported:boolean;

    learningEligible:boolean;

    repeatedEvidenceCount:number;

    failedEvidenceCount:number;

    createdAt:number;

}

export interface MysticOSArchitectPromotionResult {

    experimentId:string;

    decision:
        MysticOSArchitectPromotionDecision;

    evidenceScore:number;

    confidence:number;

    reason:string;

    governanceRequired:boolean;

    evaluatedAt:number;

}
"@ | Out-File `
    "$root/MysticOSArchitectPromotionContract.ts" `
    -Encoding utf8

Write-Host "[2/5] Create Promotion Evaluator"

@"
import type {
    MysticOSArchitectPromotionEvidence,
    MysticOSArchitectPromotionResult
} from "./MysticOSArchitectPromotionContract";

export class MysticOSArchitectStrategyPromotionEvaluator {

    evaluate(
        evidence:
            MysticOSArchitectPromotionEvidence
    ):MysticOSArchitectPromotionResult {

        const alignmentScore =
            Math.min(
                evidence.observedAlignment *
                0.5,
                50
            );

        const repetitionScore =
            Math.min(
                evidence.repeatedEvidenceCount *
                10,
                30
            );

        const improvementScore =
            Math.min(
                Math.max(
                    evidence.improvement,
                    0
                ),
                20
            );

        const failurePenalty =
            evidence.failedEvidenceCount *
            15;

        const evidenceScore =
            Math.max(
                0,
                Math.round(
                    alignmentScore +
                    repetitionScore +
                    improvementScore -
                    failurePenalty
                )
            );

        let decision:
            "REJECT"
            | "CANDIDATE"
            | "PROMOTE";

        if (
            !evidence.learningEligible
        ){

            decision =
                "REJECT";

        } else if (
            evidenceScore >= 80 &&
            evidence.hypothesisSupported &&
            evidence.repeatedEvidenceCount >= 3 &&
            evidence.failedEvidenceCount === 0
        ){

            decision =
                "PROMOTE";

        } else if (
            evidenceScore >= 50
        ){

            decision =
                "CANDIDATE";

        } else {

            decision =
                "REJECT";

        }

        const confidence =
            Math.min(
                100,
                Math.round(
                    evidenceScore *
                    1.1
                )
            );

        return {

            experimentId:
                evidence.experimentId,

            decision,

            evidenceScore,

            confidence,

            reason:
                decision === "PROMOTE"
                    ? "Evidence satisfies autonomous strategy promotion threshold."
                    : decision === "CANDIDATE"
                        ? "Evidence is useful but insufficient for strategy promotion."
                        : "Evidence is insufficient or contaminated by failure.",

            governanceRequired:
                decision === "PROMOTE",

            evaluatedAt:
                Date.now()

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectStrategyPromotionEvaluator.ts" `
    -Encoding utf8

Write-Host "[3/5] Create Promotion Governance Gate"

@"
import type {
    MysticOSArchitectPromotionResult
} from "./MysticOSArchitectPromotionContract";

export interface MysticOSArchitectPromotionGovernanceDecision {

    experimentId:string;

    allowed:boolean;

    reason:string;

}

export class MysticOSArchitectPromotionGovernanceGate {

    evaluate(
        result:
            MysticOSArchitectPromotionResult
    ):MysticOSArchitectPromotionGovernanceDecision {

        if (
            result.decision !==
            "PROMOTE"
        ){

            return {

                experimentId:
                    result.experimentId,

                allowed:false,

                reason:
                    "Only PROMOTE candidates may enter strategy governance."

            };

        }

        if (
            result.confidence < 85
        ){

            return {

                experimentId:
                    result.experimentId,

                allowed:false,

                reason:
                    "Promotion confidence is below governance threshold."

            };

        }

        return {

            experimentId:
                result.experimentId,

            allowed:true,

            reason:
                "Strategy promotion evidence satisfies governance threshold."

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectPromotionGovernanceGate.ts" `
    -Encoding utf8

Write-Host "[4/5] Create Promotion Engine"

@"
import {
    MysticOSArchitectStrategyPromotionEvaluator
} from "./MysticOSArchitectStrategyPromotionEvaluator";

import {
    MysticOSArchitectPromotionGovernanceGate
} from "./MysticOSArchitectPromotionGovernanceGate";

import type {
    MysticOSArchitectPromotionEvidence,
    MysticOSArchitectPromotionResult
} from "./MysticOSArchitectPromotionContract";

export class MysticOSArchitectStrategyPromotionEngine {

    private readonly evaluator:
        MysticOSArchitectStrategyPromotionEvaluator;

    private readonly governance:
        MysticOSArchitectPromotionGovernanceGate;

    constructor(){

        this.evaluator =
            new MysticOSArchitectStrategyPromotionEvaluator();

        this.governance =
            new MysticOSArchitectPromotionGovernanceGate();

    }

    evaluate(
        evidence:
            MysticOSArchitectPromotionEvidence
    ):MysticOSArchitectPromotionResult {

        const result =
            this.evaluator.evaluate(
                evidence
            );

        if (
            result.decision !==
            "PROMOTE"
        ){

            return result;

        }

        const governance =
            this.governance.evaluate(
                result
            );

        if (
            !governance.allowed
        ){

            return {

                ...result,

                decision:
                    "CANDIDATE",

                reason:
                    governance.reason

            };

        }

        return result;

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectStrategyPromotionEngine.ts" `
    -Encoding utf8

Write-Host "[5/5] Create Promotion Test"

@"
import {
    MysticOSArchitectStrategyPromotionEngine
} from "../MysticOSArchitectStrategyPromotionEngine";

export function MysticOSArchitectStrategyPromotionTest(){

    const engine =
        new MysticOSArchitectStrategyPromotionEngine();

    const strongEvidence = {

        experimentId:
            "experiment-strong",

        cycleId:
            "cycle-001",

        observedAlignment:
            95,

        improvement:
            20,

        hypothesisSupported:
            true,

        learningEligible:
            true,

        repeatedEvidenceCount:
            3,

        failedEvidenceCount:
            0,

        createdAt:
            Date.now()

    };

    const promoted =
        engine.evaluate(
            strongEvidence
        );

    if (
        promoted.decision !==
        "PROMOTE"
    ){

        throw new Error(
            "Strong repeated evidence must be promoted"
        );

    }

    if (
        promoted.confidence < 85
    ){

        throw new Error(
            "Promoted strategy must satisfy confidence threshold"
        );

    }

    const weakEvidence = {

        ...strongEvidence,

        experimentId:
            "experiment-weak",

        observedAlignment:
            65,

        improvement:
            5,

        repeatedEvidenceCount:
            1

    };

    const weak =
        engine.evaluate(
            weakEvidence
        );

    if (
        weak.decision ===
        "PROMOTE"
    ){

        throw new Error(
            "Weak evidence must never be promoted"
        );

    }

    const contaminatedEvidence = {

        ...strongEvidence,

        experimentId:
            "experiment-contaminated",

        failedEvidenceCount:
            2

    };

    const contaminated =
        engine.evaluate(
            contaminatedEvidence
        );

    if (
        contaminated.decision ===
        "PROMOTE"
    ){

        throw new Error(
            "Failure-contaminated evidence must not be promoted"
        );

    }

    const invalidEvidence = {

        ...strongEvidence,

        experimentId:
            "experiment-invalid",

        learningEligible:
            false

    };

    const invalid =
        engine.evaluate(
            invalidEvidence
        );

    if (
        invalid.decision !==
        "REJECT"
    ){

        throw new Error(
            "Ineligible evidence must be rejected"
        );

    }

    return
        "MysticOS Architect Strategy Promotion PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectStrategyPromotion.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-019 TypeScript validation failed"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-019 Complete"
Write-Host ""