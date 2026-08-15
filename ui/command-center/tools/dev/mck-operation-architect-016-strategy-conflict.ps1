# tools/dev/mck-operation-architect-016-strategy-conflict.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-016 ==="
Write-Host "Architect Strategy Risk & Conflict Resolution Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/strategy-resolution"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/5] Create Strategy Risk Contract"

@"
export type MysticOSArchitectStrategyRisk =
    | "LOW"
    | "MEDIUM"
    | "HIGH";

export type MysticOSArchitectConflictLevel =
    | "NONE"
    | "SOFT"
    | "HARD";

export interface MysticOSArchitectStrategyResolution {

    strategyId:string;

    selected:boolean;

    score:number;

    risk:
        MysticOSArchitectStrategyRisk;

    conflict:
        MysticOSArchitectConflictLevel;

    reason:string;

}
"@ | Out-File `
    "$root/MysticOSArchitectStrategyResolution.ts" `
    -Encoding utf8

Write-Host "[2/5] Create Conflict Detector"

@"
import type {
    MysticOSArchitectStrategy
} from "../strategy/MysticOSArchitectStrategy";

import type {
    MysticOSArchitectStrategyResolution
} from "./MysticOSArchitectStrategyResolution";

export class MysticOSArchitectStrategyConflictDetector {

    detect(
        strategies:
            MysticOSArchitectStrategy[]
    ):MysticOSArchitectStrategyResolution[] {

        const capabilityOwners =
            new Map<string,string>();

        return strategies.map(
            strategy => {

                let conflict:
                    "NONE"
                    | "SOFT"
                    | "HARD" =
                        "NONE";

                for (
                    const capability
                    of strategy.capabilities
                ){

                    const owner =
                        capabilityOwners.get(
                            capability
                        );

                    if (
                        owner &&
                        owner !==
                        strategy.strategyId
                    ){

                        conflict =
                            "SOFT";

                    }

                }

                for (
                    const capability
                    of strategy.capabilities
                ){

                    capabilityOwners.set(
                        capability,
                        strategy.strategyId
                    );

                }

                return {

                    strategyId:
                        strategy.strategyId,

                    selected:false,

                    score:0,

                    risk:
                        strategy.failedCount > 0
                            ? "HIGH"
                            : strategy.averageAlignment < 75
                                ? "MEDIUM"
                                : "LOW",

                    conflict,

                    reason:
                        conflict === "SOFT"
                            ? "Strategy overlaps another strategy."
                            : "No direct strategy conflict detected."

                };

            }
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectStrategyConflictDetector.ts" `
    -Encoding utf8

Write-Host "[3/5] Create Strategy Resolution Engine"

@"
import type {
    MysticOSArchitectStrategy
} from "../strategy/MysticOSArchitectStrategy";

import {
    MysticOSArchitectStrategyConflictDetector
} from "./MysticOSArchitectStrategyConflictDetector";

import type {
    MysticOSArchitectStrategyResolution
} from "./MysticOSArchitectStrategyResolution";

export class MysticOSArchitectStrategyResolutionEngine {

    private readonly detector:
        MysticOSArchitectStrategyConflictDetector;

    constructor(){

        this.detector =
            new MysticOSArchitectStrategyConflictDetector();

    }

