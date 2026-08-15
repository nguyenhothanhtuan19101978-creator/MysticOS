# tools/dev/mck-operation-architect-043-cross-cycle-recall.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-043 ==="
Write-Host "Cross-Cycle Architectural Recall Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/recall"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/7] Create Recall Query Contract"

@"
export interface MysticOSArchitectRecallQuery {

    queryId:string;

    pairId:string;

    capabilityId:string;

    topic:string;

    requiredConfidence:number;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectRecallQuery.ts" `
    -Encoding utf8

Write-Host "[2/7] Create Recall Result Contract"

@"
export interface MysticOSArchitectRecallResult {

    memoryId:string;

    pairId:string;

    capabilityId:string;

    pattern:string;

    lesson:string;

    evidenceIds:string[];

    confidence:number;

    importance:
        "LOW"
        | "MEDIUM"
        | "HIGH"
        | "CRITICAL";

    relevance:number;

    recallReason:string;

}
"@ | Out-File `
    "$root/MysticOSArchitectRecallResult.ts" `
    -Encoding utf8

Write-Host "[3/7] Create Recall Engine"

@"
import type {
    MysticOSArchitectRecallQuery
} from "./MysticOSArchitectRecallQuery";

import type {
    MysticOSArchitectRecallResult
} from "./MysticOSArchitectRecallResult";

import type {
    MysticOSArchitectLongTermMemory
} from "../memory/MysticOSArchitectLongTermMemory";

export class MysticOSArchitectCrossCycleRecallEngine {

    recall(
        query:MysticOSArchitectRecallQuery,
        memories:MysticOSArchitectLongTermMemory[]
    ):MysticOSArchitectRecallResult[] {

        if (
            !query.sealed
        ){

            throw new Error(
                "Unsealed recall query cannot retrieve architectural memory."
            );

        }

        return memories

            .filter(
                memory =>
                    memory.sealed &&
                    memory.pairId === query.pairId &&
                    memory.capabilityId === query.capabilityId &&
                    memory.confidence >=
                        query.requiredConfidence
            )

            .map(
                memory => {

                    const topic =
                        query.topic.toLowerCase();

                    const searchable =
                        (
                            memory.pattern +
                            " " +
                            memory.lesson
                        ).toLowerCase();

                    const relevance =
                        searchable.includes(
                            topic
                        )
                            ? 100
                            : memory.importance ===
                              "CRITICAL"
                                ? 80
                                : 50;

                    return {

                        memoryId:
                            memory.memoryId,

                        pairId:
                            memory.pairId,

                        capabilityId:
                            memory.capabilityId,

                        pattern:
                            memory.pattern,

                        lesson:
                            memory.lesson,

                        evidenceIds:
                            [
                                ...memory.evidenceIds
                            ],

                        confidence:
                            memory.confidence,

                        importance:
                            memory.importance,

                        relevance,

                        recallReason:
                            searchable.includes(
                                topic
                            )
                                ? "Topic match with prior architectural experience."
                                : "High-value pair memory retained for contextual awareness."

                    };

                }
            )

            .sort(
                (
                    a,
                    b
                ) =>
                    b.relevance -
                    a.relevance
            );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectCrossCycleRecallEngine.ts" `
    -Encoding utf8

Write-Host "[4/7] Create Recall Boundary"

@"
import type {
    MysticOSArchitectRecallResult
} from "./MysticOSArchitectRecallResult";

export class MysticOSArchitectRecallBoundary {

    selectForDeliberation(
        results:MysticOSArchitectRecallResult[]
    ){

        return results.filter(
            result =>
                result.confidence >= 60 &&
                result.evidenceIds.length > 0
        );

    }

    getCriticalWarnings(
        results:MysticOSArchitectRecallResult[]
    ){

        return results.filter(
            result =>
                result.importance ===
                "CRITICAL"
        );

    }

