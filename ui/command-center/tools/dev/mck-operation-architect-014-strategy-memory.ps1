# tools/dev/mck-operation-architect-014-strategy-memory.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-014 ==="
Write-Host "Architect Multi-Cycle Strategy Memory Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/strategy"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/5] Create Strategy Contract"

@"
export type MysticOSArchitectStrategyConfidence =
    | "CANDIDATE"
    | "EMERGING"
    | "ESTABLISHED";

export interface MysticOSArchitectCycleEvidence {

    cycleId:string;

    planId:string;

    outcome:
        "SUCCESS"
        | "PARTIAL"
        | "FAILED";

    realityAlignment:number;

    capabilities:string[];

    lessons:string[];

    reusablePatterns:string[];

    createdAt:number;

}

export interface MysticOSArchitectStrategy {

    strategyId:string;

    signature:string;

    capabilities:string[];

    supportingCycles:string[];

    successCount:number;

    partialCount:number;

    failedCount:number;

    averageAlignment:number;

    confidence:
        MysticOSArchitectStrategyConfidence;

    reusable:boolean;

    evidenceCount:number;

    createdAt:number;

    updatedAt:number;

}
"@ | Out-File `
    "$root/MysticOSArchitectStrategy.ts" `
    -Encoding utf8

Write-Host "[2/5] Create Strategy Memory"

@"
import type {
    MysticOSArchitectCycleEvidence,
    MysticOSArchitectStrategy
} from "./MysticOSArchitectStrategy";

export class MysticOSArchitectStrategyMemory {

    private readonly strategies =
        new Map<
            string,
            MysticOSArchitectStrategy
        >();

    remember(
        evidence:
            MysticOSArchitectCycleEvidence
    ):MysticOSArchitectStrategy {

        const signature =
            [...evidence.capabilities]
                .sort()
                .join("|");

        const existing =
            this.strategies.get(
                signature
            );

        if (
            !existing
        ){

            const strategy:
                MysticOSArchitectStrategy = {

                strategyId:
                    "strategy-" +
                    Date.now(),

                signature,

                capabilities:
                    [...evidence.capabilities],

                supportingCycles:[
                    evidence.cycleId
                ],

                successCount:
                    evidence.outcome ===
                    "SUCCESS"
                        ? 1
                        : 0,

                partialCount:
                    evidence.outcome ===
                    "PARTIAL"
                        ? 1
                        : 0,

                failedCount:
                    evidence.outcome ===
                    "FAILED"
                        ? 1
                        : 0,

                averageAlignment:
                    evidence.realityAlignment,

                confidence:
                    "CANDIDATE",

                reusable:false,

                evidenceCount:1,

                createdAt:
                    Date.now(),

                updatedAt:
                    Date.now()

            };

            this.strategies.set(
                signature,
                strategy
            );

            return strategy;

        }

        const evidenceCount =
            existing.evidenceCount + 1;

        const successCount =
            existing.successCount +
            (
                evidence.outcome ===
                "SUCCESS"
                    ? 1
                    : 0
            );

        const partialCount =
            existing.partialCount +
            (
                evidence.outcome ===
                "PARTIAL"
                    ? 1
                    : 0
            );

        const failedCount =
            existing.failedCount +
            (
                evidence.outcome ===
                "FAILED"
                    ? 1
                    : 0
            );

        const averageAlignment =
            Math.round(
                (
                    existing.averageAlignment *
                    existing.evidenceCount +
                    evidence.realityAlignment
                ) /
                evidenceCount
            );

        /*
         * Strategy confidence intentionally requires
         * repeated evidence.
         *
         * One successful cycle is not enough.
         */

        let confidence:
            "CANDIDATE"
            | "EMERGING"
            | "ESTABLISHED" =
                "CANDIDATE";

        if (
            evidenceCount >= 3 &&
            successCount >= 2 &&
            averageAlignment >= 70
        ){

            confidence =
                "ESTABLISHED";

        } else if (
            evidenceCount >= 2 &&
            successCount >= 1 &&
            averageAlignment >= 60
        ){

            confidence =
                "EMERGING";

        }

        const reusable =
            confidence ===
            "ESTABLISHED" &&
            failedCount === 0;

        const updated:
            MysticOSArchitectStrategy = {

            ...existing,

            supportingCycles:[
                ...existing.supportingCycles,
                evidence.cycleId
            ],

            successCount,

            partialCount,

            failedCount,

            averageAlignment,

            confidence,

            reusable,

            evidenceCount,

            updatedAt:
                Date.now()

        };

        this.strategies.set(
            signature,
            updated
        );

        return updated;

    }

    get(
        signature:string
    ){

        return this.strategies.get(
            signature
        );

    }

    list(){

        return [
            ...this.strategies.values()
        ];

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectStrategyMemory.ts" `
    -Encoding utf8

