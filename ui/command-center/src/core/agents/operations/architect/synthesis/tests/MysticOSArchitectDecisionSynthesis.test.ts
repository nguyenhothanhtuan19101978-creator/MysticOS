import {
    MysticOSArchitectDecisionSynthesisEngine
} from "../MysticOSArchitectDecisionSynthesisEngine";

import {
    MysticOSArchitectDecisionExecutionBoundary
} from "../MysticOSArchitectDecisionExecutionBoundary";

import {
    MysticOSArchitectDecisionRegistry
} from "../MysticOSArchitectDecisionRegistry";

export function MysticOSArchitectDecisionSynthesisTest(){

    const engine =
        new MysticOSArchitectDecisionSynthesisEngine();

    const boundary =
        new MysticOSArchitectDecisionExecutionBoundary();

    const registry =
        new MysticOSArchitectDecisionRegistry();

    const base = {

        pairId:
            "pair-001",

        proposalId:
            "proposal-001",

        architectReviewIds:
            [
                "review-A",
                "review-B"
            ],

        evidenceIds:
            [
                "evidence-A",
                "evidence-B"
            ],

        dissentIds:
            [],

        arbitrationId:
            "arbitration-001",

        arbitrationConditions:
            [],

        founderIntentVerified:
            true,

        confidence:
            92,

        sealed:true

    };

    const proceed =
        engine.synthesize(
            {
                ...base,

                arbitrationDecision:
                    "ALLOW"

            }
        );

    registry.register(
        proceed
    );

    if (
        proceed.action !==
        "PROCEED"
    ){

        throw new Error(
            "ALLOW arbitration must synthesize PROCEED."
        );

    }

    if (
        proceed.executionAuthorized
    ){

        throw new Error(
            "Architect decision must never self-authorize execution."
        );

    }

    const blocked =
        boundary.authorize(
            proceed,
            false
        );

    if (
        blocked.allowed
    ){

        throw new Error(
            "Architect decision must not bypass governance."
        );

    }

    const approved =
        boundary.authorize(
            proceed,
            true
        );

    if (
        !approved.allowed
    ){

        throw new Error(
            "Governance-approved decision should pass execution boundary."
        );

    }

    const conditional =
        engine.synthesize(
            {
                ...base,

                arbitrationDecision:
                    "CONDITIONAL",

                arbitrationConditions:
                    [
                        "Require staged rollout.",
                        "Require rollback."
                    ]

            }
        );

    registry.register(
        conditional
    );

    if (
        conditional.action !==
        "PROCEED_WITH_CONDITIONS"
    ){

        throw new Error(
            "CONDITIONAL arbitration must preserve execution conditions."
        );

    }

    if (
        conditional.conditions.length !==
        2
    ){

        throw new Error(
            "Decision synthesis must preserve all governance conditions."
        );

    }

    if (
        boundary.authorize(
            conditional,
            false
        ).allowed
    ){

        throw new Error(
            "Conditional decision must require governance approval."
        );

    }

    const rejected =
        engine.synthesize(
            {
                ...base,

                arbitrationDecision:
                    "REJECT"

            }
        );

    registry.register(
        rejected
    );

    if (
        boundary.authorize(
            rejected,
            true
        ).allowed
    ){

        throw new Error(
            "Rejected decision must never execute."
        );

    }

    const escalated =
        engine.synthesize(
            {
                ...base,

                arbitrationDecision:
                    "ESCALATE",

                founderIntentVerified:
                    false

            }
        );

    registry.register(
        escalated
    );

    if (
        escalated.action !==
        "ESCALATE"
    ){

        throw new Error(
            "Escalation must remain escalation after synthesis."
        );

    }

    if (
        registry.getEscalations(
            "pair-001"
        ).length !==
        1
    ){

        throw new Error(
            "Decision escalation registry failed."
        );

    }

    const invalid =
        engine.synthesize(
            {
                ...base,

                sealed:false,

                arbitrationDecision:
                    "ALLOW"

            }
        );

    void invalid;

    return
        "MCK-OPERATION-ARCHITECT-049 PASS";

}
