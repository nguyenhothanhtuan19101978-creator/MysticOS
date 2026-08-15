Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-004 ==="
Write-Host "Architect Cognitive Capability Orchestration Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/orchestration"

New-Item `
    -ItemType Directory `
    -Force `
    -Path "$root/tests" | Out-Null

Write-Host "[1/4] Create Orchestration Context Contract"

@"
import type {
    MysticOSArchitectCognitivePhase
} from "../cognition/MysticOSArchitectCognitivePhase";

export interface MysticOSArchitectOrchestrationContext {

    cycleId:string;

    currentPhase:
        MysticOSArchitectCognitivePhase;

    governanceDecision?:
        | "ALLOW"
        | "REVIEW"
        | "BLOCK";

    executionAuthorized:boolean;

    verificationCompleted:boolean;

    learningCompleted:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectOrchestrationContext.ts" `
    -Encoding utf8

Write-Host "[2/4] Create Orchestration Result Contract"

@"
export interface MysticOSArchitectOrchestrationResult {

    cycleId:string;

    completed:boolean;

    halted:boolean;

    haltReason?:string;

    phasesCompleted:string[];

    capabilitiesInvoked:string[];

    governanceDecision?:
        | "ALLOW"
        | "REVIEW"
        | "BLOCK";

    executionAuthorized:boolean;

    verificationCompleted:boolean;

    learningCompleted:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectOrchestrationResult.ts" `
    -Encoding utf8

Write-Host "[3/4] Create Capability Orchestrator"

@"
import {
    MysticOSArchitectCognitiveLoop
} from "../cognition/MysticOSArchitectCognitiveLoop";

import {
    MysticOSArchitectCapabilityBindingEngine
} from "../capabilities/MysticOSArchitectCapabilityBindingEngine";

import type {
    MysticOSArchitectOrchestrationResult
} from "./MysticOSArchitectOrchestrationResult";

export class MysticOSArchitectCapabilityOrchestrator {

    private readonly loop:
        MysticOSArchitectCognitiveLoop;

    private readonly capabilities:
        MysticOSArchitectCapabilityBindingEngine;

    constructor(){

        this.loop =
            new MysticOSArchitectCognitiveLoop();

        this.capabilities =
            new MysticOSArchitectCapabilityBindingEngine();

    }

