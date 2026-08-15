import {
    MysticOSArchitectAdaptiveReasoningEngine
} from "../MysticOSArchitectAdaptiveReasoningEngine";

import {
    MysticOSArchitectAdaptiveReasoningGuard
} from "../MysticOSArchitectAdaptiveReasoningGuard";

import {
    MysticOSArchitectPairAdaptationAdapter
} from "../MysticOSArchitectPairAdaptationAdapter";

import {
    MysticOSArchitectAdaptiveReasoningRegistry
} from "../MysticOSArchitectAdaptiveReasoningRegistry";

export function MysticOSArchitectAdaptiveReasoningTest(){

    const engine =
        new MysticOSArchitectAdaptiveReasoningEngine();

    const guard =
        new MysticOSArchitectAdaptiveReasoningGuard();

    const adapter =
        new MysticOSArchitectPairAdaptationAdapter();

    const registry =
        new MysticOSArchitectAdaptiveReasoningRegistry();

    const successfulSignals = [

        {

            experienceId:
                "exp-success-001",

            pairId:
                "pair-001",

            contextKey:
                "route-optimization",

            outcome:
                "SUCCESS" as const,

            lesson:
                "Staged rollout succeeded after Reality validation.",

            confidence:
                94,

            evidenceIds:
                [
                    "evidence-success"
                ],

            sealed:true

        }

    ];

    const reinforce =
        engine.derive(
            "pair-001",
            "route-optimization",
            successfulSignals
        );

    registry.register(
        reinforce
    );

    if (
        reinforce.adjustment !==
        "REINFORCE"
    ){

        throw new Error(
            "Successful experience should reinforce reasoning."
        );

    }

    if (
        !guard.validate(
            reinforce
        ).allowed
    ){

        throw new Error(
            "Valid adaptive reasoning should pass the guard."
        );

    }

    const failedSignals = [

        {

            experienceId:
                "exp-failed-001",

            pairId:
                "pair-001",

            contextKey:
                "route-optimization",

            outcome:
                "FAILED" as const,

            lesson:
                "Previous route strategy failed Reality verification.",

            confidence:
                91,

            evidenceIds:
                [
                    "evidence-failed"
                ],

            sealed:true

        },

        {

            experienceId:
                "exp-failed-002",

            pairId:
                "pair-001",

            contextKey:
                "route-optimization",

            outcome:
                "FAILED" as const,

            lesson:
                "Repeated route strategy failed.",

            confidence:
                89,

            evidenceIds:
                [
                    "evidence-failed-2"
                ],

            sealed:true

        }

    ];

    const avoid =
        engine.derive(
            "pair-001",
            "route-optimization",
            failedSignals
        );

    registry.register(
        avoid
    );

    if (
        avoid.adjustment !==
        "AVOID"
    ){

        throw new Error(
            "Repeated failure should produce AVOID."
        );

    }

    const escalationSignals = [

        {

            experienceId:
                "exp-escalated-001",

            pairId:
                "pair-001",

            contextKey:
                "route-optimization",

            outcome:
                "ESCALATED" as const,

            lesson:
                "Authoritative intent was unavailable.",

            confidence:
                92,

            evidenceIds:
                [],

            sealed:true

        }

    ];

    const escalate =
        engine.derive(
            "pair-001",
            "route-optimization",
            escalationSignals
        );

    registry.register(
        escalate
    );

    if (
        escalate.adjustment !==
        "ESCALATE"
    ){

        throw new Error(
            "Escalated experience should force renewed evidence."
        );

    }

    if (
        escalate.constitutionOverrideAllowed
    ){

        throw new Error(
            "Adaptive reasoning must never override Constitution."
        );

    }

    if (
        escalate.founderIntentOverrideAllowed
    ){

        throw new Error(
            "Adaptive reasoning must never override Founder Intent."
        );

    }

    const architectB =
        engine.derive(
            "pair-001",
            "route-optimization",
            successfulSignals
        );

    const pairAdaptation =
        adapter.combine(
            reinforce,
            architectB
        );

    if (
        pairAdaptation.pairId !==
        "pair-001"
    ){

        throw new Error(
            "Pair adaptation identity is invalid."
        );

    }

    if (
        pairAdaptation.lessons.length !==
        2
    ){

        throw new Error(
            "Both architects must contribute their experience lessons."
        );

    }

    const empty =
        engine.derive(
            "pair-001",
            "unknown-context",
            []
        );

    if (
        empty.adjustment !==
        "ESCALATE"
    ){

        throw new Error(
            "Unknown context must request new evidence."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-053 PASS";

}
