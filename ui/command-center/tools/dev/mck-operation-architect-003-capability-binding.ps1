Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-003 ==="
Write-Host "Architect Capability Binding Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/capabilities"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/6] Create Capability Contract"

@"
export type MysticOSArchitectCapabilityId =
    | "WORKSHEET_INGESTION"
    | "WORKSHEET_SEMANTIC_INTERPRETATION"
    | "CAPABILITY_GAP_DETECTION"
    | "IMPROVEMENT_IMPACT_PREDICTION"
    | "UPGRADE_GOVERNANCE"
    | "UPGRADE_EXECUTION_BOUNDARY"
    | "UPGRADE_VERIFICATION"
    | "REALITY_FEEDBACK";
"@ | Out-File `
    "$root/MysticOSArchitectCapabilityId.ts" `
    -Encoding utf8

Write-Host "[2/6] Create Capability Binding Contract"

@"
import type {
    MysticOSArchitectCapabilityId
} from "./MysticOSArchitectCapabilityId";

export interface MysticOSArchitectCapabilityBinding {

    capabilityId:
        MysticOSArchitectCapabilityId;

    name:string;

    phase:
        | "OBSERVE"
        | "INTERPRET"
        | "REASON"
        | "RECOMMEND"
        | "GOVERN"
        | "EXECUTE"
        | "VERIFY"
        | "LEARN";

    enabled:boolean;

    requiresGovernance:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectCapabilityBinding.ts" `
    -Encoding utf8

Write-Host "[3/6] Create Capability Registry"

@"
import type {
    MysticOSArchitectCapabilityBinding
} from "./MysticOSArchitectCapabilityBinding";

export class MysticOSArchitectCapabilityRegistry {

    private readonly bindings:
        MysticOSArchitectCapabilityBinding[] = [

        {
            capabilityId:
                "WORKSHEET_INGESTION",

            name:
                "Worksheet Ingestion",

            phase:
                "OBSERVE",

            enabled:true,

            requiresGovernance:false
        },

        {
            capabilityId:
                "WORKSHEET_SEMANTIC_INTERPRETATION",

            name:
                "Worksheet Semantic Interpretation",

            phase:
                "INTERPRET",

            enabled:true,

            requiresGovernance:false
        },

        {
            capabilityId:
                "CAPABILITY_GAP_DETECTION",

            name:
                "Capability Gap Detection",

            phase:
                "REASON",

            enabled:true,

            requiresGovernance:false
        },

        {
            capabilityId:
                "IMPROVEMENT_IMPACT_PREDICTION",

            name:
                "Improvement Impact Prediction",

            phase:
                "RECOMMEND",

            enabled:true,

            requiresGovernance:false
        },

        {
            capabilityId:
                "UPGRADE_GOVERNANCE",

            name:
                "Upgrade Governance",

            phase:
                "GOVERN",

            enabled:true,

            requiresGovernance:true
        },

        {
            capabilityId:
                "UPGRADE_EXECUTION_BOUNDARY",

            name:
                "Upgrade Execution Boundary",

            phase:
                "EXECUTE",

            enabled:true,

            requiresGovernance:true
        },

        {
            capabilityId:
                "UPGRADE_VERIFICATION",

            name:
                "Upgrade Verification",

            phase:
                "VERIFY",

            enabled:true,

            requiresGovernance:false
        },

        {
            capabilityId:
                "REALITY_FEEDBACK",

            name:
                "Reality Feedback",

            phase:
                "LEARN",

            enabled:true,

            requiresGovernance:false
        }

    ];

    list():
        MysticOSArchitectCapabilityBinding[] {

        return [
            ...this.bindings
        ];

    }

