Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-002 ==="
Write-Host "Architect Cognitive Loop"
Write-Host ""

$root = "src/core/agents/operations/architect/cognition"

New-Item `
    -ItemType Directory `
    -Force `
    -Path "$root/tests" | Out-Null

Write-Host "[1/6] Create Cognitive Phase Contract"

@"
export type MysticOSArchitectCognitivePhase =
    | "OBSERVE"
    | "INTERPRET"
    | "REASON"
    | "RECOMMEND"
    | "GOVERN"
    | "EXECUTE"
    | "VERIFY"
    | "LEARN";
"@ | Out-File `
    "$root/MysticOSArchitectCognitivePhase.ts" `
    -Encoding utf8

Write-Host "[2/6] Create Observation Contract"

@"
export interface MysticOSArchitectObservation {

    observationId:string;

    source:string;

    subject:string;

    evidence:string[];

    timestamp:number;

}
"@ | Out-File `
    "$root/MysticOSArchitectObservation.ts" `
    -Encoding utf8

Write-Host "[3/6] Create Reasoning Contract"

@"
export interface MysticOSArchitectReasoning {

    reasoningId:string;

    observationId:string;

    findings:string[];

    confidence:number;

    timestamp:number;

}
"@ | Out-File `
    "$root/MysticOSArchitectReasoning.ts" `
    -Encoding utf8

Write-Host "[4/6] Create Cognitive State Contract"

@"
import type {
    MysticOSArchitectCognitivePhase
} from "./MysticOSArchitectCognitivePhase";

export interface MysticOSArchitectCognitiveState {

    phase:MysticOSArchitectCognitivePhase;

    cycleId:string;

    observationId?:string;

    reasoningId?:string;

    recommendationId?:string;

    governanceDecision?:
        | "ALLOW"
        | "REVIEW"
        | "BLOCK";

    executionAuthorized:boolean;

    verificationCompleted:boolean;

    learningCompleted:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectCognitiveState.ts" `
    -Encoding utf8

Write-Host "[5/6] Create Cognitive Loop Engine"

@"
import type {
    MysticOSArchitectCognitivePhase
} from "./MysticOSArchitectCognitivePhase";

import type {
    MysticOSArchitectObservation
} from "./MysticOSArchitectObservation";

import type {
    MysticOSArchitectReasoning
} from "./MysticOSArchitectReasoning";

import type {
    MysticOSArchitectCognitiveState
} from "./MysticOSArchitectCognitiveState";

export class MysticOSArchitectCognitiveLoop {

    private readonly phases:
        MysticOSArchitectCognitivePhase[] = [

            "OBSERVE",
            "INTERPRET",
            "REASON",
            "RECOMMEND",
            "GOVERN",
            "EXECUTE",
            "VERIFY",
            "LEARN"

        ];

    createCycle():
        MysticOSArchitectCognitiveState {

        return {

            phase:"OBSERVE",

            cycleId:
                "architect-cycle-" +
                Date.now(),

            executionAuthorized:false,

            verificationCompleted:false,

            learningCompleted:false

        };

    }

    observe(
        source:string,
        subject:string,
        evidence:string[]
    ):MysticOSArchitectObservation {

        return {

            observationId:
                "observation-" +
                Date.now(),

            source,

            subject,

            evidence,

            timestamp:
                Date.now()

        };

    }

    interpret(
        observation:
            MysticOSArchitectObservation
    ):MysticOSArchitectReasoning {

        return {

            reasoningId:
                "reasoning-" +
                Date.now(),

            observationId:
                observation.observationId,

            findings:
                observation.evidence.length > 0
                    ? [
                        "Evidence received for interpretation."
                    ]
                    : [
                        "No evidence available for interpretation."
                    ],

            confidence:
                observation.evidence.length > 0
                    ? 80
                    : 20,

            timestamp:
                Date.now()

        };

    }

    transition(
        state:
            MysticOSArchitectCognitiveState,

        phase:
            MysticOSArchitectCognitivePhase
    ):MysticOSArchitectCognitiveState {

        const currentIndex =
            this.phases.indexOf(state.phase);

        const targetIndex =
            this.phases.indexOf(phase);

        if (
            currentIndex === -1 ||
            targetIndex === -1
        ) {

            return state;

        }

        if (
            targetIndex <
            currentIndex
        ) {

            return state;

        }

        return {

            ...state,

            phase

        };

    }

