Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-005 ==="
Write-Host "Architect Memory & Experience Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/memory"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/5] Create Experience Contract"

@"
export interface MysticOSArchitectExperience {

    experienceId:string;

    cycleId:string;

    phasesCompleted:string[];

    capabilitiesInvoked:string[];

    governanceDecision?:
        | "ALLOW"
        | "REVIEW"
        | "BLOCK";

    executionAuthorized:boolean;

    verificationCompleted:boolean;

    learningCompleted:boolean;

    outcome:
        | "SUCCESS"
        | "HALTED"
        | "FAILED";

    lesson:string;

    timestamp:number;

}
"@ | Out-File `
    "$root/MysticOSArchitectExperience.ts" `
    -Encoding utf8

Write-Host "[2/5] Create Memory Contract"

@"
import type {
    MysticOSArchitectExperience
} from "./MysticOSArchitectExperience";

export interface MysticOSArchitectMemory {

    experiences:
        MysticOSArchitectExperience[];

    totalCycles:number;

    successfulCycles:number;

    haltedCycles:number;

}
"@ | Out-File `
    "$root/MysticOSArchitectMemory.ts" `
    -Encoding utf8

Write-Host "[3/5] Create Memory Engine"

@"
import type {
    MysticOSArchitectExperience
} from "./MysticOSArchitectExperience";

import type {
    MysticOSArchitectMemory
} from "./MysticOSArchitectMemory";

export class MysticOSArchitectMemoryEngine {

    private readonly memory:
        MysticOSArchitectMemory = {

            experiences:[],

            totalCycles:0,

            successfulCycles:0,

            haltedCycles:0

        };

    remember(
        experience:
            MysticOSArchitectExperience
    ):void {

        this.memory.experiences.push(
            experience
        );

        this.memory.totalCycles += 1;

        if (
            experience.outcome ===
            "SUCCESS"
        ){

            this.memory.successfulCycles += 1;

        }

        if (
            experience.outcome ===
            "HALTED"
        ){

            this.memory.haltedCycles += 1;

        }

    }

    recall(
        cycleId:string
    ){

        return this.memory.experiences.find(
            experience =>
                experience.cycleId ===
                cycleId
        );

    }

    recent(
        limit:number = 10
    ){

        return this.memory.experiences
            .slice(-limit);

    }

    getSnapshot():
        MysticOSArchitectMemory {

        return {

            experiences:[
                ...this.memory.experiences
            ],

            totalCycles:
                this.memory.totalCycles,

            successfulCycles:
                this.memory.successfulCycles,

            haltedCycles:
                this.memory.haltedCycles

        };

    }

    deriveLesson(
        experience:
            MysticOSArchitectExperience
    ):string {

        if (
            experience.outcome ===
            "SUCCESS"
        ){

            return (
                "Verified successful cycle: " +
                experience.cycleId
            );

        }

        if (
            experience.governanceDecision ===
            "BLOCK"
        ){

            return (
                "Governance blocked unsafe execution: " +
                experience.cycleId
            );

        }

        if (
            experience.governanceDecision ===
            "REVIEW"
        ){

            return (
                "Governance requires human or higher-level review: " +
                experience.cycleId
            );

        }

        return (
            "Cycle halted before verified completion: " +
            experience.cycleId
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectMemoryEngine.ts" `
    -Encoding utf8

Write-Host "[4/5] Create Experience Adapter"

@"
import type {
    MysticOSArchitectOrchestrationResult
} from "../orchestration/MysticOSArchitectOrchestrationResult";

import type {
    MysticOSArchitectExperience
} from "./MysticOSArchitectExperience";

import {
    MysticOSArchitectMemoryEngine
} from "./MysticOSArchitectMemoryEngine";

export class MysticOSArchitectExperienceAdapter {

    private readonly memory:
        MysticOSArchitectMemoryEngine;

    constructor(
        memory?:
            MysticOSArchitectMemoryEngine
    ){

        this.memory =
            memory ??
            new MysticOSArchitectMemoryEngine();

    }

