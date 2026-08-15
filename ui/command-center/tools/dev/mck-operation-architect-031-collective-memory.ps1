# tools/dev/mck-operation-architect-031-collective-memory.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-031 ==="
Write-Host "Collective Architect Memory Network"
Write-Host ""

$root = "src/core/agents/operations/architect/collective-memory"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/8] Create Collective Memory Contract"

@"
export type MysticOSCollectiveMemoryStatus =
    | "ACTIVE"
    | "CONTESTED"
    | "DECAYING"
    | "ARCHIVED";

export interface MysticOSCollectiveMemory {

    collectiveMemoryId:string;

    pairId:string;

    architectIds:string[];

    lessonIds:string[];

    principle:string;

    confidence:number;

    agreement:number;

    disagreement:number;

    reinforcementCount:number;

    contradictionCount:number;

    status:MysticOSCollectiveMemoryStatus;

    lastUpdatedAt:number;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSCollectiveMemory.ts" `
    -Encoding utf8

Write-Host "[2/8] Create Collective Lesson Contract"

@"
export interface MysticOSCollectiveLesson {

    collectiveLessonId:string;

    pairId:string;

    sourceArchitectIds:string[];

    sourceMemoryIds:string[];

    principle:string;

    confidence:number;

    agreement:number;

    disagreement:number;

    applicableContexts:string[];

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSCollectiveLesson.ts" `
    -Encoding utf8

Write-Host "[3/8] Create Collective Memory Engine"

@"
import type {
    MysticOSCollectiveLesson
} from "./MysticOSCollectiveLesson";

import type {
    MysticOSCollectiveMemory
} from "./MysticOSCollectiveMemory";

export class MysticOSCollectiveMemoryEngine {

    consolidate(
        lesson:MysticOSCollectiveLesson
    ):MysticOSCollectiveMemory {

        if (
            !lesson.sealed
        ){

            throw new Error(
                "Only sealed collective lessons may become memory."
            );

        }

        const status =
            lesson.disagreement >= 60
                ? "CONTESTED"
                : "ACTIVE";

        return {

            collectiveMemoryId:
                lesson.collectiveLessonId +
                "-memory",

            pairId:
                lesson.pairId,

            architectIds:[
                ...lesson.sourceArchitectIds
            ],

            lessonIds:[
                lesson.collectiveLessonId
            ],

            principle:
                lesson.principle,

            confidence:
                lesson.confidence,

            agreement:
                lesson.agreement,

            disagreement:
                lesson.disagreement,

            reinforcementCount:
                1,

            contradictionCount:
                0,

            status,

            lastUpdatedAt:
                Date.now(),

            createdAt:
                Date.now(),

            sealed:true

        };

    }

    reinforce(
        memory:MysticOSCollectiveMemory,
        confidenceDelta:number
    ):MysticOSCollectiveMemory {

        return {

            ...memory,

            confidence:
                Math.max(
                    0,
                    Math.min(
                        100,
                        memory.confidence +
                        confidenceDelta
                    )
                ),

            reinforcementCount:
                memory.reinforcementCount +
                1,

            lastUpdatedAt:
                Date.now(),

            status:
                "ACTIVE"

        };

    }

    registerContradiction(
        memory:MysticOSCollectiveMemory,
        severity:number
    ):MysticOSCollectiveMemory {

        const bounded =
            Math.max(
                0,
                Math.min(
                    100,
                    severity
                )
            );

        const confidence =
            Math.max(
                0,
                memory.confidence -
                Math.round(
                    bounded / 5
                )
            );

        return {

            ...memory,

            confidence,

            disagreement:
                Math.min(
                    100,
                    memory.disagreement +
                    Math.round(
                        bounded / 2
                    )
                ),

            contradictionCount:
                memory.contradictionCount +
                1,

            status:
                confidence < 30
                    ? "DECAYING"
                    : "CONTESTED",

            lastUpdatedAt:
                Date.now()

        };

    }

}
"@ | Out-File `
    "$root/MysticOSCollectiveMemoryEngine.ts" `
    -Encoding utf8

Write-Host "[4/8] Create Collective Memory Aggregator"

@"
import type {
    MysticOSArchitectMemory
} from "../memory/MysticOSArchitectMemory";

import type {
    MysticOSCollectiveLesson
} from "./MysticOSCollectiveLesson";

export class MysticOSCollectiveMemoryAggregator {

    aggregate(
        pairId:string,
        memories:MysticOSArchitectMemory[],
        principle:string,
        applicableContexts:string[]
    ):MysticOSCollectiveLesson {

        const pairMemories =
            memories.filter(
                memory =>
                    memory.pairId ===
                    pairId &&
                    memory.sealed
            );

        if (
            pairMemories.length === 0
        ){

            throw new Error(
                "Collective aggregation requires architect memories."
            );

        }

        const architectIds = [
            ...new Set(
                pairMemories.map(
                    memory =>
                        memory.architectId
                )
            )
        ];

        const confidence =
            Math.round(
                pairMemories.reduce(
                    (
                        total,
                        memory
                    ) =>
                        total +
                        memory.confidence,
                    0
                ) /
                pairMemories.length
            );

        const averageRelevance =
            pairMemories.reduce(
                (
                    total,
                    memory
                ) =>
                    total +
                    memory.relevance,
                0
            ) /
            pairMemories.length;

        const agreement =
            Math.min(
                100,
                Math.round(
                    averageRelevance
                )
            );

        const disagreement =
            Math.max(
                0,
                100 -
                agreement
            );

        return {

            collectiveLessonId:
                pairId +
                "-collective-lesson-" +
                Date.now(),

            pairId,

            sourceArchitectIds:
                architectIds,

            sourceMemoryIds:
                pairMemories.map(
                    memory =>
                        memory.memoryId
                ),

            principle,

            confidence,

            agreement,

            disagreement,

            applicableContexts:[
                ...applicableContexts
            ],

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSCollectiveMemoryAggregator.ts" `
    -Encoding utf8

Write-Host "[5/8] Create Retrieval Network"

@"
import type {
    MysticOSCollectiveMemory
} from "./MysticOSCollectiveMemory";

export class MysticOSCollectiveMemoryRetrieval {

