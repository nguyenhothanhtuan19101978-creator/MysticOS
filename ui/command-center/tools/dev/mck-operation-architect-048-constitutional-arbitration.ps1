# tools/dev/mck-operation-architect-048-constitutional-arbitration.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-048 ==="
Write-Host "Constitutional Arbitration & Founder Intent Boundary"
Write-Host ""

$root = "src/core/agents/operations/architect/arbitration"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/8] Create Constitutional Evidence Contract"

@"
export interface MysticOSArchitectConstitutionalEvidence {

    evidenceId:string;

    source:
        "CONSTITUTION"
        | "FOUNDER_INTENT"
        | "REALITY"
        | "ARCHITECTURE";

    statement:string;

    priority:number;

    confidence:number;

    immutable:boolean;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectConstitutionalEvidence.ts" `
    -Encoding utf8

Write-Host "[2/8] Create Arbitration Request Contract"

@"
export interface MysticOSArchitectArbitrationRequest {

    arbitrationId:string;

    pairId:string;

    proposalId:string;

    dissentReason:string;

    architectAPosition:string;

    architectBPosition:string;

    evidenceIds:string[];

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectArbitrationRequest.ts" `
    -Encoding utf8

Write-Host "[3/8] Create Arbitration Decision Contract"

@"
export type MysticOSArchitectArbitrationDecision =
    | "ALLOW"
    | "CONDITIONAL"
    | "REJECT"
    | "ESCALATE";

export interface MysticOSArchitectArbitrationResult {

    arbitrationId:string;

    pairId:string;

    proposalId:string;

    decision:MysticOSArchitectArbitrationDecision;

    winningBasis:
        "CONSTITUTION"
        | "FOUNDER_INTENT"
        | "REALITY"
        | "ARCHITECTURE"
        | "NONE";

    rationale:string;

    conditions:string[];

    evidenceIds:string[];

    founderIntentVerified:boolean;

    constitutionalConflict:boolean;

    confidence:number;

    governanceRequired:boolean;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectArbitrationResult.ts" `
    -Encoding utf8

Write-Host "[4/8] Create Arbitration Engine"

@"
import type {
    MysticOSArchitectConstitutionalEvidence
} from "./MysticOSArchitectConstitutionalEvidence";

import type {
    MysticOSArchitectArbitrationRequest
} from "./MysticOSArchitectArbitrationRequest";

import type {
    MysticOSArchitectArbitrationResult
} from "./MysticOSArchitectArbitrationResult";

export class MysticOSArchitectConstitutionalArbitrationEngine {

