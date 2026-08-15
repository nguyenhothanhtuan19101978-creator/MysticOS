import {
    MysticOSArchitectNegotiationEngine
} from "../MysticOSArchitectNegotiationEngine";

import {
    MysticOSArchitectConsensusBoundary
} from "../MysticOSArchitectConsensusBoundary";

import {
    MysticOSArchitectNegotiationRegistry
} from "../MysticOSArchitectNegotiationRegistry";

export function MysticOSArchitectNegotiationConsensusTest(){

    const engine =
        new MysticOSArchitectNegotiationEngine();

    const boundary =
        new MysticOSArchitectConsensusBoundary();

    const registry =
        new MysticOSArchitectNegotiationRegistry();

    const architectA = {

        architectId:
            "architect-A",

        pairId:
            "pair-001",

        proposalId:
            "proposal-001",

        position:
            "CONDITIONAL" as const,

        conditions:
            [
                "Require runtime verification."
            ],

        concessions:
            [
                "Accept limited rollout."
            ],

        nonNegotiables:
            [],

        evidenceIds:
            [
                "evidence-A"
            ],

        confidence:
            90,

        createdAt:
            Date.now(),

        sealed:true

    };

    const architectB = {

        architectId:
            "architect-B",

        pairId:
            "pair-001",

        proposalId:
            "proposal-001",

        position:
            "CONDITIONAL" as const,

        conditions:
            [
                "Require rollback capability."
            ],

        concessions:
            [
                "Accept staged execution."
            ],

        nonNegotiables:
            [],

        evidenceIds:
            [
                "evidence-B"
            ],

        confidence:
            88,

        createdAt:
            Date.now(),

        sealed:true

    };

    const negotiation =
        engine.createProposal(
            architectA,
            architectB
        );

    if (
        !negotiation.sealed
    ){

        throw new Error(
            "Negotiation proposal must be sealed."
        );

    }

    registry.registerNegotiation(
        negotiation
    );

    const consensus =
        engine.formConsensus(
            architectA,
            architectB
        );

    registry.registerConsensus(
        consensus
    );

    if (
        consensus.status !==
        "CONDITIONAL_CONSENSUS"
    ){

        throw new Error(
            "Compatible conditions should produce conditional consensus."
        );

    }

    if (
        consensus.agreedConditions.length !==
        2
    ){

        throw new Error(
            "Consensus must preserve both architect conditions."
        );

    }

    const blocked =
        boundary.canAdvance(
            consensus
        );

    if (
        blocked.allowed
    ){

        throw new Error(
            "Conditional consensus must not bypass governance."
        );

    }

    const acceptA = {

        ...architectA,

        position:
            "ACCEPT" as const,

        conditions:[],

        concessions:[],

        nonNegotiables:[]

    };

    const acceptB = {

        ...architectB,

        position:
            "ACCEPT" as const,

        conditions:[],

        concessions:[],

        nonNegotiables:[]

    };

    const directConsensus =
        engine.formConsensus(
            acceptA,
            acceptB
        );

    if (
        directConsensus.status !==
        "CONSENSUS"
    ){

        throw new Error(
            "Two compatible unconditional accepts must reach consensus."
        );

    }

    const allowed =
        boundary.canAdvance(
            directConsensus
        );

    if (
        !allowed.allowed
    ){

        throw new Error(
            "Direct consensus should be eligible to advance."
        );

    }

    const rejectA = {

        ...architectA,

        position:
            "REJECT" as const,

        nonNegotiables:
            [
                "Architecture boundary cannot be crossed."
            ]

    };

    const rejectB = {

        ...architectB,

        position:
            "ACCEPT" as const,

        nonNegotiables:
            []

    };

    const deadlock =
        engine.formConsensus(
            rejectA,
            rejectB
        );

    if (
        deadlock.status !==
        "DEADLOCK"
    ){

        throw new Error(
            "Unresolved rejection must produce deadlock."
        );

    }

    if (
        !boundary.requiresArbitration(
            deadlock
        )
    ){

        throw new Error(
            "Deadlock must require constitutional arbitration."
        );

    }

    if (
        registry.getDeadlocks(
            "pair-001"
        ).length !==
        0
    ){

        throw new Error(
            "Unregistered deadlock must not appear in registry."
        );

    }

    registry.registerConsensus(
        deadlock
    );

    if (
        registry.getDeadlocks(
            "pair-001"
        ).length !==
        1
    ){

        throw new Error(
            "Registered deadlock must be retrievable."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-047 PASS";

}
