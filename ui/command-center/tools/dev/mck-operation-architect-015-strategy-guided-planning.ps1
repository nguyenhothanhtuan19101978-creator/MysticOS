# tools/dev/mck-operation-architect-015-strategy-guided-planning.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-015 ==="
Write-Host "Architect Strategy-Guided Planning Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/strategy-planning"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/5] Create Strategy Guidance Contract"

@"
import type {
    MysticOSArchitectStrategy
} from "../strategy/MysticOSArchitectStrategy";

export interface MysticOSArchitectStrategyGuidance {

    strategyId:string;

    applied:boolean;

    confidence:
        "CANDIDATE"
        | "EMERGING"
        | "ESTABLISHED";

    reason:string;

    recommendedCapabilities:string[];

    evidenceCycles:string[];

}
"@ | Out-File `
    "$root/MysticOSArchitectStrategyGuidance.ts" `
    -Encoding utf8

Write-Host "[2/5] Create Strategy Planner"

@"
import type {
    MysticOSArchitectStrategy
} from "../strategy/MysticOSArchitectStrategy";

import type {
    MysticOSArchitectStrategyGuidance
} from "./MysticOSArchitectStrategyGuidance";

export class MysticOSArchitectStrategyPlanner {

    guide(
        strategy:
            MysticOSArchitectStrategy
    ):MysticOSArchitectStrategyGuidance {

        if (
            strategy.confidence !==
            "ESTABLISHED"
        ){

            return {

                strategyId:
                    strategy.strategyId,

                applied:false,

                confidence:
                    strategy.confidence,

                reason:
                    "Strategy does not have sufficient repeated evidence.",

                recommendedCapabilities:[],

                evidenceCycles:
                    [...strategy.supportingCycles]

            };

        }

        if (
            !strategy.reusable
        ){

            return {

                strategyId:
                    strategy.strategyId,

                applied:false,

                confidence:
                    strategy.confidence,

                reason:
                    "Strategy contains failure evidence and is not reusable.",

                recommendedCapabilities:[],

                evidenceCycles:
                    [...strategy.supportingCycles]

            };

        }

        return {

            strategyId:
                strategy.strategyId,

            applied:true,

            confidence:
                strategy.confidence,

            reason:
                "Established strategy is eligible to guide planning.",

            recommendedCapabilities:
                [...strategy.capabilities],

            evidenceCycles:
                [...strategy.supportingCycles]

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectStrategyPlanner.ts" `
    -Encoding utf8

Write-Host "[3/5] Create Guided Plan Context"

@"
import type {
    MysticOSArchitectStrategyGuidance
} from "./MysticOSArchitectStrategyGuidance";

export interface MysticOSArchitectGuidedPlanningContext {

    planningContextId:string;

    objective:string;

    strategyGuidance:
        MysticOSArchitectStrategyGuidance[];

    selectedCapabilities:string[];

    strategyInfluenceApplied:boolean;

    createdAt:number;

}
"@ | Out-File `
    "$root/MysticOSArchitectGuidedPlanningContext.ts" `
    -Encoding utf8

Write-Host "[4/5] Create Planning Adapter"

@"
import type {
    MysticOSArchitectStrategy
} from "../strategy/MysticOSArchitectStrategy";

import {
    MysticOSArchitectStrategyPlanner
} from "./MysticOSArchitectStrategyPlanner";

import type {
    MysticOSArchitectGuidedPlanningContext
} from "./MysticOSArchitectGuidedPlanningContext";

export class MysticOSArchitectStrategyPlanningAdapter {

    private readonly planner:
        MysticOSArchitectStrategyPlanner;

    constructor(){

        this.planner =
            new MysticOSArchitectStrategyPlanner();

    }

    buildContext(
        objective:string,

        strategies:
            MysticOSArchitectStrategy[]
    ):MysticOSArchitectGuidedPlanningContext {

        const guidance =
            strategies.map(
                strategy =>
                    this.planner.guide(
                        strategy
                    )
            );

        const selectedCapabilities =
            [
                ...new Set(
                    guidance
                        .filter(
                            item =>
                                item.applied
                        )
                        .flatMap(
                            item =>
                                item.recommendedCapabilities
                        )
                )
            ];

        return {

            planningContextId:
                "guided-planning-" +
                Date.now(),

            objective,

            strategyGuidance:
                guidance,

            selectedCapabilities,

            strategyInfluenceApplied:
                selectedCapabilities.length >
                0,

            createdAt:
                Date.now()

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectStrategyPlanningAdapter.ts" `
    -Encoding utf8

Write-Host "[5/5] Create Strategy Planning Test"

@"
import {
    MysticOSArchitectStrategyPlanner
} from "../MysticOSArchitectStrategyPlanner";

export function MysticOSArchitectStrategyPlanningTest(){

    const planner =
        new MysticOSArchitectStrategyPlanner();

    const candidate = {

        strategyId:
            "strategy-candidate",

        signature:
            "CAPABILITY_A",

        capabilities:[
            "CAPABILITY_A"
        ],

        supportingCycles:[
            "cycle-001"
        ],

        successCount:1,

        partialCount:0,

        failedCount:0,

        averageAlignment:90,

        confidence:
            "CANDIDATE" as const,

        reusable:false,

        evidenceCount:1,

        createdAt:
            Date.now(),

        updatedAt:
            Date.now()

    };

    const candidateGuidance =
        planner.guide(
            candidate
        );

    if (
        candidateGuidance.applied
    ){

        throw new Error(
            "Candidate strategy must not guide planning"
        );

    }

    const established = {

        ...candidate,

        strategyId:
            "strategy-established",

        supportingCycles:[
            "cycle-001",
            "cycle-002",
            "cycle-003"
        ],

        successCount:3,

        evidenceCount:3,

        confidence:
            "ESTABLISHED" as const,

        reusable:true

    };

    const establishedGuidance =
        planner.guide(
            established
        );

    if (
        !establishedGuidance.applied
    ){

        throw new Error(
            "Established reusable strategy must guide planning"
        );

    }

    if (
        establishedGuidance
            .recommendedCapabilities
            .length === 0
    ){

        throw new Error(
            "Established strategy must provide capabilities"
        );

    }

    const contaminated = {

        ...established,

        strategyId:
            "strategy-contaminated",

        failedCount:1,

        reusable:false

    };

    const contaminatedGuidance =
        planner.guide(
            contaminated
        );

    if (
        contaminatedGuidance.applied
    ){

        throw new Error(
            "Non-reusable strategy must not guide planning"
        );

    }

    return
        "MysticOS Architect Strategy Planning PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectStrategyPlanning.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-015 TypeScript validation failed"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-015 Complete"
Write-Host ""