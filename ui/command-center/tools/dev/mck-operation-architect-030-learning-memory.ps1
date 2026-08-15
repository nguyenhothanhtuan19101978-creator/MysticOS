# tools/dev/mck-operation-architect-030-learning-memory.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-030 ==="
Write-Host "Architect Learning & Memory Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/memory"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/8] Create Experience Contract"

@"
export type MysticOSExperienceOutcome =
    | "SUCCESS"
    | "PARTIAL_SUCCESS"
    | "FAILURE"
    | "INCONCLUSIVE";

export interface MysticOSArchitectExperience {

    experienceId:string;

    architectId:string;

    pairId:string;

    decisionId:string;

    verificationId:string;

    outcome:MysticOSExperienceOutcome;

    learningSignal:number;

    context:string;

    observedReality:string;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectExperience.ts" `
    -Encoding utf8

Write-Host "[2/8] Create Lesson Contract"

@"
export type MysticOSLessonStrength =
    | "WEAK"
    | "MODERATE"
    | "STRONG"
    | "CRITICAL";

export interface MysticOSArchitectLesson {

    lessonId:string;

    architectId:string;

    pairId:string;

    experienceId:string;

    principle:string;

    supportingEvidenceIds:string[];

    strength:MysticOSLessonStrength;

    confidence:number;

    applicability:number;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectLesson.ts" `
    -Encoding utf8

Write-Host "[3/8] Create Memory Contract"

@"
export type MysticOSMemoryStatus =
    | "ACTIVE"
    | "DECAYING"
    | "ARCHIVED";

export interface MysticOSArchitectMemory {

    memoryId:string;

    architectId:string;

    pairId:string;

    lessonId:string;

    principle:string;

    confidence:number;

    relevance:number;

    reinforcementCount:number;

    contradictionCount:number;

    status:MysticOSMemoryStatus;

    lastReinforcedAt:number;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectMemory.ts" `
    -Encoding utf8

Write-Host "[4/8] Create Learning Engine"

@"
import type {
    MysticOSArchitectExperience
} from "./MysticOSArchitectExperience";

import type {
    MysticOSArchitectLesson,
    MysticOSLessonStrength
} from "./MysticOSArchitectLesson";

export class MysticOSArchitectLearningEngine {