    mustAcknowledge(
        result:MysticOSArchitectRecallResult
    ){

        return (
            result.importance ===
            "CRITICAL"
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectRecallBoundary.ts" `
    -Encoding utf8

Write-Host "[5/7] Create Deliberation Context Adapter"

@"
import type {
    MysticOSArchitectRecallResult
} from "./MysticOSArchitectRecallResult";

export interface MysticOSArchitectDeliberationRecallContext {

    pairId:string;

    capabilityId:string;

    recalledMemoryIds:string[];

    criticalWarnings:string[];

    lessons:string[];

    generatedAt:number;

    sealed:boolean;

}

export class MysticOSArchitectRecallContextAdapter {

    create(
        pairId:string,
        capabilityId:string,
        results:MysticOSArchitectRecallResult[]
    ):MysticOSArchitectDeliberationRecallContext {

        const critical =
            results.filter(
                result =>
                    result.importance ===
                    "CRITICAL"
            );

        return {

            pairId,

            capabilityId,

            recalledMemoryIds:
                results.map(
                    result =>
                        result.memoryId
                ),

            criticalWarnings:
                critical.map(
                    result =>
                        result.lesson
                ),

            lessons:
                results.map(
                    result =>
                        result.lesson
                ),

            generatedAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectRecallContextAdapter.ts" `
    -Encoding utf8

Write-Host "[6/7] Create Tests"

@"
import {
    MysticOSArchitectCrossCycleRecallEngine
} from "../MysticOSArchitectCrossCycleRecallEngine";

import {
    MysticOSArchitectRecallBoundary
} from "../MysticOSArchitectRecallBoundary";

import {
    MysticOSArchitectRecallContextAdapter
} from "../MysticOSArchitectRecallContextAdapter";

export function MysticOSArchitectCrossCycleRecallTest(){

    const engine =
        new MysticOSArchitectCrossCycleRecallEngine();

    const boundary =
        new MysticOSArchitectRecallBoundary();

    const adapter =
        new MysticOSArchitectRecallContextAdapter();

    const memories = [

        {

            memoryId:
                "memory-critical",

            pairId:
                "pair-001",

            capabilityId:
                "reasoning",

            pattern:
                "REGRESSION",

            lesson:
                "Previous autonomous execution caused regression when evidence was incomplete.",

            evidenceIds:
                [
                    "verification-001"
                ],

            confidence:
                95,

            recurrence:
                4,

            importance:
                "CRITICAL" as const,

            firstObservedAt:
                1000,

            lastObservedAt:
                2000,

            accessCount:
                0,

            sealed:true

        },

        {

            memoryId:
                "memory-success",

            pairId:
                "pair-001",

            capabilityId:
                "reasoning",

            pattern:
                "SUCCESS",

            lesson:
                "Dual review with strong evidence improved decision quality.",

            evidenceIds:
                [
                    "verification-002"
                ],

            confidence:
                90,

            recurrence:
                3,

            importance:
                "HIGH" as const,

            firstObservedAt:
                1000,

            lastObservedAt:
                2000,

            accessCount:
                0,

            sealed:true

        },

        {

            memoryId:
                "memory-other-pair",

            pairId:
                "pair-002",

            capabilityId:
                "reasoning",

            pattern:
                "REGRESSION",

            lesson:
                "Other architect pair experience.",

            evidenceIds:
                [
                    "verification-other"
                ],

            confidence:
                95,

            recurrence:
                5,

            importance:
                "CRITICAL" as const,

            firstObservedAt:
                1000,

            lastObservedAt:
                2000,

            accessCount:
                0,

            sealed:true

        }

    ];

    const query = {

        queryId:
            "query-001",

        pairId:
            "pair-001",

        capabilityId:
            "reasoning",

        topic:
            "regression",

        requiredConfidence:
            60,

        createdAt:
            Date.now(),

        sealed:true

    };

    const results =
        engine.recall(
            query,
            memories
        );

    if (
        results.length !==
        2
    ){

        throw new Error(
            "Recall must remain isolated to the active architect pair."
        );

    }

    if (
        results[0].memoryId !==
        "memory-critical"
    ){

        throw new Error(
            "Relevant critical memory must rank first."
        );

    }

    const deliberation =
        boundary.selectForDeliberation(
            results
        );

    if (
        deliberation.length !==
        2
    ){

        throw new Error(
            "Evidence-backed memories must enter deliberation context."
        );

    }

    const warnings =
        boundary.getCriticalWarnings(
            results
        );

    if (
        warnings.length !==
        1
    ){

        throw new Error(
            "Critical architectural warnings must be surfaced."
        );

    }

    if (
        !boundary.mustAcknowledge(
            warnings[0]
        )
    ){

        throw new Error(
            "Critical memory must require acknowledgement."
        );

    }

    const context =
        adapter.create(
            "pair-001",
            "reasoning",
            deliberation
        );

    if (
        !context.sealed
    ){

        throw new Error(
            "Deliberation recall context must be sealed."
        );

    }

    if (
        context.recalledMemoryIds.length !==
        2
    ){

        throw new Error(
            "Deliberation context must retain recalled memories."
        );

    }

    if (
        context.criticalWarnings.length !==
        1
    ){

        throw new Error(
            "Critical warnings must enter deliberation context."
        );

    }

    const unsealedQuery = {

        ...query,

        sealed:false

    };

    let rejected = false;

    try {

        engine.recall(
            unsealedQuery,
            memories
        );

    } catch {

        rejected = true;

    }

    if (
        !rejected
    ){

        throw new Error(
            "Unsealed recall query must be rejected."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-043 PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectCrossCycleRecall.test.ts" `
    -Encoding utf8

Write-Host "[7/7] Build Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-043 TypeScript validation failed."
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-043 Complete."
Write-Host ""