    resolve(
        strategies:
            MysticOSArchitectStrategy[]
    ):MysticOSArchitectStrategyResolution[] {

        const eligible =
            strategies.filter(
                strategy =>
                    strategy.confidence ===
                    "ESTABLISHED" &&
                    strategy.reusable
            );

        const resolutions =
            this.detector.detect(
                eligible
            );

        const ranked =
            resolutions
                .map(
                    resolution => {

                        const strategy =
                            eligible.find(
                                item =>
                                    item.strategyId ===
                                    resolution.strategyId
                            );

                        if (
                            !strategy
                        ){

                            return resolution;

                        }

                        const evidenceScore =
                            Math.min(
                                strategy.evidenceCount *
                                10,
                                30
                            );

                        const alignmentScore =
                            Math.min(
                                strategy.averageAlignment *
                                0.5,
                                50
                            );

                        const reliabilityPenalty =
                            strategy.failedCount *
                            20;

                        const conflictPenalty =
                            resolution.conflict ===
                            "SOFT"
                                ? 10
                                : 0;

                        const score =
                            Math.max(
                                0,
                                Math.round(
                                    evidenceScore +
                                    alignmentScore -
                                    reliabilityPenalty -
                                    conflictPenalty
                                )
                            );

                        return {

                            ...resolution,

                            score,

                            reason:
                                "Strategy ranked using evidence, alignment, reliability and conflict."

                        };

                    }
                )
                .sort(
                    (
                        left,
                        right
                    ) =>
                        right.score -
                        left.score
                );

        let selectedOne = false;

        return ranked.map(
            resolution => {

                /*
                 * Only the highest-ranked
                 * eligible strategy is selected.
                 *
                 * This prevents conflicting
                 * strategies from simultaneously
                 * controlling planning.
                 */

                if (
                    !selectedOne &&
                    resolution.score > 0
                ){

                    selectedOne = true;

                    return {

                        ...resolution,

                        selected:true

                    };

                }

                return resolution;

            }
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectStrategyResolutionEngine.ts" `
    -Encoding utf8

Write-Host "[4/5] Create Resolution Adapter"

@"
import type {
    MysticOSArchitectStrategy
} from "../strategy/MysticOSArchitectStrategy";

import {
    MysticOSArchitectStrategyResolutionEngine
} from "./MysticOSArchitectStrategyResolutionEngine";

export class MysticOSArchitectStrategyResolutionAdapter {

    private readonly engine:
        MysticOSArchitectStrategyResolutionEngine;

    constructor(){

        this.engine =
            new MysticOSArchitectStrategyResolutionEngine();

    }

    resolve(
        strategies:
            MysticOSArchitectStrategy[]
    ){

        return this.engine.resolve(
            strategies
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectStrategyResolutionAdapter.ts" `
    -Encoding utf8

Write-Host "[5/5] Create Resolution Test"

@"
import {
    MysticOSArchitectStrategyResolutionEngine
} from "../MysticOSArchitectStrategyResolutionEngine";

export function MysticOSArchitectStrategyResolutionTest(){

    const engine =
        new MysticOSArchitectStrategyResolutionEngine();

    const strategyA = {

        strategyId:
            "strategy-a",

        signature:
            "A",

        capabilities:[
            "WORKSHEET_ANALYSIS"
        ],

        supportingCycles:[
            "001",
            "002",
            "003"
        ],

        successCount:3,

        partialCount:0,

        failedCount:0,

        averageAlignment:95,

        confidence:
            "ESTABLISHED" as const,

        reusable:true,

        evidenceCount:3,

        createdAt:
            Date.now(),

        updatedAt:
            Date.now()

    };

    const strategyB = {

        strategyId:
            "strategy-b",

        signature:
            "B",

        capabilities:[
            "WORKSHEET_ANALYSIS"
        ],

        supportingCycles:[
            "004",
            "005",
            "006"
        ],

        successCount:3,

        partialCount:0,

        failedCount:0,

        averageAlignment:75,

        confidence:
            "ESTABLISHED" as const,

        reusable:true,

        evidenceCount:3,

        createdAt:
            Date.now(),

        updatedAt:
            Date.now()

    };

    const result =
        engine.resolve([
            strategyA,
            strategyB
        ]);

    if (
        result.length !== 2
    ){

        throw new Error(
            "Both established strategies must be evaluated"
        );

    }

    const selected =
        result.filter(
            item =>
                item.selected
        );

    if (
        selected.length !== 1
    ){

        throw new Error(
            "Exactly one strategy must control planning"
        );

    }

    if (
        selected[0].strategyId !==
        "strategy-a"
    ){

        throw new Error(
            "Higher quality strategy must win conflict"
        );

    }

    const failedStrategy = {

        ...strategyB,

        strategyId:
            "strategy-failed",

        failedCount:1,

        reusable:false

    };

    const safeResult =
        engine.resolve([
            strategyA,
            failedStrategy
        ]);

    if (
        safeResult.some(
            item =>
                item.strategyId ===
                "strategy-failed" &&
                item.selected
        )
    ){

        throw new Error(
            "Non-reusable strategy must never be selected"
        );

    }

    return
        "MysticOS Architect Strategy Resolution PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectStrategyResolution.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-016 TypeScript validation failed"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-016 Complete"
Write-Host ""