    arbitrate(
        request:MysticOSArchitectArbitrationRequest,
        evidence:MysticOSArchitectConstitutionalEvidence[]
    ):MysticOSArchitectArbitrationResult {

        if (
            !request.sealed
        ){

            throw new Error(
                "Unsealed arbitration request cannot be processed."
            );

        }

        const relevant =
            evidence.filter(
                item =>
                    item.sealed &&
                    request.evidenceIds.includes(
                        item.evidenceId
                    )
            );

        const constitutional =
            relevant.filter(
                item =>
                    item.source ===
                    "CONSTITUTION"
            );

        const founder =
            relevant.filter(
                item =>
                    item.source ===
                    "FOUNDER_INTENT"
            );

        const reality =
            relevant.filter(
                item =>
                    item.source ===
                    "REALITY"
            );

        const architecture =
            relevant.filter(
                item =>
                    item.source ===
                    "ARCHITECTURE"
            );

        const founderIntentVerified =
            founder.length > 0 &&
            founder.every(
                item =>
                    item.confidence >= 80
            );

        const constitutionalConflict =
            constitutional.some(
                item =>
                    founderIntentVerified &&
                    item.priority >= 100 &&
                    founder.some(
                        founderItem =>
                            founderItem.priority >= 100
                    )
            ) &&
            (
                request.architectAPosition !==
                request.architectBPosition
            );

        if (
            constitutionalConflict
        ){

            return {

                arbitrationId:
                    request.arbitrationId,

                pairId:
                    request.pairId,

                proposalId:
                    request.proposalId,

                decision:
                    "ESCALATE",

                winningBasis:
                    "NONE",

                rationale:
                    "Constitutional and verified Founder Intent evidence require higher-level arbitration.",

                conditions:[],

                evidenceIds:
                    relevant.map(
                        item =>
                            item.evidenceId
                    ),

                founderIntentVerified,

                constitutionalConflict:true,

                confidence:
                    95,

                governanceRequired:
                    true,

                createdAt:
                    Date.now(),

                sealed:true

            };

        }

        if (
            founderIntentVerified
        ){

            const highestFounder =
                [
                    ...founder
                ].sort(
                    (
                        a,
                        b
                    ) =>
                        b.priority -
                        a.priority
                )[0];

            return {

                arbitrationId:
                    request.arbitrationId,

                pairId:
                    request.pairId,

                proposalId:
                    request.proposalId,

                decision:
                    "ALLOW",

                winningBasis:
                    "FOUNDER_INTENT",

                rationale:
                    "Verified Founder Intent provides the governing direction for the disputed decision.",

                conditions:[],

                evidenceIds:
                    [
                        highestFounder.evidenceId
                    ],

                founderIntentVerified:true,

                constitutionalConflict:false,

                confidence:
                    highestFounder.confidence,

                governanceRequired:
                    true,

                createdAt:
                    Date.now(),

                sealed:true

            };

        }

        if (
            reality.length > 0 &&
            reality.every(
                item =>
                    item.confidence >= 80
            )
        ){

            return {

                arbitrationId:
                    request.arbitrationId,

                pairId:
                    request.pairId,

                proposalId:
                    request.proposalId,

                decision:
                    "REJECT",

                winningBasis:
                    "REALITY",

                rationale:
                    "Verified Reality evidence indicates the disputed path should not proceed.",

                conditions:[],

                evidenceIds:
                    reality.map(
                        item =>
                            item.evidenceId
                    ),

                founderIntentVerified:false,

                constitutionalConflict:false,

                confidence:
                    Math.max(
                        ...reality.map(
                            item =>
                                item.confidence
                        )
                    ),

                governanceRequired:
                    true,

                createdAt:
                    Date.now(),

                sealed:true

            };

        }

        if (
            architecture.length > 0
        ){

            return {

                arbitrationId:
                    request.arbitrationId,

                pairId:
                    request.pairId,

                proposalId:
                    request.proposalId,

                decision:
                    "CONDITIONAL",

                winningBasis:
                    "ARCHITECTURE",

                rationale:
                    "Architectural evidence supports progression only with explicit governance conditions.",

                conditions:
                    [
                        "Require Reality verification.",
                        "Require rollback boundary.",
                        "Require post-execution feedback."
                    ],

                evidenceIds:
                    architecture.map(
                        item =>
                            item.evidenceId
                    ),

                founderIntentVerified:false,

                constitutionalConflict:false,

                confidence:
                    Math.max(
                        ...architecture.map(
                            item =>
                                item.confidence
                        )
                    ),

                governanceRequired:
                    true,

                createdAt:
                    Date.now(),

                sealed:true

            };

        }

        return {

            arbitrationId:
                request.arbitrationId,

            pairId:
                request.pairId,

            proposalId:
                request.proposalId,

            decision:
                "ESCALATE",

            winningBasis:
                "NONE",

            rationale:
                "Insufficient authoritative evidence exists to resolve the architect disagreement.",

            conditions:[],

            evidenceIds:
                relevant.map(
                    item =>
                        item.evidenceId
                ),

            founderIntentVerified:false,

            constitutionalConflict:false,

            confidence:
                0,

            governanceRequired:
                true,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectConstitutionalArbitrationEngine.ts" `
    -Encoding utf8

Write-Host "[5/8] Create Arbitration Boundary"

@"
import type {
    MysticOSArchitectArbitrationResult
} from "./MysticOSArchitectArbitrationResult";

export class MysticOSArchitectArbitrationBoundary {

    canExecute(
        result:MysticOSArchitectArbitrationResult
    ){

        if (
            !result.sealed
        ){

            return {

                allowed:false,

                reason:
                    "Unsealed arbitration cannot authorize execution."

            };

        }

        if (
            result.decision ===
            "ESCALATE"
        ){

            return {

                allowed:false,

                reason:
                    "Arbitration must escalate because authoritative evidence is insufficient or conflicting."

            };

        }

        if (
            result.decision ===
            "REJECT"
        ){

            return {

                allowed:false,

                reason:
                    "Authoritative Reality evidence rejects the disputed path."

            };

        }

        if (
            result.decision ===
            "CONDITIONAL"
        ){

            return {

                allowed:false,

                reason:
                    "Conditional arbitration requires governance acceptance and explicit conditions."

            };

        }

        return {

            allowed:true,

            reason:
                "Authoritative arbitration basis permits progression to governance execution gate."

        };

    }

    requiresFounderVerification(
        result:MysticOSArchitectArbitrationResult
    ){

        return (
            result.decision ===
            "ESCALATE" &&
            !result.founderIntentVerified
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectArbitrationBoundary.ts" `
    -Encoding utf8

Write-Host "[6/8] Create Arbitration Registry"

@"
import type {
    MysticOSArchitectArbitrationResult
} from "./MysticOSArchitectArbitrationResult";

export class MysticOSArchitectArbitrationRegistry {

    private readonly decisions =
        new Map<
            string,
            MysticOSArchitectArbitrationResult
        >();

    register(
        result:MysticOSArchitectArbitrationResult
    ){

        if (
            !result.sealed
        ){

            throw new Error(
                "Only sealed arbitration results may be registered."
            );

        }

        this.decisions.set(
            result.arbitrationId,
            result
        );

        return result;

    }

    getForPair(
        pairId:string
    ){

        return [
            ...this.decisions.values()
        ].filter(
            result =>
                result.pairId ===
                pairId
        );

    }

    getEscalations(
        pairId:string
    ){

        return this.getForPair(
            pairId
        ).filter(
            result =>
                result.decision ===
                "ESCALATE"
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectArbitrationRegistry.ts" `
    -Encoding utf8

Write-Host "[7/8] Create Tests"

@"
import {
    MysticOSArchitectConstitutionalArbitrationEngine
} from "../MysticOSArchitectConstitutionalArbitrationEngine";

import {
    MysticOSArchitectArbitrationBoundary
} from "../MysticOSArchitectArbitrationBoundary";

import {
    MysticOSArchitectArbitrationRegistry
} from "../MysticOSArchitectArbitrationRegistry";

export function MysticOSArchitectConstitutionalArbitrationTest(){

    const engine =
        new MysticOSArchitectConstitutionalArbitrationEngine();

    const boundary =
        new MysticOSArchitectArbitrationBoundary();

    const registry =
        new MysticOSArchitectArbitrationRegistry();

    const founderEvidence = {

        evidenceId:
            "founder-001",

        source:
            "FOUNDER_INTENT" as const,

        statement:
            "Founder requires Constitution-first governance.",

        priority:
            120,

        confidence:
            95,

        immutable:
            true,

        createdAt:
            Date.now(),

        sealed:true

    };

    const request = {

        arbitrationId:
            "arbitration-001",

        pairId:
            "pair-001",

        proposalId:
            "proposal-001",

        dissentReason:
            "Architects disagree about execution strategy.",

        architectAPosition:
            "Proceed with staged execution.",

        architectBPosition:
            "Reject immediate execution.",

        evidenceIds:
            [
                "founder-001"
            ],

        createdAt:
            Date.now(),

        sealed:true

    };

    const founderResult =
        engine.arbitrate(
            request,
            [
                founderEvidence
            ]
        );

    registry.register(
        founderResult
    );

    if (
        founderResult.decision !==
        "ALLOW"
    ){

        throw new Error(
            "Verified Founder Intent should provide the governing direction."
        );

    }

    if (
        !founderResult.founderIntentVerified
    ){

        throw new Error(
            "Founder Intent verification failed."
        );

    }

    const founderGate =
        boundary.canExecute(
            founderResult
        );

    if (
        !founderGate.allowed
    ){

        throw new Error(
            "Verified Founder Intent arbitration should be eligible for governance."
        );

    }

    const realityEvidence = {

        evidenceId:
            "reality-001",

        source:
            "REALITY" as const,

        statement:
            "Previous execution caused verified regression.",

        priority:
            110,

        confidence:
            92,

        immutable:
            false,

        createdAt:
            Date.now(),

        sealed:true

    };

    const realityResult =
        engine.arbitrate(
            {
                ...request,

                arbitrationId:
                    "arbitration-reality",

                evidenceIds:
                    [
                        "reality-001"
                    ]

            },
            [
                realityEvidence
            ]
        );

    if (
        realityResult.decision !==
        "REJECT"
    ){

        throw new Error(
            "Verified Reality failure should reject the disputed path."
        );

    }

    if (
        boundary.canExecute(
            realityResult
        ).allowed
    ){

        throw new Error(
            "Reality rejection must block execution."
        );

    }

    const architectureEvidence = {

        evidenceId:
            "architecture-001",

        source:
            "ARCHITECTURE" as const,

        statement:
            "The proposed architecture is viable with rollback and verification.",

        priority:
            70,

        confidence:
            85,

        immutable:
            false,

        createdAt:
            Date.now(),

        sealed:true

    };

    const conditionalResult =
        engine.arbitrate(
            {
                ...request,

                arbitrationId:
                    "arbitration-conditional",

                evidenceIds:
                    [
                        "architecture-001"
                    ]

            },
            [
                architectureEvidence
            ]
        );

    if (
        conditionalResult.decision !==
        "CONDITIONAL"
    ){

        throw new Error(
            "Architecture-only evidence should produce conditional arbitration."
        );

    }

    if (
        boundary.canExecute(
            conditionalResult
        ).allowed
    ){

        throw new Error(
            "Conditional arbitration must not bypass governance."
        );

    }

    const emptyResult =
        engine.arbitrate(
            {
                ...request,

                arbitrationId:
                    "arbitration-empty",

                evidenceIds:
                    []

            },
            []
        );

    if (
        emptyResult.decision !==
        "ESCALATE"
    ){

        throw new Error(
            "Insufficient evidence must escalate."
        );

    }

    if (
        !boundary.requiresFounderVerification(
            emptyResult
        )
    ){

        throw new Error(
            "Missing authoritative evidence must require Founder verification."
        );

    }

    registry.register(
        realityResult
    );

    registry.register(
        conditionalResult
    );

    registry.register(
        emptyResult
    );

    if (
        registry.getEscalations(
            "pair-001"
        ).length !==
        1
    ){

        throw new Error(
            "Arbitration escalation registry failed."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-048 PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectConstitutionalArbitration.test.ts" `
    -Encoding utf8

Write-Host "[8/8] Build Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-048 TypeScript validation failed."
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-048 Complete."
Write-Host ""