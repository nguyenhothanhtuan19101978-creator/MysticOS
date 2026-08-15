import {
    MysticOSArchitectLearningEngine
} from "../MysticOSArchitectLearningEngine";

import {
    MysticOSArchitectMemoryConsolidationEngine
} from "../MysticOSArchitectMemoryConsolidationEngine";

import {
    MysticOSArchitectMemoryRetrieval
} from "../MysticOSArchitectMemoryRetrieval";

import {
    MysticOSArchitectMemoryRegistry
} from "../MysticOSArchitectMemoryRegistry";

export function MysticOSArchitectLearningMemoryTest(){

    const learning =
        new MysticOSArchitectLearningEngine();

    const consolidation =
        new MysticOSArchitectMemoryConsolidationEngine();

    const retrieval =
        new MysticOSArchitectMemoryRetrieval();

    const registry =
        new MysticOSArchitectMemoryRegistry();

    const experience = {

        experienceId:
            "experience-001",

        architectId:
            "architect-A",

        pairId:
            "pair-001",

        decisionId:
            "decision-001",

        verificationId:
            "verification-001",

        outcome:
            "SUCCESS" as const,

        learningSignal:
            100,

        context:
            "Capacity redistribution decision.",

        observedReality:
            "Utilization increased as predicted.",

        createdAt:
            Date.now(),

        sealed:true

    };

    registry.registerExperience(
        experience
    );

    const lesson =
        learning.extractLesson(

            experience,

            "Capacity redistribution is effective when persistent demand evidence exceeds the operational threshold.",

            [
                "evidence-001",
                "verification-001"
            ],

            90

        );

    registry.registerLesson(
        lesson
    );

    if (
        lesson.strength !==
        "CRITICAL"
    ){

        throw new Error(
            "Strong successful experience must create a critical lesson."
        );

    }

    const memory =
        consolidation.consolidate(
            lesson
        );

    registry.registerMemory(
        memory
    );

    if (
        memory.status !==
        "ACTIVE"
    ){

        throw new Error(
            "Newly consolidated memory must be active."
        );

    }

    const reinforced =
        consolidation.reinforce(
            memory,
            5
        );

    if (
        reinforced.reinforcementCount !==
        2
    ){

        throw new Error(
            "Memory reinforcement count must increase."
        );

    }

    const contradicted =
        consolidation.contradict(
            reinforced
        );

    if (
        contradicted.contradictionCount !==
        1
    ){

        throw new Error(
            "Contradiction count must be preserved."
        );

    }

    const ranked =
        retrieval.rank(
            [
                contradicted
            ]
        );

    if (
        ranked.length !==
        1
    ){

        throw new Error(
            "Active relevant memory must be retrievable."
        );

    }

    if (
        registry.getArchitectMemory(
            "architect-A"
        ).length !==
        1
    ){

        throw new Error(
            "Architect memory must remain traceable to its owner."
        );

    }

    if (
        registry.getPairMemory(
            "pair-001"
        ).length !==
        1
    ){

        throw new Error(
            "Pair memory must remain traceable to the architect pair."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-030 PASS";

}
