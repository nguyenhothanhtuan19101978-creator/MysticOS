# tools/dev/mck-operation-architect-042-memory-consolidation.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-042 ==="
Write-Host "Architect Pair Memory Consolidation"
Write-Host ""

$root = "src/core/agents/operations/architect/memory"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/7] Create Memory Candidate Contract"

@"
export type MysticOSArchitectMemoryImportance =
    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "CRITICAL";

export interface MysticOSArchitectMemoryCandidate {

    candidateId:string;

    pairId:string;

    capabilityId:string;

    pattern:string;

    lesson:string;

    evidenceIds:string[];

    confidence:number;

    recurrence:number;

    importance:MysticOSArchitectMemoryImportance;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectMemoryCandidate.ts" `
    -Encoding utf8

Write-Host "[2/7] Create Long-Term Memory Contract"

@"
export interface MysticOSArchitectLongTermMemory {

    memoryId:string;

    pairId:string;

    capabilityId:string;

    pattern:string;

    lesson:string;

    evidenceIds:string[];

    confidence:number;

    recurrence:number;

    importance:
        "LOW"
        | "MEDIUM"
        | "HIGH"
        | "CRITICAL";

    firstObservedAt:number;

    lastObservedAt:number;

    accessCount:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectLongTermMemory.ts" `
    -Encoding utf8

Write-Host "[3/7] Create Consolidation Engine"

@"
import type {
    MysticOSArchitectMemoryCandidate
} from "./MysticOSArchitectMemoryCandidate";

import type {
    MysticOSArchitectLongTermMemory
} from "./MysticOSArchitectLongTermMemory";

export class MysticOSArchitectMemoryConsolidationEngine {

    classifyImportance(
        confidence:number,
        recurrence:number
    ):MysticOSArchitectMemoryCandidate["importance"] {

        const score =
            confidence +
            recurrence * 10;

        if (
            score >= 130
        ){

            return "CRITICAL";

        }

        if (
            score >= 100
        ){

            return "HIGH";

        }

        if (
            score >= 70
        ){

            return "MEDIUM";

        }

        return "LOW";

    }

    consolidate(
        candidate:MysticOSArchitectMemoryCandidate
    ):MysticOSArchitectLongTermMemory {

        if (
            !candidate.sealed
        ){

            throw new Error(
                "Unsealed memory candidate cannot be consolidated."
            );

        }

        return {

            memoryId:
                candidate.candidateId,

            pairId:
                candidate.pairId,

            capabilityId:
                candidate.capabilityId,

            pattern:
                candidate.pattern,

            lesson:
                candidate.lesson,

            evidenceIds:
                [
                    ...candidate.evidenceIds
                ],

            confidence:
                candidate.confidence,

            recurrence:
                candidate.recurrence,

            importance:
                candidate.importance,

            firstObservedAt:
                candidate.createdAt,

            lastObservedAt:
                candidate.createdAt,

            accessCount:
                0,

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectMemoryConsolidationEngine.ts" `
    -Encoding utf8

Write-Host "[4/7] Create Memory Boundary"

@"
import type {
    MysticOSArchitectLongTermMemory
} from "./MysticOSArchitectLongTermMemory";

export class MysticOSArchitectMemoryBoundary {

    canInfluenceArchitecture(
        memory:MysticOSArchitectLongTermMemory
    ){

        if (
            !memory.sealed
        ){

            throw new Error(
                "Unsealed memory cannot influence architecture."
            );

        }

        return {

            allowed:
                memory.confidence >= 60 &&
                memory.evidenceIds.length > 0,

            reason:
                memory.confidence >= 60 &&
                memory.evidenceIds.length > 0
                    ? "Evidence-backed long-term memory may inform future reasoning."
                    : "Insufficient evidence for architectural influence."

        };

    }

    isCritical(
        memory:MysticOSArchitectLongTermMemory
    ){

        return (
            memory.importance ===
            "CRITICAL"
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectMemoryBoundary.ts" `
    -Encoding utf8

Write-Host "[5/7] Create Memory Registry"

@"
import type {
    MysticOSArchitectLongTermMemory
} from "./MysticOSArchitectLongTermMemory";

export class MysticOSArchitectPairMemoryRegistry {

    private readonly memories =
        new Map<
            string,
            MysticOSArchitectLongTermMemory
        >();

    register(
        memory:MysticOSArchitectLongTermMemory
    ){

        if (
            !memory.sealed
        ){

            throw new Error(
                "Only sealed memories may be registered."
            );

        }

        this.memories.set(
            memory.memoryId,
            memory
        );

        return memory;

    }

    getForPair(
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

    getCritical(
        pairId:string
    ){

        return [
            ...this.memories.values()
        ].filter(
            memory =>
                memory.pairId === pairId &&
                memory.importance ===
                "CRITICAL"
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectPairMemoryRegistry.ts" `
    -Encoding utf8

Write-Host "[6/7] Create Memory Tests"

@"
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
"@ | Out-File `
    "$root/tests/MysticOSArchitectMemoryConsolidation.test.ts" `
    -Encoding utf8

Write-Host "[7/7] Build Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-042 TypeScript validation failed."
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-042 Complete."
Write-Host ""