    retrieve(
        memories:MysticOSCollectiveMemory[],
        minimumConfidence:number = 50
    ):MysticOSCollectiveMemory[] {

        return [
            ...memories
        ]
        .filter(
            memory =>
                memory.sealed &&
                memory.status !==
                    "ARCHIVED" &&
                memory.confidence >=
                    minimumConfidence
        )
        .sort(
            (
                a,
                b
            ) =>
                (
                    b.confidence +
                    b.agreement +
                    b.reinforcementCount
                ) -
                (
                    a.confidence +
                    a.agreement +
                    a.reinforcementCount
                )
        );

    }

}
"@ | Out-File `
    "$root/MysticOSCollectiveMemoryRetrieval.ts" `
    -Encoding utf8

Write-Host "[6/8] Create Collective Registry"

@"
import type {
    MysticOSCollectiveLesson
} from "./MysticOSCollectiveLesson";

import type {
    MysticOSCollectiveMemory
} from "./MysticOSCollectiveMemory";

export class MysticOSCollectiveMemoryRegistry {

    private readonly lessons =
        new Map<
            string,
            MysticOSCollectiveLesson
        >();

    private readonly memories =
        new Map<
            string,
            MysticOSCollectiveMemory
        >();

    registerLesson(
        lesson:MysticOSCollectiveLesson
    ){

        if (
            !lesson.sealed
        ){

            throw new Error(
                "Only sealed collective lessons may be registered."
            );

        }

        this.lessons.set(
            lesson.collectiveLessonId,
            lesson
        );

        return lesson;

    }

    registerMemory(
        memory:MysticOSCollectiveMemory
    ){

        if (
            !memory.sealed
        ){

            throw new Error(
                "Only sealed collective memories may be registered."
            );

        }

        this.memories.set(
            memory.collectiveMemoryId,
            memory
        );

        return memory;

    }

    getPairMemory(
        pairId:string
    ){

        return [
            ...this.memories.values()
        ].filter(
            memory =>
                memory.pairId ===
                pairId
        );

    }

    getLessons(
        pairId:string
    ){

        return [
            ...this.lessons.values()
        ].filter(
            lesson =>
                lesson.pairId ===
                pairId
        );

    }

}
"@ | Out-File `
    "$root/MysticOSCollectiveMemoryRegistry.ts" `
    -Encoding utf8

Write-Host "[7/8] Create Shared Context Adapter"

@"
import type {
    MysticOSCollectiveMemory
} from "./MysticOSCollectiveMemory";

export interface MysticOSCollectiveMemoryContext {

    pairId:string;

    memories:MysticOSCollectiveMemory[];

    activePrinciples:string[];

    contestedPrinciples:string[];

}

export class MysticOSCollectiveMemoryContextAdapter {

    build(
        pairId:string,
        memories:MysticOSCollectiveMemory[]
    ):MysticOSCollectiveMemoryContext {

        const pairMemories =
            memories.filter(
                memory =>
                    memory.pairId ===
                    pairId
            );

        return {

            pairId,

            memories:[
                ...pairMemories
            ],

            activePrinciples:
                pairMemories
                    .filter(
                        memory =>
                            memory.status ===
                            "ACTIVE"
                    )
                    .map(
                        memory =>
                            memory.principle
                    ),

            contestedPrinciples:
                pairMemories
                    .filter(
                        memory =>
                            memory.status ===
                            "CONTESTED"
                    )
                    .map(
                        memory =>
                            memory.principle
                    )

        };

    }

}
"@ | Out-File `
    "$root/MysticOSCollectiveMemoryContextAdapter.ts" `
    -Encoding utf8

Write-Host "[8/8] Create Tests"

@"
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
"@ | Out-File `
    "$root/tests/MysticOSCollectiveArchitectMemory.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-031 TypeScript validation failed."
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-031 Complete."
Write-Host ""