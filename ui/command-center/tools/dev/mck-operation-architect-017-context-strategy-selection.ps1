# tools/dev/mck-operation-architect-017-context-strategy-selection.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-017 ==="
Write-Host "Architect Context-Aware Strategy Selection Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/context-selection"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/5] Create Context Contract"

@"
export interface MysticOSArchitectPlanningContext {

    contextId:string;

    objective:string;

    operationalState:string;

    environmentSignals:string[];

    constraints:string[];

    requiredCapabilities:string[];

    riskTolerance:
        "LOW"
        | "MEDIUM"
        | "HIGH";

    createdAt:number;

}

export interface MysticOSArchitectStrategyContextMatch {

    strategyId:string;

    compatible:boolean;

    compatibilityScore:number;

    matchedCapabilities:string[];

    missingCapabilities:string[];

    reason:string;

}
"@ | Out-File `
    "$root/MysticOSArchitectPlanningContext.ts" `
    -Encoding utf8

Write-Host "[2/5] Create Context Matcher"

@"
import type {
    MysticOSArchitectStrategy
} from "../strategy/MysticOSArchitectStrategy";

import type {
    MysticOSArchitectPlanningContext,
    MysticOSArchitectStrategyContextMatch
} from "./MysticOSArchitectPlanningContext";

export class MysticOSArchitectContextStrategyMatcher {

    match(
        strategy:
            MysticOSArchitectStrategy,

        context:
            MysticOSArchitectPlanningContext
    ):MysticOSArchitectStrategyContextMatch {

        const required =
            new Set(
                context.requiredCapabilities
            );

        const provided =
            new Set(
                strategy.capabilities
            );

        const matchedCapabilities =
            [
                ...required
            ].filter(
                capability =>
                    provided.has(
                        capability
                    )
            );

        const missingCapabilities =
            [
                ...required
            ].filter(
                capability =>
                    !provided.has(
                        capability
                    )
            );

        const capabilityScore =
            required.size === 0
                ? 100
                : Math.round(
                    matchedCapabilities.length /
                    required.size *
                    100
                );

        const alignmentScore =
            Math.round(
                strategy.averageAlignment
            );

        const compatibilityScore =
            Math.round(
                capabilityScore *
                0.6 +
                alignmentScore *
                0.4
            );

        const compatible =
            strategy.confidence ===
                "ESTABLISHED" &&
            strategy.reusable &&
            missingCapabilities.length === 0 &&
            compatibilityScore >= 70;

        return {

            strategyId:
                strategy.strategyId,

            compatible,

            compatibilityScore,

            matchedCapabilities,

            missingCapabilities,

            reason:
                compatible
                    ? "Strategy is compatible with current planning context."
                    : "Strategy does not sufficiently match the current context."

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectContextStrategyMatcher.ts" `
    -Encoding utf8

Write-Host "[3/5] Create Context-Aware Selector"

@"
import type {
    MysticOSArchitectStrategy
} from "../strategy/MysticOSArchitectStrategy";

import {
    MysticOSArchitectContextStrategyMatcher
} from "./MysticOSArchitectContextStrategyMatcher";

import type {
    MysticOSArchitectPlanningContext,
    MysticOSArchitectStrategyContextMatch
} from "./MysticOSArchitectPlanningContext";

export interface MysticOSArchitectContextSelectionResult {

    contextId:string;

    selectedStrategyId?:string;

    matches:
        MysticOSArchitectStrategyContextMatch[];

    strategyInfluenceApplied:boolean;

    reason:string;

}

export class MysticOSArchitectContextAwareStrategySelector {

    private readonly matcher:
        MysticOSArchitectContextStrategyMatcher;

    constructor(){

        this.matcher =
            new MysticOSArchitectContextStrategyMatcher();

    }

