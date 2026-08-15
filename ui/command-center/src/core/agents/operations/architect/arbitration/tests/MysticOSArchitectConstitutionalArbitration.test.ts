import {
    MysticOSArchitectConstitutionalArbitrationEngine
} from "../MysticOSArchitectConstitutionalArbitrationEngine";

import {
    MysticOSArchitectArbitrationBoundary
} from "../MysticOSArchitectArbitrationBoundary";

import {
    MysticOSArchitectArbitrationRegistry
} from "../MysticOSArchitectArbitrationRegistry";

export function MysticOSArchitectConstitutionalArbitrationTest(){

    const engine =
        new MysticOSArchitectConstitutionalArbitrationEngine();

    const boundary =
        new MysticOSArchitectArbitrationBoundary();

    const registry =
        new MysticOSArchitectArbitrationRegistry();

    const founderEvidence = {

        evidenceId:
            "founder-001",

        source:
            "FOUNDER_INTENT" as const,

        statement:
            "Founder requires Constitution-first governance.",

        priority:
            120,

        confidence:
            95,

        immutable:
            true,

        createdAt:
            Date.now(),

        sealed:true

    };

    const request = {

        arbitrationId:
            "arbitration-001",

        pairId:
            "pair-001",

        proposalId:
            "proposal-001",

        dissentReason:
            "Architects disagree about execution strategy.",

        architectAPosition:
            "Proceed with staged execution.",

        architectBPosition:
            "Reject immediate execution.",

        evidenceIds:
            [
                "founder-001"
            ],

        createdAt:
            Date.now(),

        sealed:true

    };

    const founderResult =
        engine.arbitrate(
            request,
            [
                founderEvidence
            ]
        );

    registry.register(
        founderResult
    );

    if (
        founderResult.decision !==
        "ALLOW"
    ){

        throw new Error(
            "Verified Founder Intent should provide the governing direction."
        );

    }

    if (
        !founderResult.founderIntentVerified
    ){

        throw new Error(
            "Founder Intent verification failed."
        );

    }

    const founderGate =
        boundary.canExecute(
            founderResult
        );

    if (
        !founderGate.allowed
    ){

        throw new Error(
            "Verified Founder Intent arbitration should be eligible for governance."
        );

    }

    const realityEvidence = {

        evidenceId:
            "reality-001",

        source:
            "REALITY" as const,

        statement:
            "Previous execution caused verified regression.",

        priority:
            110,

        confidence:
            92,

        immutable:
            false,

        createdAt:
            Date.now(),

        sealed:true

    };

    const realityResult =
        engine.arbitrate(
            {
                ...request,

                arbitrationId:
                    "arbitration-reality",

                evidenceIds:
                    [
                        "reality-001"
                    ]

            },
            [
                realityEvidence
            ]
        );

    if (
        realityResult.decision !==
        "REJECT"
    ){

        throw new Error(
            "Verified Reality failure should reject the disputed path."
        );

    }

    if (
        boundary.canExecute(
            realityResult
        ).allowed
    ){

        throw new Error(
            "Reality rejection must block execution."
        );

    }

    const architectureEvidence = {

        evidenceId:
            "architecture-001",

        source:
            "ARCHITECTURE" as const,

        statement:
            "The proposed architecture is viable with rollback and verification.",

        priority:
            70,

        confidence:
            85,

        immutable:
            false,

        createdAt:
            Date.now(),

        sealed:true

    };

    const conditionalResult =
        engine.arbitrate(
            {
                ...request,

                arbitrationId:
                    "arbitration-conditional",

                evidenceIds:
                    [
                        "architecture-001"
                    ]

            },
            [
                architectureEvidence
            ]
        );

    if (
        conditionalResult.decision !==
        "CONDITIONAL"
    ){

        throw new Error(
            "Architecture-only evidence should produce conditional arbitration."
        );

    }

    if (
        boundary.canExecute(
            conditionalResult
        ).allowed
    ){

        throw new Error(
            "Conditional arbitration must not bypass governance."
        );

    }

    const emptyResult =
        engine.arbitrate(
            {
                ...request,

                arbitrationId:
                    "arbitration-empty",

                evidenceIds:
                    []

            },
            []
        );

    if (
        emptyResult.decision !==
        "ESCALATE"
    ){

        throw new Error(
            "Insufficient evidence must escalate."
        );

    }

    if (
        !boundary.requiresFounderVerification(
            emptyResult
        )
    ){

        throw new Error(
            "Missing authoritative evidence must require Founder verification."
        );

    }

    registry.register(
        realityResult
    );

    registry.register(
        conditionalResult
    );

    registry.register(
        emptyResult
    );

    if (
        registry.getEscalations(
            "pair-001"
        ).length !==
        1
    ){

        throw new Error(
            "Arbitration escalation registry failed."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-048 PASS";

}