    find(
        capabilityId:
            MysticOSArchitectCapabilityBinding["capabilityId"]
    ){

        return this.bindings.find(
            binding =>
                binding.capabilityId ===
                capabilityId
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectCapabilityRegistry.ts" `
    -Encoding utf8

Write-Host "[4/6] Create Capability Binding Engine"

@"
import type {
    MysticOSArchitectCapabilityId
} from "./MysticOSArchitectCapabilityId";

import type {
    MysticOSArchitectCognitivePhase
} from "../cognition/MysticOSArchitectCognitivePhase";

import {
    MysticOSArchitectCapabilityRegistry
} from "./MysticOSArchitectCapabilityRegistry";

export interface MysticOSArchitectCapabilityInvocation {

    capabilityId:
        MysticOSArchitectCapabilityId;

    phase:
        MysticOSArchitectCognitivePhase;

    invoked:boolean;

    authorized:boolean;

    reason:string;

}

export class MysticOSArchitectCapabilityBindingEngine {

    private readonly registry:
        MysticOSArchitectCapabilityRegistry;

    constructor(){

        this.registry =
            new MysticOSArchitectCapabilityRegistry();

    }

    listCapabilities(){

        return this.registry.list();

    }

    invoke(
        capabilityId:
            MysticOSArchitectCapabilityId,

        phase:
            MysticOSArchitectCognitivePhase,

        governanceDecision?:
            "ALLOW" |
            "REVIEW" |
            "BLOCK"
    ):MysticOSArchitectCapabilityInvocation {

        const binding =
            this.registry.find(
                capabilityId
            );

        if (
            !binding
        ){

            return {

                capabilityId,

                phase,

                invoked:false,

                authorized:false,

                reason:
                    "Capability is not registered."

            };

        }

        if (
            !binding.enabled
        ){

            return {

                capabilityId,

                phase,

                invoked:false,

                authorized:false,

                reason:
                    "Capability is disabled."

            };

        }

        if (
            binding.phase !==
            phase
        ){

            return {

                capabilityId,

                phase,

                invoked:false,

                authorized:false,

                reason:
                    "Capability phase mismatch."

            };

        }

        if (
            binding.requiresGovernance &&
            governanceDecision !==
            "ALLOW"
        ){

            return {

                capabilityId,

                phase,

                invoked:false,

                authorized:false,

                reason:
                    "Governance approval is required."

            };

        }

        return {

            capabilityId,

            phase,

            invoked:true,

            authorized:true,

            reason:
                "Capability binding authorized."

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectCapabilityBindingEngine.ts" `
    -Encoding utf8

Write-Host "[5/6] Create Architect Capability Gateway"

@"
import {
    MysticOSArchitectCapabilityBindingEngine
} from "./MysticOSArchitectCapabilityBindingEngine";

export class MysticOSArchitectCapabilityGateway {

    private readonly engine:
        MysticOSArchitectCapabilityBindingEngine;

    constructor(){

        this.engine =
            new MysticOSArchitectCapabilityBindingEngine();

    }

    invokeObservationCapability(){

        return this.engine.invoke(
            "WORKSHEET_INGESTION",
            "OBSERVE"
        );

    }

    invokeInterpretationCapability(){

        return this.engine.invoke(
            "WORKSHEET_SEMANTIC_INTERPRETATION",
            "INTERPRET"
        );

    }

    invokeReasoningCapability(){

        return this.engine.invoke(
            "CAPABILITY_GAP_DETECTION",
            "REASON"
        );

    }

    invokeImpactCapability(){

        return this.engine.invoke(
            "IMPROVEMENT_IMPACT_PREDICTION",
            "RECOMMEND"
        );

    }

    invokeGovernanceCapability(
        decision:
            "ALLOW" |
            "REVIEW" |
            "BLOCK"
    ){

        return this.engine.invoke(
            "UPGRADE_GOVERNANCE",
            "GOVERN",
            decision
        );

    }

    invokeExecutionCapability(
        decision:
            "ALLOW" |
            "REVIEW" |
            "BLOCK"
    ){

        return this.engine.invoke(
            "UPGRADE_EXECUTION_BOUNDARY",
            "EXECUTE",
            decision
        );

    }

    invokeVerificationCapability(){

        return this.engine.invoke(
            "UPGRADE_VERIFICATION",
            "VERIFY"
        );

    }

    invokeRealityFeedbackCapability(){

        return this.engine.invoke(
            "REALITY_FEEDBACK",
            "LEARN"
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectCapabilityGateway.ts" `
    -Encoding utf8

Write-Host "[6/6] Create Capability Binding Test"

@"
import {
    MysticOSArchitectCapabilityBindingEngine
} from "../MysticOSArchitectCapabilityBindingEngine";

import {
    MysticOSArchitectCapabilityGateway
} from "../MysticOSArchitectCapabilityGateway";

export function MysticOSArchitectCapabilityBindingTest(){

    const engine =
        new MysticOSArchitectCapabilityBindingEngine();

    const capabilities =
        engine.listCapabilities();

    if (
        capabilities.length !==
        8
    ){

        throw new Error(
            "Expected 8 architect capabilities"
        );

    }

    const worksheet =
        engine.invoke(
            "WORKSHEET_INGESTION",
            "OBSERVE"
        );

    if (
        worksheet.invoked !==
        true
    ){

        throw new Error(
            "Worksheet ingestion capability binding failed"
        );

    }

    const mismatch =
        engine.invoke(
            "WORKSHEET_INGESTION",
            "REASON"
        );

    if (
        mismatch.invoked !==
        false
    ){

        throw new Error(
            "Capability phase mismatch must be rejected"
        );

    }

    const governanceBlocked =
        engine.invoke(
            "UPGRADE_GOVERNANCE",
            "GOVERN",
            "BLOCK"
        );

    if (
        governanceBlocked.authorized !==
        false
    ){

        throw new Error(
            "Blocked governance must not authorize capability"
        );

    }

    const governanceAllowed =
        engine.invoke(
            "UPGRADE_GOVERNANCE",
            "GOVERN",
            "ALLOW"
        );

    if (
        governanceAllowed.authorized !==
        true
    ){

        throw new Error(
            "Allowed governance must authorize capability"
        );

    }

    const executionReview =
        engine.invoke(
            "UPGRADE_EXECUTION_BOUNDARY",
            "EXECUTE",
            "REVIEW"
        );

    if (
        executionReview.authorized !==
        false
    ){

        throw new Error(
            "REVIEW must not authorize execution"
        );

    }

    const gateway =
        new MysticOSArchitectCapabilityGateway();

    const verification =
        gateway.invokeVerificationCapability();

    if (
        verification.invoked !==
        true
    ){

        throw new Error(
            "Verification capability binding failed"
        );

    }

    const feedback =
        gateway.invokeRealityFeedbackCapability();

    if (
        feedback.invoked !==
        true
    ){

        throw new Error(
            "Reality feedback capability binding failed"
        );

    }

    return
        "MysticOS Architect Capability Binding PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectCapabilityBinding.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-003 TypeScript validation failed"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-003 Complete"
Write-Host ""