    select(
        strategies:
            MysticOSArchitectStrategy[],

        context:
            MysticOSArchitectPlanningContext
    ):MysticOSArchitectContextSelectionResult {

        const matches =
            strategies
                .map(
                    strategy =>
                        this.matcher.match(
                            strategy,
                            context
                        )
                )
                .sort(
                    (
                        left,
                        right
                    ) =>
                        right.compatibilityScore -
                        left.compatibilityScore
                );

        const selected =
            matches.find(
                match =>
                    match.compatible
            );

        return {

            contextId:
                context.contextId,

            selectedStrategyId:
                selected?.strategyId,

            matches,

            strategyInfluenceApplied:
                Boolean(
                    selected
                ),

            reason:
                selected
                    ? "Highest compatible strategy selected for current context."
                    : "No established strategy is sufficiently compatible with current context."

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectContextAwareStrategySelector.ts" `
    -Encoding utf8

Write-Host "[4/5] Create Selection Adapter"

@"
import type {
    MysticOSArchitectStrategy
} from "../strategy/MysticOSArchitectStrategy";

import type {
    MysticOSArchitectPlanningContext
} from "./MysticOSArchitectPlanningContext";

import {
    MysticOSArchitectContextAwareStrategySelector
} from "./MysticOSArchitectContextAwareStrategySelector";

export class MysticOSArchitectContextSelectionAdapter {

    private readonly selector:
        MysticOSArchitectContextAwareStrategySelector;

    constructor(){

        this.selector =
            new MysticOSArchitectContextAwareStrategySelector();

    }

    select(
        strategies:
            MysticOSArchitectStrategy[],

        context:
            MysticOSArchitectPlanningContext
    ){

        return this.selector.select(
            strategies,
            context
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectContextSelectionAdapter.ts" `
    -Encoding utf8

Write-Host "[5/5] Create Selection Test"

@"
import {
    MysticOSArchitectContextAwareStrategySelector
} from "../MysticOSArchitectContextAwareStrategySelector";

export function MysticOSArchitectContextStrategySelectionTest(){

    const selector =
        new MysticOSArchitectContextAwareStrategySelector();

    const operationalStrategy = {

        strategyId:
            "strategy-operational",

        signature:
            "OPERATIONAL",

        capabilities:[
            "WORKSHEET_ANALYSIS",
            "CAPABILITY_GAP_DETECTION"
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

    const unrelatedStrategy = {

        ...operationalStrategy,

        strategyId:
            "strategy-unrelated",

        capabilities:[
            "CIVILIZATION_VISUALIZATION"
        ]

    };

    const context = {

        contextId:
            "context-operational-001",

        objective:
            "Analyze operational worksheet.",

        operationalState:
            "WORKSHEET_AVAILABLE",

        environmentSignals:[
            "NEW_WORKSHEET",
            "OPERATIONAL_DATA"
        ],

        constraints:[],

        requiredCapabilities:[
            "WORKSHEET_ANALYSIS",
            "CAPABILITY_GAP_DETECTION"
        ],

        riskTolerance:
            "MEDIUM" as const,

        createdAt:
            Date.now()

    };

    const result =
        selector.select(
            [
                unrelatedStrategy,
                operationalStrategy
            ],
            context
        );

    if (
        result.selectedStrategyId !==
        "strategy-operational"
    ){

        throw new Error(
            "Context-compatible strategy must be selected"
        );

    }

    if (
        !result.strategyInfluenceApplied
    ){

        throw new Error(
            "Compatible strategy must influence planning"
        );

    }

    const emptyContext = {

        ...context,

        contextId:
            "context-empty",

        requiredCapabilities:[
            "UNKNOWN_CAPABILITY"
        ]

    };

    const fallback =
        selector.select(
            [
                operationalStrategy
            ],
            emptyContext
        );

    if (
        fallback.strategyInfluenceApplied
    ){

        throw new Error(
            "Incompatible strategy must not influence planning"
        );

    }

    if (
        fallback.selectedStrategyId !==
        undefined
    ){

        throw new Error(
            "No compatible strategy should be selected"
        );

    }

    return
        "MysticOS Architect Context Strategy Selection PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectContextStrategySelection.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-017 TypeScript validation failed"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-017 Complete"
Write-Host ""