# tools/dev/mck-operation-architect-039-collective-learning.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-039 ==="
Write-Host "Collective Architect Learning Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/learning"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/7] Create Learning Signal Contract"

@"
export type MysticOSArchitectLearningSignalType =
    | "SUCCESS"
    | "FAILURE"
    | "DISSENT"
    | "REGRESSION"
    | "INSUFFICIENT_EVIDENCE";

export interface MysticOSArchitectLearningSignal {

    signalId:string;

    pairId:string;

    capabilityId:string;

    type:MysticOSArchitectLearningSignalType;

    sourceExecutionId:string;

    sourceVerificationId:string | null;

    sourceDeliberationId:string | null;

    lesson:string;

    confidence:number;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectLearningSignal.ts" `
    -Encoding utf8

Write-Host "[2/7] Create Collective Knowledge Contract"

@"
export interface MysticOSArchitectCollectiveKnowledge {

    knowledgeId:string;

    pairId:string;

    capabilityId:string;

    pattern:string;

    lessons:string[];

    supportingSignals:string[];

    confidence:number;

    occurrences:number;

    lastObservedAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectCollectiveKnowledge.ts" `
    -Encoding utf8

Write-Host "[3/7] Create Learning Engine"

@"
import type {
    MysticOSArchitectLearningSignal
} from "./MysticOSArchitectLearningSignal";

import type {
    MysticOSArchitectCollectiveKnowledge
} from "./MysticOSArchitectCollectiveKnowledge";

export class MysticOSArchitectCollectiveLearningEngine {

