import {
    MysticOSCollectiveMemoryAggregator
} from "../MysticOSCollectiveMemoryAggregator";

import {
    MysticOSCollectiveMemoryEngine
} from "../MysticOSCollectiveMemoryEngine";

import {
    MysticOSCollectiveMemoryRetrieval
} from "../MysticOSCollectiveMemoryRetrieval";

import {
    MysticOSCollectiveMemoryRegistry
} from "../MysticOSCollectiveMemoryRegistry";

import {
    MysticOSCollectiveMemoryContextAdapter
} from "../MysticOSCollectiveMemoryContextAdapter";

export function MysticOSCollectiveArchitectMemoryTest(){

    const aggregator =
        new MysticOSCollectiveMemoryAggregator();

    const engine =
        new MysticOSCollectiveMemoryEngine();

    const retrieval =
        new MysticOSCollectiveMemoryRetrieval();

    const registry =
        new MysticOSCollectiveMemoryRegistry();

    const adapter =
        new MysticOSCollectiveMemoryContextAdapter();

    const memories = [

        {

            memoryId:
                "memory-A",

            architectId:
                "architect-A",

            pairId:
                "pair-001",

            lessonId:
                "lesson-A",

            principle:
                "Persistent demand evidence should precede redistribution.",

            confidence:
                90,

            relevance:
                85,

            reinforcementCount:
                3,

            contradictionCount:
                0,

            status:
                "ACTIVE" as const,

            lastReinforcedAt:
                Date.now(),

            createdAt:
                Date.now(),

            sealed:true

        },

        {

            memoryId:
                "memory-B",

            architectId:
                "architect-B",

            pairId:
                "pair-001",

            lessonId:
                "lesson-B",

            principle:
                "Persistent demand evidence should precede redistribution.",

            confidence:
                80,

            relevance:
                75,

            reinforcementCount:
                2,

            contradictionCount:
                0,

            status:
                "ACTIVE" as const,

            lastReinforcedAt:
                Date.now(),

            createdAt:
                Date.now(),

            sealed:true

        }

    ];

    const collectiveLesson =
        aggregator.aggregate(

            "pair-001",

            memories,

            "Persistent demand evidence should precede redistribution.",

            [
                "route-capacity",
                "demand-planning"
            ]

        );

    registry.registerLesson(
        collectiveLesson
    );

    if (
        collectiveLesson.sourceArchitectIds.length !==
        2
    ){

        throw new Error(
            "Collective lesson must preserve both architect identities."
        );

    }

    const collectiveMemory =
        engine.consolidate(
            collectiveLesson
        );

    registry.registerMemory(
        collectiveMemory
    );

    if (
        collectiveMemory.status !==
        "ACTIVE"
    ){

        throw new Error(
            "Agreed collective lesson must become active memory."
        );

    }

    const context =
        adapter.build(

            "pair-001",

            [
                collectiveMemory
            ]

        );

    if (
        context.activePrinciples.length !==
        1
    ){

        throw new Error(
            "Active collective principles must be exposed."
        );

    }

    const retrieved =
        retrieval.retrieve(
            [
                collectiveMemory
            ]
        );

    if (
        retrieved.length !==
        1
    ){

        throw new Error(
            "Collective memory must be retrievable."
        );

    }

    const contradicted =
        engine.registerContradiction(
            collectiveMemory,
            90
        );

    if (
        contradicted.status !==
        "CONTESTED"
    ){

        throw new Error(
            "Strong contradiction must mark collective memory as contested."
        );

    }

    const contestedContext =
        adapter.build(

            "pair-001",

            [
                contradicted
            ]

        );

    if (
        contestedContext.contestedPrinciples.length !==
        1
    ){

        throw new Error(
            "Contested collective principles must remain visible."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-031 PASS";

}
