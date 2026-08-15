Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-001 ==="
Write-Host "MysticOS NPC Architect Runtime Foundation"
Write-Host ""

$root = "src/core/agents/operations/architect"

New-Item `
    -ItemType Directory `
    -Force `
    -Path "$root/tests" | Out-Null

Write-Host "[1/7] Create Architect Identity Contract"

@"
export interface MysticOSNPCArchitectIdentity {

    agentId:string;

    name:string;

    role:"ARCHITECT";

    domain:"OPERATIONAL";

    version:string;

}
"@ | Out-File `
    "$root/MysticOSNPCArchitectIdentity.ts" `
    -Encoding utf8

Write-Host "[2/7] Create Architect Capability Contract"

@"
export type MysticOSNPCArchitectCapability =
    | "WORKSHEET_INGESTION"
    | "WORKSHEET_SEMANTIC_INTERPRETATION"
    | "CAPABILITY_GAP_DETECTION"
    | "IMPROVEMENT_IMPACT_PREDICTION"
    | "UPGRADE_GOVERNANCE"
    | "UPGRADE_EXECUTION_BOUNDARY"
    | "UPGRADE_VERIFICATION"
    | "REALITY_FEEDBACK";
"@ | Out-File `
    "$root/MysticOSNPCArchitectCapability.ts" `
    -Encoding utf8

Write-Host "[3/7] Create Architect Context Contract"

@"
import type {
    MysticOSNPCArchitectCapability
} from "./MysticOSNPCArchitectCapability";

export interface MysticOSNPCArchitectContext {

    agentId:string;

    capabilities:
        MysticOSNPCArchitectCapability[];

    observationCount:number;

    decisionCount:number;

    executionCount:number;

    verificationCount:number;

}
"@ | Out-File `
    "$root/MysticOSNPCArchitectContext.ts" `
    -Encoding utf8

Write-Host "[4/7] Create Architect Decision Contract"

@"
export interface MysticOSNPCArchitectDecision {

    decisionId:string;

    agentId:string;

    action:
        | "OBSERVE"
        | "INTERPRET"
        | "REASON"
        | "RECOMMEND"
        | "GOVERN"
        | "EXECUTE"
        | "VERIFY"
        | "LEARN";

    authorized:boolean;

    reason:string;

}
"@ | Out-File `
    "$root/MysticOSNPCArchitectDecision.ts" `
    -Encoding utf8

Write-Host "[5/7] Create Architect Runtime"

@"
import type {
    MysticOSNPCArchitectIdentity
} from "./MysticOSNPCArchitectIdentity";

import type {
    MysticOSNPCArchitectCapability
} from "./MysticOSNPCArchitectCapability";

import type {
    MysticOSNPCArchitectContext
} from "./MysticOSNPCArchitectContext";

import type {
    MysticOSNPCArchitectDecision
} from "./MysticOSNPCArchitectDecision";

export class MysticOSNPCArchitectRuntime {

    readonly identity:
        MysticOSNPCArchitectIdentity = {

            agentId:
                "MYSTICOS-NPC-ARCHITECT-001",

            name:
                "MysticOS Operational Architect",

            role:
                "ARCHITECT",

            domain:
                "OPERATIONAL",

            version:
                "1.0.0"

        };

    readonly capabilities:
        MysticOSNPCArchitectCapability[] = [

            "WORKSHEET_INGESTION",

            "WORKSHEET_SEMANTIC_INTERPRETATION",

            "CAPABILITY_GAP_DETECTION",

            "IMPROVEMENT_IMPACT_PREDICTION",

            "UPGRADE_GOVERNANCE",

            "UPGRADE_EXECUTION_BOUNDARY",

            "UPGRADE_VERIFICATION",

            "REALITY_FEEDBACK"

        ];

    createContext():
        MysticOSNPCArchitectContext {

        return {

            agentId:
                this.identity.agentId,

            capabilities:
                [...this.capabilities],

            observationCount:0,

            decisionCount:0,

            executionCount:0,

            verificationCount:0

        };

    }

    decide(
        action:MysticOSNPCArchitectDecision["action"],
        authorized:boolean,
        reason:string
    ):MysticOSNPCArchitectDecision {

        return {

            decisionId:
                "architect-decision-" +
                Date.now(),

            agentId:
                this.identity.agentId,

            action,

            authorized,

            reason

        };

    }

}
"@ | Out-File `
    "$root/MysticOSNPCArchitectRuntime.ts" `
    -Encoding utf8

Write-Host "[6/7] Create Architect Facade"

@"
import {
    MysticOSNPCArchitectRuntime
} from "./MysticOSNPCArchitectRuntime";

export class MysticOSNPCArchitect {

    private readonly runtime:
        MysticOSNPCArchitectRuntime;

    constructor(){

        this.runtime =
            new MysticOSNPCArchitectRuntime();

    }

    getIdentity(){

        return this.runtime.identity;

    }

    getCapabilities(){

        return [
            ...this.runtime.capabilities
        ];

    }

    createContext(){

        return this.runtime.createContext();

    }

    observe(reason:string){

        return this.runtime.decide(
            "OBSERVE",
            true,
            reason
        );

    }

    interpret(reason:string){

        return this.runtime.decide(
            "INTERPRET",
            true,
            reason
        );

    }

    reason(reason:string){

        return this.runtime.decide(
            "REASON",
            true,
            reason
        );

    }

    recommend(reason:string){

        return this.runtime.decide(
            "RECOMMEND",
            true,
            reason
        );

    }

    govern(reason:string){

        return this.runtime.decide(
            "GOVERN",
            true,
            reason
        );

    }

    execute(
        authorized:boolean,
        reason:string
    ){

        return this.runtime.decide(
            "EXECUTE",
            authorized,
            reason
        );

    }

    verify(reason:string){

        return this.runtime.decide(
            "VERIFY",
            true,
            reason
        );

    }

    learn(reason:string){

        return this.runtime.decide(
            "LEARN",
            true,
            reason
        );

    }

}
"@ | Out-File `
    "$root/MysticOSNPCArchitect.ts" `
    -Encoding utf8

Write-Host "[7/7] Create Architect Runtime Test"

@"
import {
    MysticOSNPCArchitect
} from "../MysticOSNPCArchitect";

export function MysticOSNPCArchitectRuntimeTest(){

    const architect =
        new MysticOSNPCArchitect();

    const identity =
        architect.getIdentity();

    if (
        identity.agentId !==
        "MYSTICOS-NPC-ARCHITECT-001"
    ){

        throw new Error(
            "Architect identity is invalid"
        );

    }

    if (
        identity.role !==
        "ARCHITECT"
    ){

        throw new Error(
            "Architect role is invalid"
        );

    }

    const capabilities =
        architect.getCapabilities();

    if (
        capabilities.length !== 8
    ){

        throw new Error(
            "Architect capability registry is incomplete"
        );

    }

    const context =
        architect.createContext();

    if (
        context.agentId !==
        identity.agentId
    ){

        throw new Error(
            "Architect context identity mismatch"
        );

    }

    const observation =
        architect.observe(
            "Operational reality observation"
        );

    if (
        observation.action !==
        "OBSERVE"
    ){

        throw new Error(
            "Observation action failed"
        );

    }

    const recommendation =
        architect.recommend(
            "Capability improvement opportunity"
        );

    if (
        recommendation.action !==
        "RECOMMEND"
    ){

        throw new Error(
            "Recommendation action failed"
        );

    }

    const unauthorizedExecution =
        architect.execute(
            false,
            "Unauthorized execution attempt"
        );

    if (
        unauthorizedExecution.authorized !==
        false
    ){

        throw new Error(
            "Unauthorized execution boundary failed"
        );

    }

    const authorizedExecution =
        architect.execute(
            true,
            "Governance-approved execution"
        );

    if (
        authorizedExecution.authorized !==
        true
    ){

        throw new Error(
            "Authorized execution failed"
        );

    }

    const verification =
        architect.verify(
            "Verify operational reality after upgrade"
        );

    if (
        verification.action !==
        "VERIFY"
    ){

        throw new Error(
            "Verification action failed"
        );

    }

    const learning =
        architect.learn(
            "Store verified reality feedback"
        );

    if (
        learning.action !==
        "LEARN"
    ){

        throw new Error(
            "Learning action failed"
        );

    }

    return
        "MysticOS NPC Architect Runtime PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSNPCArchitectRuntime.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-001 TypeScript validation failed"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-001 Complete"
Write-Host ""