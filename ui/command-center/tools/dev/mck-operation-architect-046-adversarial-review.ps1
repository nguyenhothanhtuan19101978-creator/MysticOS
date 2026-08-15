# tools/dev/mck-operation-architect-046-adversarial-review.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-046 ==="
Write-Host "Dual Architect Adversarial Review Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/adversarial"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/8] Create Independent Review Contract"

@"
export type MysticOSArchitectReviewPosition =
    | "SUPPORT"
    | "OPPOSE"
    | "CONDITIONAL";

export interface MysticOSArchitectIndependentReview {

    reviewId:string;

    architectId:string;

    pairId:string;

    proposalId:string;

    scenarioId:string;

    position:MysticOSArchitectReviewPosition;

    confidence:number;

    strengths:string[];

    weaknesses:string[];

    risks:string[];

    counterArguments:string[];

    evidenceIds:string[];

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectIndependentReview.ts" `
    -Encoding utf8

Write-Host "[2/8] Create Adversarial Challenge Contract"

@"
export interface MysticOSArchitectAdversarialChallenge {

    challengeId:string;

    sourceReviewId:string;

    targetArchitectId:string;

    challenge:string;

    challengedClaim:string;

    severity:
        "LOW"
        | "MEDIUM"
        | "HIGH"
        | "CRITICAL";

    evidenceIds:string[];

    requiresResponse:boolean;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectAdversarialChallenge.ts" `
    -Encoding utf8

Write-Host "[3/8] Create Review Engine"

@"
import type {
    MysticOSArchitectIndependentReview
} from "./MysticOSArchitectIndependentReview";

import type {
    MysticOSArchitectAdversarialChallenge
} from "./MysticOSArchitectAdversarialChallenge";

export class MysticOSArchitectAdversarialReviewEngine {

