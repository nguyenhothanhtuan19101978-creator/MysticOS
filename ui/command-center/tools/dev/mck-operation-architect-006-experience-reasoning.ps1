Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-006 ==="
Write-Host "Experience-Informed Reasoning Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/reasoning"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/5] Create Experience Reasoning Context"

@"
import type {
    MysticOSArchitectExperience
} from "../memory/MysticOSArchitectExperience";

export interface MysticOSArchitectExperienceReasoningContext {

    currentCycleId:string;

    relevantExperiences:
        MysticOSArchitectExperience[];

    historicalSuccessCount:number;

    historicalHaltCount:number;

    experienceInfluence:number;

}
"@ | Out-File `
    "$root/MysticOSArchitectExperienceReasoningContext.ts" `
    -Encoding utf8

Write-Host "[2/5] Create Reasoning Insight Contract"

@"
export interface MysticOSArchitectReasoningInsight {

    insightId:string;

    cycleId:string;

    sourceExperienceIds:string[];

    patterns:string[];

    recommendations:string[];

    confidence:number;

    timestamp:number;

}
"@ | Out-File `
    "$root/MysticOSArchitectReasoningInsight.ts" `
    -Encoding utf8

Write-Host "[3/5] Create Experience-Informed Reasoning Engine"

@"
import type {
    MysticOSArchitectExperience
} from "../memory/MysticOSArchitectExperience";

import {
    MysticOSArchitectMemoryEngine
} from "../memory/MysticOSArchitectMemoryEngine";

import type {
    MysticOSArchitectExperienceReasoningContext
} from "./MysticOSArchitectExperienceReasoningContext";

import type {
    MysticOSArchitectReasoningInsight
} from "./MysticOSArchitectReasoningInsight";

export class MysticOSArchitectExperienceReasoningEngine {

    private readonly memory:
        MysticOSArchitectMemoryEngine;

    constructor(
        memory:
            MysticOSArchitectMemoryEngine
    ){

        this.memory =
            memory;

    }

    buildContext(
        cycleId:string,
        limit:number = 10
    ):MysticOSArchitectExperienceReasoningContext {

        const experiences =
            this.memory.recent(
                limit
            );

        const historicalSuccessCount =
            experiences.filter(
                experience =>
                    experience.outcome ===
                    "SUCCESS"
            ).length;

        const historicalHaltCount =
            experiences.filter(
                experience =>
                    experience.outcome ===
                    "HALTED"
            ).length;

        const experienceInfluence =
            experiences.length === 0
                ? 0
                : Math.min(
                    100,
                    experiences.length * 10
                );

        return {

            currentCycleId:
                cycleId,

            relevantExperiences:
                experiences,

            historicalSuccessCount,

            historicalHaltCount,

            experienceInfluence

        };

    }

    reason(
        context:
            MysticOSArchitectExperienceReasoningContext
    ):MysticOSArchitectReasoningInsight {

        const patterns:string[] = [];

        const recommendations:string[] = [];

        if (
            context.relevantExperiences.length ===
            0
        ){

            patterns.push(
                "No historical experience is available."
            );

            recommendations.push(
                "Use baseline reasoning and collect evidence."
            );

        } else {

            if (
                context.historicalSuccessCount >
                0
            ){

                patterns.push(
                    "Previous cycles contain verified successful outcomes."
                );

                recommendations.push(
                    "Reuse verified execution patterns as candidate evidence."
                );

            }

            if (
                context.historicalHaltCount >
                0
            ){

                patterns.push(
                    "Previous cycles contain governance or execution halts."
                );

                recommendations.push(
                    "Inspect historical halt causes before recommending execution."
                );

            }

        }

        const confidence =
            context.relevantExperiences.length ===
            0
                ? 30
                : Math.min(
                    95,
                    40 +
                    context.relevantExperiences.length * 5
                );

        return {

            insightId:
                "reasoning-insight-" +
                Date.now(),

            cycleId:
                context.currentCycleId,

            sourceExperienceIds:
                context.relevantExperiences.map(
                    experience =>
                        experience.experienceId
                ),

            patterns,

            recommendations,

            confidence,

            timestamp:
                Date.now()

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectExperienceReasoningEngine.ts" `
    -Encoding utf8

Write-Host "[4/5] Create Reasoning Adapter"

@"
import type {
    MysticOSArchitectExperience
} from "../memory/MysticOSArchitectExperience";

import {
    MysticOSArchitectMemoryEngine
} from "../memory/MysticOSArchitectMemoryEngine";

import {
    MysticOSArchitectExperienceReasoningEngine
} from "./MysticOSArchitectExperienceReasoningEngine";