    learn(
        pairId:string,
        capabilityId:string,
        signals:MysticOSArchitectLearningSignal[]
    ):MysticOSArchitectCollectiveKnowledge[] {

        const relevant =
            signals.filter(
                signal =>
                    signal.pairId === pairId &&
                    signal.capabilityId === capabilityId &&
                    signal.sealed
            );

        const groups =
            new Map<
                string,
                MysticOSArchitectLearningSignal[]
            >();

        for (
            const signal
            of relevant
        ){

            const existing =
                groups.get(
                    signal.type
                ) ?? [];

            groups.set(
                signal.type,
                [
                    ...existing,
                    signal
                ]
            );

        }

        const knowledge:
            MysticOSArchitectCollectiveKnowledge[] = [];

        for (
            const [
                pattern,
                group
            ]
            of groups.entries()
        ){

            const confidence =
                group.reduce(
                    (
                        total,
                        signal
                    ) =>
                        total +
                        signal.confidence,
                    0
                ) /
                group.length;

            knowledge.push({

                knowledgeId:
                    pairId +
                    "-" +
                    capabilityId +
                    "-" +
                    pattern,

                pairId,

                capabilityId,

                pattern,

                lessons:
                    group.map(
                        signal =>
                            signal.lesson
                    ),

                supportingSignals:
                    group.map(
                        signal =>
                            signal.signalId
                    ),

                confidence,

                occurrences:
                    group.length,

                lastObservedAt:
                    Math.max(
                        ...group.map(
                            signal =>
                                signal.createdAt
                        )
                    ),

                sealed:true

            });

        }

        return knowledge;

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectCollectiveLearningEngine.ts" `
    -Encoding utf8

Write-Host "[4/7] Create Knowledge Registry"

@"
import type {
    MysticOSArchitectCollectiveKnowledge
} from "./MysticOSArchitectCollectiveKnowledge";

export class MysticOSArchitectCollectiveKnowledgeRegistry {

    private readonly knowledge =
        new Map<
            string,
            MysticOSArchitectCollectiveKnowledge
        >();

    register(
        entry:MysticOSArchitectCollectiveKnowledge
    ){

        if (
            !entry.sealed
        ){

            throw new Error(
                "Only sealed collective knowledge may be registered."
            );

        }

        this.knowledge.set(
            entry.knowledgeId,
            entry
        );

        return entry;

    }

    getForPair(
        pairId:string
    ){

        return [
            ...this.knowledge.values()
        ].filter(
            entry =>
                entry.pairId === pairId
        );

    }

    getForCapability(
        pairId:string,
        capabilityId:string
    ){

        return [
            ...this.knowledge.values()
        ].filter(
            entry =>
                entry.pairId === pairId &&
                entry.capabilityId === capabilityId
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectCollectiveKnowledgeRegistry.ts" `
    -Encoding utf8

Write-Host "[5/7] Create Learning Boundary"

@"
import type {
    MysticOSArchitectCollectiveKnowledge
} from "./MysticOSArchitectCollectiveKnowledge";

export class MysticOSArchitectLearningBoundary {

    selectRelevantKnowledge(
        knowledge:MysticOSArchitectCollectiveKnowledge[],
        minimumConfidence:number = 60
    ){

        return knowledge
            .filter(
                entry =>
                    entry.sealed &&
                    entry.confidence >=
                    minimumConfidence
            )
            .sort(
                (
                    a,
                    b
                ) =>
                    b.confidence -
                    a.confidence
            );

    }

    canInfluenceDecision(
        entry:MysticOSArchitectCollectiveKnowledge
    ){

        if (
            !entry.sealed
        ){

            throw new Error(
                "Unsealed knowledge cannot influence architecture decisions."
            );

        }

        return {

            allowed:
                entry.confidence >= 60 &&
                entry.occurrences >= 1,

            confidence:
                entry.confidence,

            pattern:
                entry.pattern

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectLearningBoundary.ts" `
    -Encoding utf8

Write-Host "[6/7] Create Learning Tests"

@"
import {
    MysticOSArchitectCollectiveLearningEngine
} from "../MysticOSArchitectCollectiveLearningEngine";

import {
    MysticOSArchitectCollectiveKnowledgeRegistry
} from "../MysticOSArchitectCollectiveKnowledgeRegistry";

import {
    MysticOSArchitectLearningBoundary
} from "../MysticOSArchitectLearningBoundary";

export function MysticOSArchitectCollectiveLearningTest(){

    const engine =
        new MysticOSArchitectCollectiveLearningEngine();

    const registry =
        new MysticOSArchitectCollectiveKnowledgeRegistry();

    const boundary =
        new MysticOSArchitectLearningBoundary();

    const now =
        Date.now();

    const signals = [

        {

            signalId:
                "signal-success-001",

            pairId:
                "pair-001",

            capabilityId:
                "reasoning",

            type:
                "SUCCESS" as const,

            sourceExecutionId:
                "execution-001",

            sourceVerificationId:
                "verification-001",

            sourceDeliberationId:
                "deliberation-001",

            lesson:
                "Evidence-backed reasoning produced a verified improvement.",

            confidence:
                90,

            createdAt:
                now,

            sealed:true

        },

        {

            signalId:
                "signal-success-002",

            pairId:
                "pair-001",

            capabilityId:
                "reasoning",

            type:
                "SUCCESS" as const,

            sourceExecutionId:
                "execution-002",

            sourceVerificationId:
                "verification-002",

            sourceDeliberationId:
                "deliberation-002",

            lesson:
                "Dual review before execution reduced decision risk.",

            confidence:
                85,

            createdAt:
                now + 1,

            sealed:true

        },

        {

            signalId:
                "signal-dissent-001",

            pairId:
                "pair-001",

            capabilityId:
                "reasoning",

            type:
                "DISSENT" as const,

            sourceExecutionId:
                "execution-003",

            sourceVerificationId:
                null,

            sourceDeliberationId:
                "deliberation-003",

            lesson:
                "Unresolved evidence should block autonomous evolution.",

            confidence:
                95,

            createdAt:
                now + 2,

            sealed:true

        }

    ];

    const knowledge =
        engine.learn(
            "pair-001",
            "reasoning",
            signals
        );

    if (
        knowledge.length !==
        2
    ){

        throw new Error(
            "Learning engine must create one knowledge pattern per signal type."
        );

    }

    for (
        const entry
        of knowledge
    ){

        registry.register(
            entry
        );

    }

    const success =
        knowledge.find(
            entry =>
                entry.pattern ===
                "SUCCESS"
        );

    if (
        !success
    ){

        throw new Error(
            "SUCCESS collective knowledge was not created."
        );

    }

    if (
        success.occurrences !==
        2
    ){

        throw new Error(
            "Repeated success signals must be consolidated."
        );

    }

    if (
        success.confidence !==
        87.5
    ){

        throw new Error(
            "Collective confidence must be aggregated from evidence."
        );

    }

    const relevant =
        boundary.selectRelevantKnowledge(
            knowledge
        );

    if (
        relevant.length !==
        2
    ){

        throw new Error(
            "High-confidence knowledge must be available for future reasoning."
        );

    }

    const allowed =
        boundary.canInfluenceDecision(
            success
        );

    if (
        !allowed.allowed
    ){

        throw new Error(
            "Verified collective knowledge must be allowed to influence decisions."
        );

    }

    const pairKnowledge =
        registry.getForPair(
            "pair-001"
        );

    if (
        pairKnowledge.length !==
        2
    ){

        throw new Error(
            "Registry must expose collective pair knowledge."
        );

    }

    const otherPair =
        registry.getForPair(
            "pair-002"
        );

    if (
        otherPair.length !==
        0
    ){

        throw new Error(
            "Knowledge must remain isolated between architect pairs."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-039 PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectCollectiveLearning.test.ts" `
    -Encoding utf8

Write-Host "[7/7] Build Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-039 TypeScript validation failed."
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-039 Complete."
Write-Host ""