    record(
        result:
            MysticOSArchitectOrchestrationResult
    ):MysticOSArchitectExperience {

        const outcome =
            result.completed
                ? "SUCCESS"
                : result.halted
                    ? "HALTED"
                    : "FAILED";

        const experience:
            MysticOSArchitectExperience = {

            experienceId:
                "experience-" +
                Date.now(),

            cycleId:
                result.cycleId,

            phasesCompleted:
                [...result.phasesCompleted],

            capabilitiesInvoked:
                [...result.capabilitiesInvoked],

            governanceDecision:
                result.governanceDecision,

            executionAuthorized:
                result.executionAuthorized,

            verificationCompleted:
                result.verificationCompleted,

            learningCompleted:
                result.learningCompleted,

            outcome,

            lesson:"",

            timestamp:
                Date.now()

        };

        experience.lesson =
            this.memory.deriveLesson(
                experience
            );

        this.memory.remember(
            experience
        );

        return experience;

    }

    getMemory(){

        return this.memory.getSnapshot();

    }

    getRecent(limit:number = 10){

        return this.memory.recent(
            limit
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectExperienceAdapter.ts" `
    -Encoding utf8

Write-Host "[5/5] Create Memory Test"

@"
import {
    MysticOSArchitectMemoryEngine
} from "../MysticOSArchitectMemoryEngine";

import {
    MysticOSArchitectExperienceAdapter
} from "../MysticOSArchitectExperienceAdapter";

export function MysticOSArchitectMemoryTest(){

    const memory =
        new MysticOSArchitectMemoryEngine();

    const adapter =
        new MysticOSArchitectExperienceAdapter(
            memory
        );

    const result = {

        cycleId:"cycle-memory-001",

        completed:true,

        halted:false,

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

        capabilitiesInvoked:[
            "WORKSHEET_INGESTION",
            "WORKSHEET_SEMANTIC_INTERPRETATION",
            "CAPABILITY_GAP_DETECTION",
            "IMPROVEMENT_IMPACT_PREDICTION",
            "UPGRADE_GOVERNANCE",
            "UPGRADE_EXECUTION_BOUNDARY",
            "UPGRADE_VERIFICATION",
            "REALITY_FEEDBACK"
        ],

        governanceDecision:"ALLOW" as const,

        executionAuthorized:true,

        verificationCompleted:true,

        learningCompleted:true

    };

    const experience =
        adapter.record(
            result
        );

    if (
        experience.outcome !==
        "SUCCESS"
    ){

        throw new Error(
            "Successful cycle was not stored as SUCCESS"
        );

    }

    if (
        memory.getSnapshot().totalCycles !==
        1
    ){

        throw new Error(
            "Memory cycle count is invalid"
        );

    }

    if (
        memory.getSnapshot().successfulCycles !==
        1
    ){

        throw new Error(
            "Successful cycle count is invalid"
        );

    }

    const recalled =
        memory.recall(
            "cycle-memory-001"
        );

    if (
        !recalled
    ){

        throw new Error(
            "Experience recall failed"
        );

    }

    if (
        recalled.lesson.length ===
        0
    ){

        throw new Error(
            "Experience lesson was not derived"
        );

    }

    const blocked = {

        ...result,

        cycleId:
            "cycle-memory-002",

        completed:false,

        halted:true,

        governanceDecision:
            "BLOCK" as const,

        executionAuthorized:false,

        verificationCompleted:false,

        learningCompleted:false,

        phasesCompleted:[
            "OBSERVE",
            "INTERPRET",
            "REASON",
            "RECOMMEND",
            "GOVERN"
        ]

    };

    const blockedExperience =
        adapter.record(
            blocked
        );

    if (
        blockedExperience.outcome !==
        "HALTED"
    ){

        throw new Error(
            "Blocked cycle was not stored as HALTED"
        );

    }

    if (
        memory.getSnapshot().haltedCycles !==
        1
    ){

        throw new Error(
            "Halted cycle count is invalid"
        );

    }

    if (
        memory.getSnapshot().totalCycles !==
        2
    ){

        throw new Error(
            "Total cycle count is invalid"
        );

    }

    return
        "MysticOS Architect Memory & Experience PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectMemory.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-005 TypeScript validation failed"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-005 Complete"
Write-Host ""