export class MysticOSArchitectReasoningAdapter {

    private readonly engine:
        MysticOSArchitectExperienceReasoningEngine;

    constructor(
        memory:
            MysticOSArchitectMemoryEngine
    ){

        this.engine =
            new MysticOSArchitectExperienceReasoningEngine(
                memory
            );

    }

    reasonFromExperience(
        cycleId:string,
        limit:number = 10
    ){

        const context =
            this.engine.buildContext(
                cycleId,
                limit
            );

        return this.engine.reason(
            context
        );

    }

    inspectExperience(
        experience:
            MysticOSArchitectExperience
    ){

        return {

            experienceId:
                experience.experienceId,

            outcome:
                experience.outcome,

            governanceDecision:
                experience.governanceDecision,

            lesson:
                experience.lesson

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectReasoningAdapter.ts" `
    -Encoding utf8

Write-Host "[5/5] Create Experience Reasoning Test"

@"
import {
    MysticOSArchitectMemoryEngine
} from "../../memory/MysticOSArchitectMemoryEngine";

import type {
    MysticOSArchitectExperience
} from "../../memory/MysticOSArchitectExperience";

import {
    MysticOSArchitectExperienceReasoningEngine
} from "../MysticOSArchitectExperienceReasoningEngine";

export function MysticOSArchitectExperienceReasoningTest(){

    const memory =
        new MysticOSArchitectMemoryEngine();

    const engine =
        new MysticOSArchitectExperienceReasoningEngine(
            memory
        );

    const emptyContext =
        engine.buildContext(
            "cycle-reasoning-001"
        );

    if (
        emptyContext.experienceInfluence !==
        0
    ){

        throw new Error(
            "Empty memory must have zero experience influence"
        );

    }

    const emptyInsight =
        engine.reason(
            emptyContext
        );

    if (
        emptyInsight.confidence !==
        30
    ){

        throw new Error(
            "Baseline reasoning confidence is invalid"
        );

    }

    const success:
        MysticOSArchitectExperience = {

        experienceId:
            "experience-success-001",

        cycleId:
            "cycle-success-001",

        phasesCompleted:[
            "OBSERVE",
            "INTERPRET",
            "REASON",
            "RECOMMEND",
            "GOVERN",
            "EXECUTE",
            "VERIFY",
            "LEARN"
        ],

        capabilitiesInvoked:[],

        governanceDecision:
            "ALLOW",

        executionAuthorized:true,

        verificationCompleted:true,

        learningCompleted:true,

        outcome:
            "SUCCESS",

        lesson:
            "Verified successful operational execution.",

        timestamp:
            Date.now()

    };

    memory.remember(
        success
    );

    const halted:
        MysticOSArchitectExperience = {

        experienceId:
            "experience-halted-001",

        cycleId:
            "cycle-halted-001",

        phasesCompleted:[
            "OBSERVE",
            "INTERPRET",
            "REASON",
            "RECOMMEND",
            "GOVERN"
        ],

        capabilitiesInvoked:[],

        governanceDecision:
            "BLOCK",

        executionAuthorized:false,

        verificationCompleted:false,

        learningCompleted:false,

        outcome:
            "HALTED",

        lesson:
            "Governance blocked unsafe execution.",

        timestamp:
            Date.now()

    };

    memory.remember(
        halted
    );

    const context =
        engine.buildContext(
            "cycle-reasoning-002"
        );

    if (
        context.historicalSuccessCount !==
        1
    ){

        throw new Error(
            "Historical success was not detected"
        );

    }

    if (
        context.historicalHaltCount !==
        1
    ){

        throw new Error(
            "Historical halt was not detected"
        );

    }

    if (
        context.experienceInfluence <=
        0
    ){

        throw new Error(
            "Experience must influence reasoning context"
        );

    }

    const insight =
        engine.reason(
            context
        );

    if (
        insight.sourceExperienceIds.length !==
        2
    ){

        throw new Error(
            "Reasoning insight must reference historical experiences"
        );

    }

    if (
        insight.patterns.length <
        2
    ){

        throw new Error(
            "Historical patterns were not identified"
        );

    }

    if (
        insight.recommendations.length <
        2
    ){

        throw new Error(
            "Experience-informed recommendations were not generated"
        );

    }

    if (
        insight.confidence <=
        30
    ){

        throw new Error(
            "Historical experience must improve reasoning confidence"
        );

    }

    return
        "MysticOS Architect Experience-Informed Reasoning PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectExperienceReasoning.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-006 TypeScript validation failed"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-006 Complete"
Write-Host ""