Write-Host "[3/5] Create Strategy Discovery Engine"

@"
import type {
    MysticOSArchitectCycleEvidence,
    MysticOSArchitectStrategy
} from "./MysticOSArchitectStrategy";

import {
    MysticOSArchitectStrategyMemory
} from "./MysticOSArchitectStrategyMemory";

export class MysticOSArchitectStrategyDiscoveryEngine {

    private readonly memory:
        MysticOSArchitectStrategyMemory;

    constructor(
        memory:
            MysticOSArchitectStrategyMemory
    ){

        this.memory =
            memory;

    }

    discover(
        evidence:
            MysticOSArchitectCycleEvidence[]
    ):MysticOSArchitectStrategy[] {

        for (
            const item
            of evidence
        ){

            this.memory.remember(
                item
            );

        }

        return this.memory
            .list()
            .sort(
                (
                    left,
                    right
                ) =>
                    right.averageAlignment -
                    left.averageAlignment
            );

    }

    reusableStrategies(){

        return this.memory
            .list()
            .filter(
                strategy =>
                    strategy.reusable
            );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectStrategyDiscoveryEngine.ts" `
    -Encoding utf8

Write-Host "[4/5] Create Strategy Memory Adapter"

@"
import type {
    MysticOSArchitectCycleEvidence
} from "./MysticOSArchitectStrategy";

import {
    MysticOSArchitectStrategyMemory
} from "./MysticOSArchitectStrategyMemory";

import {
    MysticOSArchitectStrategyDiscoveryEngine
} from "./MysticOSArchitectStrategyDiscoveryEngine";

export class MysticOSArchitectStrategyMemoryAdapter {

    private readonly memory:
        MysticOSArchitectStrategyMemory;

    private readonly discovery:
        MysticOSArchitectStrategyDiscoveryEngine;

    constructor(){

        this.memory =
            new MysticOSArchitectStrategyMemory();

        this.discovery =
            new MysticOSArchitectStrategyDiscoveryEngine(
                this.memory
            );

    }

    learn(
        evidence:
            MysticOSArchitectCycleEvidence[]
    ){

        return this.discovery.discover(
            evidence
        );

    }

    reusable(){

        return this.discovery
            .reusableStrategies();

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectStrategyMemoryAdapter.ts" `
    -Encoding utf8

Write-Host "[5/5] Create Strategy Test"

@"
import {
    MysticOSArchitectStrategyMemory
} from "../MysticOSArchitectStrategyMemory";

export function MysticOSArchitectStrategyMemoryTest(){

    const memory =
        new MysticOSArchitectStrategyMemory();

    const base = {

        planId:
            "plan-strategy",

        capabilities:[
            "WORKSHEET_INGESTION",
            "CAPABILITY_GAP_DETECTION",
            "IMPROVEMENT_IMPACT_PREDICTION"
        ],

        lessons:[
            "Historical evidence available."
        ],

        reusablePatterns:[
            "Evidence-driven improvement."
        ]

    };

    const first =
        memory.remember({

            ...base,

            cycleId:
                "cycle-001",

            outcome:
                "SUCCESS",

            realityAlignment:
                90,

            createdAt:
                Date.now()

        });

    if (
        first.confidence !==
        "CANDIDATE"
    ){

        throw new Error(
            "Single cycle must remain CANDIDATE"
        );

    }

    if (
        first.reusable
    ){

        throw new Error(
            "Single cycle must not become reusable strategy"
        );

    }

    const second =
        memory.remember({

            ...base,

            cycleId:
                "cycle-002",

            outcome:
                "SUCCESS",

            realityAlignment:
                85,

            createdAt:
                Date.now()

        });

    if (
        second.confidence !==
        "EMERGING"
    ){

        throw new Error(
            "Two successful cycles should become EMERGING"
        );

    }

    const third =
        memory.remember({

            ...base,

            cycleId:
                "cycle-003",

            outcome:
                "SUCCESS",

            realityAlignment:
                95,

            createdAt:
                Date.now()

        });

    if (
        third.confidence !==
        "ESTABLISHED"
    ){

        throw new Error(
            "Repeated successful cycles should become ESTABLISHED"
        );

    }

    if (
        !third.reusable
    ){

        throw new Error(
            "Established successful strategy should be reusable"
        );

    }

    const failed =
        memory.remember({

            ...base,

            cycleId:
                "cycle-004",

            outcome:
                "FAILED",

            realityAlignment:
                20,

            createdAt:
                Date.now()

        });

    if (
        failed.reusable
    ){

        throw new Error(
            "Strategy with failure evidence must not remain reusable"
        );

    }

    return
        "MysticOS Architect Strategy Memory PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectStrategyMemory.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-014 TypeScript validation failed"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-014 Complete"
Write-Host ""