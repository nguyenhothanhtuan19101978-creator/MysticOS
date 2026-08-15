import {
    MysticOSArchitectPredictiveRiskEngine
} from "../MysticOSArchitectPredictiveRiskEngine";

import {
    MysticOSArchitectRiskAssessmentBoundary
} from "../MysticOSArchitectRiskAssessmentBoundary";

import {
    MysticOSArchitectRiskRegistry
} from "../MysticOSArchitectRiskRegistry";

export function MysticOSArchitectPredictiveRiskTest(){

    const engine =
        new MysticOSArchitectPredictiveRiskEngine();

    const boundary =
        new MysticOSArchitectRiskAssessmentBoundary();

    const registry =
        new MysticOSArchitectRiskRegistry();

    const memories = [

        {

            memoryId:
                "memory-critical-regression",

            pairId:
                "pair-001",

            capabilityId:
                "reasoning",

            pattern:
                "REGRESSION",

            lesson:
                "Incomplete evidence previously caused architectural regression.",

            evidenceIds:
                [
                    "verification-001"
                ],

            confidence:
                95,

            recurrence:
                4,

            importance:
                "CRITICAL" as const,

            firstObservedAt:
                1000,

            lastObservedAt:
                2000,

            accessCount:
                0,

            sealed:true

        },

        {

            memoryId:
                "memory-success",

            pairId:
                "pair-001",

            capabilityId:
                "reasoning",

            pattern:
                "SUCCESS",

            lesson:
                "Dual verification improved architectural reliability.",

            evidenceIds:
                [
                    "verification-002"
                ],

            confidence:
                85,

            recurrence:
                2,

            importance:
                "HIGH" as const,

            firstObservedAt:
                1000,

            lastObservedAt:
                2000,

            accessCount:
                0,

            sealed:true

        }

    ];

    const signals =
        engine.predict(
            "pair-001",
            "reasoning",
            "proposal-001",
            memories
        );

    if (
        signals.length !==
        2
    ){

        throw new Error(
            "Predictive engine must evaluate the active pair memories."
        );

    }

    if (
        signals[0].level !==
        "CRITICAL"
    ){

        throw new Error(
            "Critical recurring memory must produce critical risk."
        );

    }

    const assessment =
        boundary.assess(
            "pair-001",
            "reasoning",
            "proposal-001",
            signals
        );

    registry.register(
        assessment
    );

    if (
        assessment.level !==
        "CRITICAL"
    ){

        throw new Error(
            "Aggregate assessment must preserve critical risk."
        );

    }

    if (
        !assessment.mitigationRequired
    ){

        throw new Error(
            "Critical risk must require mitigation."
        );

    }

    if (
        !assessment.governanceEscalationRequired
    ){

        throw new Error(
            "Critical risk must escalate to governance."
        );

    }

    const blocked =
        boundary.canProceed(
            assessment,
            false
        );

    if (
        blocked.allowed
    ){

        throw new Error(
            "Critical risk without mitigation must be blocked."
        );

    }

    const allowed =
        boundary.canProceed(
            assessment,
            true
        );

    if (
        !allowed.allowed
    ){

        throw new Error(
            "Explicit mitigation must permit progression to governance."
        );

    }

    const critical =
        registry.getCritical(
            "pair-001"
        );

    if (
        critical.length !==
        1
    ){

        throw new Error(
            "Critical risk registry query failed."
        );

    }

    const isolated =
        registry.getForPair(
            "pair-002"
        );

    if (
        isolated.length !==
        0
    ){

        throw new Error(
            "Risk assessments must remain isolated by architect pair."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-044 PASS";

}
