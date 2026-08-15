import {
    MysticOSArchitectCapabilityEvolutionEngine
} from "../MysticOSArchitectCapabilityEvolutionEngine";

import {
    MysticOSArchitectCapabilityRegistry
} from "../MysticOSArchitectCapabilityRegistry";

import {
    MysticOSArchitectCapabilityBoundaryBuilder
} from "../MysticOSArchitectCapabilityBoundary";

export function MysticOSArchitectCapabilityEvolutionTest(){

    const engine =
        new MysticOSArchitectCapabilityEvolutionEngine();

    const registry =
        new MysticOSArchitectCapabilityRegistry();

    const boundaryBuilder =
        new MysticOSArchitectCapabilityBoundaryBuilder();

    const plan = {

        planId:
            "plan-001",

        proposalId:
            "proposal-001",

        architectId:
            "architect-A",

        pairId:
            "pair-001",

        scope:
            "REASONING",

        targetCapability:
            "Reasoning uses verified collective memory.",

        decision:
            "ALLOW" as const,

        rolloutStage:
            "CANARY" as const,

        rollbackRequired:
            true,

        createdAt:
            Date.now(),

        sealed:true

    };

    const first =
        engine.createCanary(
            plan,
            "reasoning",
            null
        );

    registry.register(
        first.version
    );

    if (
        first.version.version !==
        1
    ){

        throw new Error(
            "First capability version must be v1."
        );

    }

    if (
        first.version.status !==
        "CANARY"
    ){

        throw new Error(
            "New capability must start as CANARY."
        );

    }

    const active =
        engine.activate(
            first.version,
            true
        );

    registry.register(
        active
    );

    if (
        active.status !==
        "ACTIVE"
    ){

        throw new Error(
            "Verified canary must become ACTIVE."
        );

    }

    const second =
        engine.createCanary(
            plan,
            "reasoning",
            active
        );

    registry.register(
        second.version
    );

    if (
        second.version.version !==
        2
    ){

        throw new Error(
            "Evolution must increment capability version."
        );

    }

    if (
        second.version.parentVersionId !==
        active.versionId
    ){

        throw new Error(
            "New capability must preserve version lineage."
        );

    }

    const rolledBack =
        engine.rollback(
            second.version
        );

    registry.register(
        rolledBack
    );

    if (
        rolledBack.status !==
        "ROLLED_BACK"
    ){

        throw new Error(
            "Failed evolution must support rollback."
        );

    }

    const history =
        registry.getCapabilityHistory(
            "architect-A",
            "reasoning"
        );

    if (
        history.length !==
        3
    ){

        throw new Error(
            "Capability history must preserve all versions."
        );

    }

    const boundary =
        boundaryBuilder.build(

            "architect-A",

            "reasoning",

            history

        );

    if (
        boundary.activeVersionId !==
        active.versionId
    ){

        throw new Error(
            "Active capability boundary must preserve verified version."
        );

    }

    if (
        boundary.canaryVersionId !==
        null
    ){

        throw new Error(
            "Rolled-back version must no longer remain canary."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-034 PASS";

}