    extractLesson(
        experience:MysticOSArchitectExperience,
        principle:string,
        evidenceIds:string[],
        applicability:number
    ):MysticOSArchitectLesson {

        if (
            !experience.sealed
        ){

            throw new Error(
                "Only sealed experiences can generate lessons."
            );

        }

        if (
            !principle.trim()
        ){

            throw new Error(
                "Learning principle cannot be empty."
            );

        }

        const signal =
            experience.learningSignal;

        let strength:
            MysticOSLessonStrength;

        if (
            signal >= 90
        ){

            strength =
                "CRITICAL";

        }
        else if (
            signal >= 75
        ){

            strength =
                "STRONG";

        }
        else if (
            signal >= 50
        ){

            strength =
                "MODERATE";

        }
        else {

            strength =
                "WEAK";

        }

        return {

            lessonId:
                experience.experienceId +
                "-lesson-" +
                Date.now(),

            architectId:
                experience.architectId,

            pairId:
                experience.pairId,

            experienceId:
                experience.experienceId,

            principle,

            supportingEvidenceIds:[
                ...evidenceIds
            ],

            strength,

            confidence:
                Math.max(
                    0,
                    Math.min(
                        100,
                        signal
                    )
                ),

            applicability:
                Math.max(
                    0,
                    Math.min(
                        100,
                        applicability
                    )
                ),

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectLearningEngine.ts" `
    -Encoding utf8

Write-Host "[5/8] Create Memory Consolidation Engine"

@"
import type {
    MysticOSArchitectLesson
} from "./MysticOSArchitectLesson";

import type {
    MysticOSArchitectMemory
} from "./MysticOSArchitectMemory";

export class MysticOSArchitectMemoryConsolidationEngine {

    consolidate(
        lesson:MysticOSArchitectLesson
    ):MysticOSArchitectMemory {

        if (
            !lesson.sealed
        ){

            throw new Error(
                "Only sealed lessons may become memory."
            );

        }

        const relevance =
            Math.round(
                (
                    lesson.confidence +
                    lesson.applicability
                ) / 2
            );

        return {

            memoryId:
                lesson.lessonId +
                "-memory",

            architectId:
                lesson.architectId,

            pairId:
                lesson.pairId,

            lessonId:
                lesson.lessonId,

            principle:
                lesson.principle,

            confidence:
                lesson.confidence,

            relevance,

            reinforcementCount:
                1,

            contradictionCount:
                0,

            status:
                "ACTIVE",

            lastReinforcedAt:
                Date.now(),

            createdAt:
                Date.now(),

            sealed:true

        };

    }

    reinforce(
        memory:MysticOSArchitectMemory,
        confidenceDelta:number
    ):MysticOSArchitectMemory {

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

            lastReinforcedAt:
                Date.now(),

            status:
                "ACTIVE"

        };

    }

    contradict(
        memory:MysticOSArchitectMemory
    ):MysticOSArchitectMemory {

        const confidence =
            Math.max(
                0,
                memory.confidence - 20
            );

        return {

            ...memory,

            confidence,

            contradictionCount:
                memory.contradictionCount +
                1,

            status:
                confidence < 30
                    ? "DECAYING"
                    : memory.status

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectMemoryConsolidationEngine.ts" `
    -Encoding utf8

Write-Host "[6/8] Create Memory Retrieval"

@"
import type {
    MysticOSArchitectMemory
} from "./MysticOSArchitectMemory";

export class MysticOSArchitectMemoryRetrieval {

    rank(
        memories:MysticOSArchitectMemory[],
        relevanceThreshold:number = 50
    ):MysticOSArchitectMemory[] {

        return [
            ...memories
        ]
        .filter(
            memory =>
                memory.sealed &&
                memory.status !==
                    "ARCHIVED" &&
                memory.relevance >=
                    relevanceThreshold
        )
        .sort(
            (
                a,
                b
            ) =>
                (
                    b.confidence +
                    b.relevance +
                    b.reinforcementCount
                ) -
                (
                    a.confidence +
                    a.relevance +
                    a.reinforcementCount
                )
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectMemoryRetrieval.ts" `
    -Encoding utf8

Write-Host "[7/8] Create Memory Registry"

@"
import type {
    MysticOSArchitectExperience
} from "./MysticOSArchitectExperience";

import type {
    MysticOSArchitectLesson
} from "./MysticOSArchitectLesson";

import type {
    MysticOSArchitectMemory
} from "./MysticOSArchitectMemory";

export class MysticOSArchitectMemoryRegistry {

    private readonly experiences =
        new Map<
            string,
            MysticOSArchitectExperience
        >();

    private readonly lessons =
        new Map<
            string,
            MysticOSArchitectLesson
        >();

    private readonly memories =
        new Map<
            string,
            MysticOSArchitectMemory
        >();

    registerExperience(
        experience:MysticOSArchitectExperience
    ){

        if (
            !experience.sealed
        ){

            throw new Error(
                "Only sealed experiences may be registered."
            );

        }

        this.experiences.set(
            experience.experienceId,
            experience
        );

        return experience;

    }

    registerLesson(
        lesson:MysticOSArchitectLesson
    ){

        if (
            !lesson.sealed
        ){

            throw new Error(
                "Only sealed lessons may be registered."
            );

        }

        this.lessons.set(
            lesson.lessonId,
            lesson
        );

        return lesson;

    }

    registerMemory(
        memory:MysticOSArchitectMemory
    ){

        if (
            !memory.sealed
        ){

            throw new Error(
                "Only sealed memory may be registered."
            );

        }

        this.memories.set(
            memory.memoryId,
            memory
        );

        return memory;

    }

    getArchitectMemory(
        architectId:string
    ){

        return [
            ...this.memories.values()
        ].filter(
            memory =>
                memory.architectId ===
                architectId
        );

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

}
"@ | Out-File `
    "$root/MysticOSArchitectMemoryRegistry.ts" `
    -Encoding utf8

Write-Host "[8/8] Create Tests"

@"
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
"@ | Out-File `
    "$root/tests/MysticOSArchitectLearningMemory.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-030 TypeScript validation failed."
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-030 Complete."
Write-Host ""