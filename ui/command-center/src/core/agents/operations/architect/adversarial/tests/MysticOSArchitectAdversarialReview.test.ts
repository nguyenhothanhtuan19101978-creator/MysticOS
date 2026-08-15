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