    govern(
        state:
            MysticOSArchitectCognitiveState,

        decision:
            "ALLOW" |
            "REVIEW" |
            "BLOCK"
    ):MysticOSArchitectCognitiveState {

        if (
            state.phase !==
            "GOVERN"
        ) {

            return state;

        }

        return {

            ...state,

            governanceDecision:
                decision,

            executionAuthorized:
                decision === "ALLOW"

        };

    }

    execute(
        state:
            MysticOSArchitectCognitiveState
    ):MysticOSArchitectCognitiveState {

        if (
            state.phase !==
            "EXECUTE"
        ) {

            return state;

        }

        if (
            state.governanceDecision !==
            "ALLOW"
        ) {

            return {

                ...state,

                executionAuthorized:false

            };

        }

        return {

            ...state,

            executionAuthorized:true

        };

    }

    verify(
        state:
            MysticOSArchitectCognitiveState
    ):MysticOSArchitectCognitiveState {

        if (
            state.phase !==
            "VERIFY"
        ) {

            return state;

        }

        return {

            ...state,

            verificationCompleted:true

        };

    }

    learn(
        state:
            MysticOSArchitectCognitiveState
    ):MysticOSArchitectCognitiveState {

        if (
            state.phase !==
            "LEARN"
        ) {

            return state;

        }

        return {

            ...state,

            learningCompleted:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectCognitiveLoop.ts" `
    -Encoding utf8

Write-Host "[6/6] Create Cognitive Loop Test"

@"
import {
    MysticOSArchitectCognitiveLoop
} from "../MysticOSArchitectCognitiveLoop";

export function MysticOSArchitectCognitiveLoopTest(){

    const loop =
        new MysticOSArchitectCognitiveLoop();

    const state =
        loop.createCycle();

    if (
        state.phase !==
        "OBSERVE"
    ) {

        throw new Error(
            "Cognitive cycle must start at OBSERVE"
        );

    }

    const observation =
        loop.observe(

            "WORKSHEET",

            "Operational schedule",

            [
                "worksheet-evidence-001"
            ]

        );

    if (
        observation.evidence.length !==
        1
    ) {

        throw new Error(
            "Observation evidence was not captured"
        );

    }

    const reasoning =
        loop.interpret(
            observation
        );

    if (
        reasoning.confidence !==
        80
    ) {

        throw new Error(
            "Evidence interpretation confidence invalid"
        );

    }

    let current =
        loop.transition(
            state,
            "INTERPRET"
        );

    current =
        loop.transition(
            current,
            "REASON"
        );

    current =
        loop.transition(
            current,
            "RECOMMEND"
        );

    current =
        loop.transition(
            current,
            "GOVERN"
        );

    if (
        current.phase !==
        "GOVERN"
    ) {

        throw new Error(
            "Cognitive transition to GOVERN failed"
        );

    }

    current =
        loop.govern(
            current,
            "ALLOW"
        );

    if (
        current.executionAuthorized !==
        true
    ) {

        throw new Error(
            "ALLOW must authorize execution"
        );

    }

    current =
        loop.transition(
            current,
            "EXECUTE"
        );

    current =
        loop.execute(
            current
        );

    if (
        current.executionAuthorized !==
        true
    ) {

        throw new Error(
            "Authorized execution failed"
        );

    }

    current =
        loop.transition(
            current,
            "VERIFY"
        );

    current =
        loop.verify(
            current
        );

    if (
        current.verificationCompleted !==
        true
    ) {

        throw new Error(
            "Verification phase failed"
        );

    }

    current =
        loop.transition(
            current,
            "LEARN"
        );

    current =
        loop.learn(
            current
        );

    if (
        current.learningCompleted !==
        true
    ) {

        throw new Error(
            "Learning phase failed"
        );

    }

    const blockedCycle =
        loop.createCycle();

    let blockedState =
        loop.transition(
            blockedCycle,
            "GOVERN"
        );

    blockedState =
        loop.govern(
            blockedState,
            "BLOCK"
        );

    blockedState =
        loop.transition(
            blockedState,
            "EXECUTE"
        );

    blockedState =
        loop.execute(
            blockedState
        );

    if (
        blockedState.executionAuthorized !==
        false
    ) {

        throw new Error(
            "BLOCK must prevent execution"
        );

    }

    return
        "MysticOS Architect Cognitive Loop PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectCognitiveLoop.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0) {

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-002 TypeScript validation failed"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-002 Complete"
Write-Host ""