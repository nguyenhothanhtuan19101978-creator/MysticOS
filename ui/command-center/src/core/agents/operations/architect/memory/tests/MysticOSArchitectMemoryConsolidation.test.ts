import {
    MysticOSArchitectMemoryConsolidationEngine
} from "../MysticOSArchitectMemoryConsolidationEngine";

import {
    MysticOSArchitectMemoryBoundary
} from "../MysticOSArchitectMemoryBoundary";

import {
    MysticOSArchitectPairMemoryRegistry
} from "../MysticOSArchitectPairMemoryRegistry";

export function MysticOSArchitectMemoryConsolidationTest(){

    const engine =
        new MysticOSArchitectMemoryConsolidationEngine();

    const boundary =
        new MysticOSArchitectMemoryBoundary();

    const registry =
        new MysticOSArchitectPairMemoryRegistry();

    const importance =
        engine.classifyImportance(
            95,
            4
        );

    if (
        importance !==
        "CRITICAL"
    ){

        throw new Error(
            "Repeated high-confidence knowledge must become critical memory."
        );

    }

    const candidate = {

        candidateId:
            "memory-candidate-001",

        pairId:
            "pair-001",

        capabilityId:
            "reasoning",

        pattern:
            "REGRESSION",

        lesson:
            "This architectural strategy produced a verified regression.",

        evidenceIds:
            [
                "verification-001",
                "execution-001"
            ],

        confidence:
            95,

        recurrence:
            4,

        importance,

        createdAt:
            Date.now(),

        sealed:true

    };

    const memory =
        engine.consolidate(
            candidate
        );

    registry.register(
        memory
    );

    if (
        memory.importance !==
        "CRITICAL"
    ){

        throw new Error(
            "Consolidated memory must preserve importance."
        );

    }

    if (
        memory.evidenceIds.length !==
        2
    ){

        throw new Error(
            "Long-term memory must preserve evidence references."
        );

    }

    const influence =
        boundary.canInfluenceArchitecture(
            memory
        );

    if (
        !influence.allowed
    ){

        throw new Error(
            "Evidence-backed memory must influence future reasoning."
        );

    }

    if (
        !boundary.isCritical(
            memory
        )
    ){

        throw new Error(
            "Critical memory classification failed."
        );

    }

    const pairMemory =
        registry.getForPair(
            "pair-001"
        );

    if (
        pairMemory.length !==
        1
    ){

        throw new Error(
            "Pair memory registry must isolate pair memories."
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
            "Critical memory query failed."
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
            "Architect pair memories must remain isolated."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-042 PASS";

}