    challenge(
        source:MysticOSArchitectIndependentReview,
        target:MysticOSArchitectIndependentReview
    ):MysticOSArchitectAdversarialChallenge {

        if (
            !source.sealed ||
            !target.sealed
        ){

            throw new Error(
                "Only sealed reviews may enter adversarial review."
            );

        }

        if (
            source.pairId !==
            target.pairId
        ){

            throw new Error(
                "Architects from different pairs cannot directly challenge each other."
            );

        }

        if (
            source.architectId ===
            target.architectId
        ){

            throw new Error(
                "An architect cannot adversarially challenge itself."
            );

        }

        const severity =
            source.position ===
            target.position
                ? "LOW"
                : (
                    source.confidence >= 80 &&
                    target.confidence >= 80
                )
                    ? "HIGH"
                    : "MEDIUM";

        return {

            challengeId:
                source.reviewId +
                "-challenge-" +
                target.reviewId,

            sourceReviewId:
                source.reviewId,

            targetArchitectId:
                target.architectId,

            challenge:
                target.position ===
                "SUPPORT"
                    ? "Challenge supporting assumptions and identify failure modes."
                    : "Challenge opposition assumptions and identify missed benefits.",

            challengedClaim:
                target.weaknesses[0] ??
                target.strengths[0] ??
                "Primary architectural position.",

            severity,

            evidenceIds:
                [
                    ...source.evidenceIds,
                    ...target.evidenceIds
                ],

            requiresResponse:
                severity ===
                "HIGH" ||
                severity ===
                "CRITICAL",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

    determineOutcome(
        a:MysticOSArchitectIndependentReview,
        b:MysticOSArchitectIndependentReview,
        challenges:MysticOSArchitectAdversarialChallenge[]
    ){

        if (
            !a.sealed ||
            !b.sealed
        ){

            throw new Error(
                "Unsealed reviews cannot produce an adversarial outcome."
            );

        }

        const criticalChallenge =
            challenges.some(
                challenge =>
                    challenge.severity ===
                    "CRITICAL"
            );

        const highChallenge =
            challenges.some(
                challenge =>
                    challenge.severity ===
                    "HIGH"
            );

        if (
            criticalChallenge
        ){

            return {

                outcome:
                    "DEADLOCK" as const,

                reason:
                    "Critical unresolved challenge remains.",

                requiresGovernanceEscalation:
                    true

            };

        }

        if (
            a.position ===
            b.position &&
            !highChallenge
        ){

            return {

                outcome:
                    "CONSENSUS" as const,

                reason:
                    "Both architects independently reached compatible positions.",

                requiresGovernanceEscalation:
                    false

            };

        }

        if (
            highChallenge
        ){

            return {

                outcome:
                    "DISSENT" as const,

                reason:
                    "High-severity architectural challenge remains unresolved.",

                requiresGovernanceEscalation:
                    true

            };

        }

        return {

            outcome:
                "CONDITIONAL" as const,

            reason:
                "Architect positions differ but can proceed only with explicit conditions.",

            requiresGovernanceEscalation:
                true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectAdversarialReviewEngine.ts" `
    -Encoding utf8

Write-Host "[4/8] Create Review Boundary"

@"
import type {
    MysticOSArchitectIndependentReview
} from "./MysticOSArchitectIndependentReview";

import type {
    MysticOSArchitectAdversarialChallenge
} from "./MysticOSArchitectAdversarialChallenge";

export class MysticOSArchitectAdversarialBoundary {

    validatePair(
        a:MysticOSArchitectIndependentReview,
        b:MysticOSArchitectIndependentReview
    ){

        if (
            a.pairId !==
            b.pairId
        ){

            return {

                allowed:false,

                reason:
                    "Reviews must belong to the same architect pair."

            };

        }

        if (
            a.architectId ===
            b.architectId
        ){

            return {

                allowed:false,

                reason:
                    "Dual review requires two distinct architects."

            };

        }

        if (
            a.proposalId !==
            b.proposalId
        ){

            return {

                allowed:false,

                reason:
                    "Both architects must review the same proposal."

            };

        }

        return {

            allowed:true,

            reason:
                "Independent dual-architect review is structurally valid."

        };

    }

    requiresResponse(
        challenge:MysticOSArchitectAdversarialChallenge
    ){

        return (
            challenge.requiresResponse
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectAdversarialBoundary.ts" `
    -Encoding utf8

Write-Host "[5/8] Create Review Result Contract"

@"
import type {
    MysticOSArchitectAdversarialChallenge
} from "./MysticOSArchitectAdversarialChallenge";

export interface MysticOSArchitectAdversarialResult {

    pairId:string;

    proposalId:string;

    architectAReviewId:string;

    architectBReviewId:string;

    challenges:MysticOSArchitectAdversarialChallenge[];

    outcome:
        "CONSENSUS"
        | "DISSENT"
        | "CONDITIONAL"
        | "DEADLOCK";

    reason:string;

    governanceRequired:boolean;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectAdversarialResult.ts" `
    -Encoding utf8

Write-Host "[6/8] Create Tests"

@"
import {
    MysticOSArchitectAdversarialReviewEngine
} from "../MysticOSArchitectAdversarialReviewEngine";

import {
    MysticOSArchitectAdversarialBoundary
} from "../MysticOSArchitectAdversarialBoundary";

export function MysticOSArchitectAdversarialReviewTest(){

    const engine =
        new MysticOSArchitectAdversarialReviewEngine();

    const boundary =
        new MysticOSArchitectAdversarialBoundary();

    const architectA = {

        reviewId:
            "review-A",

        architectId:
            "architect-A",

        pairId:
            "pair-001",

        proposalId:
            "proposal-001",

        scenarioId:
            "scenario-001",

        position:
            "SUPPORT" as const,

        confidence:
            88,

        strengths:
            [
                "High reversibility."
            ],

        weaknesses:
            [
                "Requires additional validation."
            ],

        risks:
            [
                "Implementation complexity."
            ],

        counterArguments:
            [
                "Complexity is bounded."
            ],

        evidenceIds:
            [
                "evidence-A"
            ],

        createdAt:
            Date.now(),

        sealed:true

    };

    const architectB = {

        reviewId:
            "review-B",

        architectId:
            "architect-B",

        pairId:
            "pair-001",

        proposalId:
            "proposal-001",

        scenarioId:
            "scenario-001",

        position:
            "OPPOSE" as const,

        confidence:
            91,

        strengths:
            [
                "Avoids unnecessary mutation."
            ],

        weaknesses:
            [
                "May delay improvement."
            ],

        risks:
            [
                "Historical regression risk."
            ],

        counterArguments:
            [
                "Past evidence indicates caution."
            ],

        evidenceIds:
            [
                "evidence-B"
            ],

        createdAt:
            Date.now(),

        sealed:true

    };

    const validation =
        boundary.validatePair(
            architectA,
            architectB
        );

    if (
        !validation.allowed
    ){

        throw new Error(
            "Valid dual-architect review was rejected."
        );

    }

    const challengeA =
        engine.challenge(
            architectA,
            architectB
        );

    const challengeB =
        engine.challenge(
            architectB,
            architectA
        );

    if (
        !challengeA.sealed ||
        !challengeB.sealed
    ){

        throw new Error(
            "Adversarial challenges must be sealed."
        );

    }

    if (
        challengeA.targetArchitectId !==
        "architect-B"
    ){

        throw new Error(
            "Architect A must challenge Architect B."
        );

    }

    if (
        challengeB.targetArchitectId !==
        "architect-A"
    ){

        throw new Error(
            "Architect B must challenge Architect A."
        );

    }

    const outcome =
        engine.determineOutcome(
            architectA,
            architectB,
            [
                challengeA,
                challengeB
            ]
        );

    if (
        outcome.outcome !==
        "DISSENT"
    ){

        throw new Error(
            "High-confidence opposing positions must produce dissent."
        );

    }

    if (
        !outcome.requiresGovernanceEscalation
    ){

        throw new Error(
            "Unresolved adversarial dissent must escalate to governance."
        );

    }

    const samePositionA = {

        ...architectA,

        reviewId:
            "review-A2",

        position:
            "SUPPORT" as const

    };

    const samePositionB = {

        ...architectB,

        reviewId:
            "review-B2",

        position:
            "SUPPORT" as const,

        confidence:
            70

    };

    const compatibleChallenge =
        engine.challenge(
            samePositionA,
            samePositionB
        );

    const consensus =
        engine.determineOutcome(
            samePositionA,
            samePositionB,
            [
                compatibleChallenge
            ]
        );

    if (
        consensus.outcome !==
        "CONSENSUS"
    ){

        throw new Error(
            "Compatible independent positions should reach consensus."
        );

    }

    const deadlockA = {

        ...architectA,

        reviewId:
            "review-deadlock-A",

        confidence:
            98

    };

    const deadlockB = {

        ...architectB,

        reviewId:
            "review-deadlock-B",

        confidence:
            98

    };

    const criticalChallenge = {

        ...challengeA,

        challengeId:
            "critical-challenge",

        severity:
            "CRITICAL" as const,

        requiresResponse:
            true

    };

    const deadlock =
        engine.determineOutcome(
            deadlockA,
            deadlockB,
            [
                criticalChallenge
            ]
        );

    if (
        deadlock.outcome !==
        "DEADLOCK"
    ){

        throw new Error(
            "Critical unresolved challenge must produce deadlock."
        );

    }

    if (
        !deadlock.requiresGovernanceEscalation
    ){

        throw new Error(
            "Deadlock must escalate to governance."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-046 PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectAdversarialReview.test.ts" `
    -Encoding utf8

Write-Host "[7/8] Create Runtime Contract"

@"
import type {
    MysticOSArchitectIndependentReview
} from "./MysticOSArchitectIndependentReview";

import type {
    MysticOSArchitectAdversarialResult
} from "./MysticOSArchitectAdversarialResult";

export class MysticOSArchitectAdversarialRuntime {

    review(
        architectA:MysticOSArchitectIndependentReview,
        architectB:MysticOSArchitectIndependentReview
    ):MysticOSArchitectAdversarialResult {

        if (
            architectA.architectId ===
            architectB.architectId
        ){

            throw new Error(
                "Adversarial runtime requires two distinct architects."
            );

        }

        return {

            pairId:
                architectA.pairId,

            proposalId:
                architectA.proposalId,

            architectAReviewId:
                architectA.reviewId,

            architectBReviewId:
                architectB.reviewId,

            challenges:[],

            outcome:
                "CONDITIONAL",

            reason:
                "Reviews must be challenged by the adversarial engine before final outcome.",

            governanceRequired:
                true,

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectAdversarialRuntime.ts" `
    -Encoding utf8

Write-Host "[8/8] Build Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-046 TypeScript validation failed."
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-046 Complete."
Write-Host ""