    run(
        governanceDecision:
            "ALLOW" |
            "REVIEW" |
            "BLOCK" =
                "ALLOW"
    ):MysticOSArchitectOrchestrationResult {

        const state =
            this.loop.createCycle();

        const phasesCompleted:string[] = [];

        const capabilitiesInvoked:string[] = [];

        let current =
            state;

        phasesCompleted.push(
            "OBSERVE"
        );

        const observation =
            this.capabilities.invoke(
                "WORKSHEET_INGESTION",
                "OBSERVE"
            );

        if (
            !observation.invoked
        ){

            return {

                cycleId:
                    state.cycleId,

                completed:false,

                halted:true,

                haltReason:
                    observation.reason,

                phasesCompleted,

                capabilitiesInvoked,

                executionAuthorized:false,

                verificationCompleted:false,

                learningCompleted:false

            };

        }

        capabilitiesInvoked.push(
            observation.capabilityId
        );

        current =
            this.loop.transition(
                current,
                "INTERPRET"
            );

        phasesCompleted.push(
            "INTERPRET"
        );

        const interpretation =
            this.capabilities.invoke(
                "WORKSHEET_SEMANTIC_INTERPRETATION",
                "INTERPRET"
            );

        if (
            !interpretation.invoked
        ){

            return {

                cycleId:
                    state.cycleId,

                completed:false,

                halted:true,

                haltReason:
                    interpretation.reason,

                phasesCompleted,

                capabilitiesInvoked,

                executionAuthorized:false,

                verificationCompleted:false,

                learningCompleted:false

            };

        }

        capabilitiesInvoked.push(
            interpretation.capabilityId
        );

        current =
            this.loop.transition(
                current,
                "REASON"
            );

        phasesCompleted.push(
            "REASON"
        );

        const reasoning =
            this.capabilities.invoke(
                "CAPABILITY_GAP_DETECTION",
                "REASON"
            );

        if (
            !reasoning.invoked
        ){

            return {

                cycleId:
                    state.cycleId,

                completed:false,

                halted:true,

                haltReason:
                    reasoning.reason,

                phasesCompleted,

                capabilitiesInvoked,

                executionAuthorized:false,

                verificationCompleted:false,

                learningCompleted:false

            };

        }

        capabilitiesInvoked.push(
            reasoning.capabilityId
        );

        current =
            this.loop.transition(
                current,
                "RECOMMEND"
            );

        phasesCompleted.push(
            "RECOMMEND"
        );

        const impact =
            this.capabilities.invoke(
                "IMPROVEMENT_IMPACT_PREDICTION",
                "RECOMMEND"
            );

        if (
            !impact.invoked
        ){

            return {

                cycleId:
                    state.cycleId,

                completed:false,

                halted:true,

                haltReason:
                    impact.reason,

                phasesCompleted,

                capabilitiesInvoked,

                executionAuthorized:false,

                verificationCompleted:false,

                learningCompleted:false

            };

        }

        capabilitiesInvoked.push(
            impact.capabilityId
        );

        current =
            this.loop.transition(
                current,
                "GOVERN"
            );

        phasesCompleted.push(
            "GOVERN"
        );

        current =
            this.loop.govern(
                current,
                governanceDecision
            );

        const governance =
            this.capabilities.invoke(
                "UPGRADE_GOVERNANCE",
                "GOVERN",
                governanceDecision
            );

        if (
            governanceDecision !==
            "ALLOW"
        ){

            return {

                cycleId:
                    state.cycleId,

                completed:false,

                halted:true,

                haltReason:
                    governanceDecision === "BLOCK"
                        ? "Governance blocked execution."
                        : "Governance requires review.",

                phasesCompleted,

                capabilitiesInvoked:
                    governance.invoked
                        ? [
                            ...capabilitiesInvoked,
                            governance.capabilityId
                        ]
                        : capabilitiesInvoked,

                governanceDecision,

                executionAuthorized:false,

                verificationCompleted:false,

                learningCompleted:false

            };

        }

        if (
            !governance.invoked
        ){

            return {

                cycleId:
                    state.cycleId,

                completed:false,

                halted:true,

                haltReason:
                    governance.reason,

                phasesCompleted,

                capabilitiesInvoked,

                governanceDecision,

                executionAuthorized:false,

                verificationCompleted:false,

                learningCompleted:false

            };

        }

        capabilitiesInvoked.push(
            governance.capabilityId
        );

        current =
            this.loop.transition(
                current,
                "EXECUTE"
            );

        phasesCompleted.push(
            "EXECUTE"
        );

        current =
            this.loop.execute(
                current
            );

        const execution =
            this.capabilities.invoke(
                "UPGRADE_EXECUTION_BOUNDARY",
                "EXECUTE",
                governanceDecision
            );

        if (
            !execution.invoked ||
            !execution.authorized
        ){

            return {

                cycleId:
                    state.cycleId,

                completed:false,

                halted:true,

                haltReason:
                    execution.reason,

                phasesCompleted,

                capabilitiesInvoked,

                governanceDecision,

                executionAuthorized:false,

                verificationCompleted:false,

                learningCompleted:false

            };

        }

        capabilitiesInvoked.push(
            execution.capabilityId
        );

        current =
            this.loop.transition(
                current,
                "VERIFY"
            );

        phasesCompleted.push(
            "VERIFY"
        );

        const verification =
            this.capabilities.invoke(
                "UPGRADE_VERIFICATION",
                "VERIFY"
            );

        if (
            !verification.invoked
        ){

            return {

                cycleId:
                    state.cycleId,

                completed:false,

                halted:true,

                haltReason:
                    verification.reason,

                phasesCompleted,

                capabilitiesInvoked,

                governanceDecision,

                executionAuthorized:true,

                verificationCompleted:false,

                learningCompleted:false

            };

        }

        capabilitiesInvoked.push(
            verification.capabilityId
        );

        current =
            this.loop.verify(
                current
            );

        current =
            this.loop.transition(
                current,
                "LEARN"
            );

        phasesCompleted.push(
            "LEARN"
        );

        const feedback =
            this.capabilities.invoke(
                "REALITY_FEEDBACK",
                "LEARN"
            );

        if (
            !feedback.invoked
        ){

            return {

                cycleId:
                    state.cycleId,

                completed:false,

                halted:true,

                haltReason:
                    feedback.reason,

                phasesCompleted,

                capabilitiesInvoked,

                governanceDecision,

                executionAuthorized:true,

                verificationCompleted:true,

                learningCompleted:false

            };

        }

        capabilitiesInvoked.push(
            feedback.capabilityId
        );

        current =
            this.loop.learn(
                current
            );

        return {

            cycleId:
                state.cycleId,

            completed:true,

            halted:false,

            phasesCompleted,

            capabilitiesInvoked,

            governanceDecision,

            executionAuthorized:
                current.executionAuthorized,

            verificationCompleted:
                current.verificationCompleted,

            learningCompleted:
                current.learningCompleted

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectCapabilityOrchestrator.ts" `
    -Encoding utf8

Write-Host "[4/4] Create Orchestration Test"

@"
import {
    MysticOSArchitectCapabilityOrchestrator
} from "../MysticOSArchitectCapabilityOrchestrator";

export function MysticOSArchitectCapabilityOrchestratorTest(){

    const orchestrator =
        new MysticOSArchitectCapabilityOrchestrator();

    const successful =
        orchestrator.run(
            "ALLOW"
        );

    if (
        successful.completed !==
        true
    ){

        throw new Error(
            "ALLOW cognitive cycle must complete"
        );

    }

    if (
        successful.halted !==
        false
    ){

        throw new Error(
            "Successful cycle must not halt"
        );

    }

    const expectedPhases = [

        "OBSERVE",
        "INTERPRET",
        "REASON",
        "RECOMMEND",
        "GOVERN",
        "EXECUTE",
        "VERIFY",
        "LEARN"

    ];

    if (
        JSON.stringify(
            successful.phasesCompleted
        ) !==
        JSON.stringify(
            expectedPhases
        )
    ){

        throw new Error(
            "Cognitive phase ordering is invalid"
        );

    }

    if (
        successful.capabilitiesInvoked.length !==
        8
    ){

        throw new Error(
            "All eight capabilities must be invoked"
        );

    }

    if (
        successful.executionAuthorized !==
        true
    ){

        throw new Error(
            "ALLOW must authorize execution"
        );

    }

    if (
        successful.verificationCompleted !==
        true
    ){

        throw new Error(
            "Verification must complete"
        );

    }

    if (
        successful.learningCompleted !==
        true
    ){

        throw new Error(
            "Learning must complete"
        );

    }

    const review =
        orchestrator.run(
            "REVIEW"
        );

    if (
        review.completed !==
        false
    ){

        throw new Error(
            "REVIEW must not complete execution cycle"
        );

    }

    if (
        review.halted !==
        true
    ){

        throw new Error(
            "REVIEW must halt the cycle"
        );

    }

    if (
        review.executionAuthorized !==
        false
    ){

        throw new Error(
            "REVIEW must not authorize execution"
        );

    }

    const blocked =
        orchestrator.run(
            "BLOCK"
        );

    if (
        blocked.completed !==
        false
    ){

        throw new Error(
            "BLOCK must not complete execution cycle"
        );

    }

    if (
        blocked.halted !==
        true
    ){

        throw new Error(
            "BLOCK must halt the cycle"
        );

    }

    if (
        blocked.executionAuthorized !==
        false
    ){

        throw new Error(
            "BLOCK must not authorize execution"
        );

    }

    return
        "MysticOS Architect Capability Orchestration PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectCapabilityOrchestrator.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-004 TypeScript validation failed"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-004 Complete"
Write-Host ""