# tools/dev/mck-operation-architect-047-negotiation-consensus.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-047 ==="
Write-Host "Dual Architect Negotiation & Consensus Formation Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/negotiation"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/8] Create Negotiation Position Contract"

@"
export type MysticOSArchitectNegotiationPosition =
    | "ACCEPT"
    | "REJECT"
    | "CONDITIONAL";

export interface MysticOSArchitectNegotiationPositionRecord {

    architectId:string;

    pairId:string;

    proposalId:string;

    position:MysticOSArchitectNegotiationPosition;

    conditions:string[];

    concessions:string[];

    nonNegotiables:string[];

    evidenceIds:string[];

    confidence:number;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectNegotiationPosition.ts" `
    -Encoding utf8

Write-Host "[2/8] Create Negotiation Proposal Contract"

@"
export interface MysticOSArchitectNegotiationProposal {

    negotiationId:string;

    pairId:string;

    proposalId:string;

    initiatingArchitectId:string;

    respondingArchitectId:string;

    offeredConditions:string[];

    requestedConcessions:string[];

    unresolvedIssues:string[];

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectNegotiationProposal.ts" `
    -Encoding utf8

Write-Host "[3/8] Create Consensus Contract"

@"
export type MysticOSArchitectConsensusStatus =
    | "CONSENSUS"
    | "CONDITIONAL_CONSENSUS"
    | "DISSENT"
    | "DEADLOCK";

export interface MysticOSArchitectConsensus {

    consensusId:string;

    pairId:string;

    proposalId:string;

    status:MysticOSArchitectConsensusStatus;

    agreedConditions:string[];

    unresolvedIssues:string[];

    supportingArchitectIds:string[];

    evidenceIds:string[];

    confidence:number;

    governanceRequired:boolean;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectConsensus.ts" `
    -Encoding utf8

Write-Host "[4/8] Create Negotiation Engine"

@"
import type {
    MysticOSArchitectNegotiationPositionRecord
} from "./MysticOSArchitectNegotiationPosition";

import type {
    MysticOSArchitectNegotiationProposal
} from "./MysticOSArchitectNegotiationProposal";

import type {
    MysticOSArchitectConsensus
} from "./MysticOSArchitectConsensus";

export class MysticOSArchitectNegotiationEngine {

    createProposal(
        source:MysticOSArchitectNegotiationPositionRecord,
        target:MysticOSArchitectNegotiationPositionRecord
    ):MysticOSArchitectNegotiationProposal {

        if (
            !source.sealed ||
            !target.sealed
        ){

            throw new Error(
                "Only sealed negotiation positions may negotiate."
            );

        }

        if (
            source.pairId !==
            target.pairId
        ){

            throw new Error(
                "Negotiation requires the same architect pair."
            );

        }

        if (
            source.architectId ===
            target.architectId
        ){

            throw new Error(
                "Negotiation requires two distinct architects."
            );

        }

        return {

            negotiationId:
                source.architectId +
                "-to-" +
                target.architectId +
                "-" +
                Date.now(),

            pairId:
                source.pairId,

            proposalId:
                source.proposalId,

            initiatingArchitectId:
                source.architectId,

            respondingArchitectId:
                target.architectId,

            offeredConditions:
                [
                    ...source.conditions
                ],

            requestedConcessions:
                [
                    ...source.concessions
                ],

            unresolvedIssues:
                [
                    ...source.nonNegotiables,
                    ...target.nonNegotiables
                ],

            createdAt:
                Date.now(),

            sealed:true

        };

    }

    formConsensus(
        a:MysticOSArchitectNegotiationPositionRecord,
        b:MysticOSArchitectNegotiationPositionRecord
    ):MysticOSArchitectConsensus {

        if (
            !a.sealed ||
            !b.sealed
        ){

            throw new Error(
                "Unsealed positions cannot form consensus."
            );

        }

        if (
            a.pairId !==
            b.pairId
        ){

            throw new Error(
                "Consensus requires the same architect pair."
            );

        }

        const unresolved =
            [
                ...a.nonNegotiables,
                ...b.nonNegotiables
            ];

        const conditions =
            [
                ...a.conditions,
                ...b.conditions
            ];

        const evidence =
            [
                ...a.evidenceIds,
                ...b.evidenceIds
            ];

        const confidence =
            (
                a.confidence +
                b.confidence
            ) / 2;

        let status:
            "CONSENSUS"
            | "CONDITIONAL_CONSENSUS"
            | "DISSENT"
            | "DEADLOCK";

        if (
            a.position ===
            "ACCEPT" &&
            b.position ===
            "ACCEPT" &&
            unresolved.length === 0
        ){

            status =
                "CONSENSUS";

        }
        else if (
            unresolved.length === 0 &&
            (
                a.position ===
                "CONDITIONAL" ||
                b.position ===
                "CONDITIONAL"
            )
        ){

            status =
                "CONDITIONAL_CONSENSUS";

        }
        else if (
            a.position ===
            "REJECT" &&
            b.position ===
            "REJECT"
        ){

            status =
                "CONSENSUS";

        }
        else if (
            unresolved.length > 0 &&
            (
                a.position ===
                "REJECT" ||
                b.position ===
                "REJECT"
            )
        ){

            status =
                "DEADLOCK";

        }
        else {

            status =
                "DISSENT";

        }

        return {

            consensusId:
                a.proposalId +
                "-consensus-" +
                Date.now(),

            pairId:
                a.pairId,

            proposalId:
                a.proposalId,

            status,

            agreedConditions:
                conditions,

            unresolvedIssues:
                unresolved,

            supportingArchitectIds:
                [
                    a.architectId,
                    b.architectId
                ],

            evidenceIds:
                evidence,

            confidence,

            governanceRequired:
                status !==
                "CONSENSUS",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectNegotiationEngine.ts" `
    -Encoding utf8

Write-Host "[5/8] Create Consensus Boundary"

@"
import type {
    MysticOSArchitectConsensus
} from "./MysticOSArchitectConsensus";

export class MysticOSArchitectConsensusBoundary {

    canAdvance(
        consensus:MysticOSArchitectConsensus
    ){

        if (
            !consensus.sealed
        ){

            return {

                allowed:false,

                reason:
                    "Unsealed consensus cannot advance."

            };

        }

        if (
            consensus.status ===
            "DEADLOCK"
        ){

            return {

                allowed:false,

                reason:
                    "Architect deadlock requires constitutional arbitration."

            };

        }

        if (
            consensus.status ===
            "DISSENT"
        ){

            return {

                allowed:false,

                reason:
                    "Unresolved dissent requires governance review."

            };

        }

        if (
            consensus.status ===
            "CONDITIONAL_CONSENSUS"
        ){

            return {

                allowed:false,

                reason:
                    "Conditional consensus requires explicit governance acceptance."

            };

        }

        return {

            allowed:true,

            reason:
                "Architects reached direct consensus."

        };

    }

    requiresArbitration(
        consensus:MysticOSArchitectConsensus
    ){

        return (
            consensus.status ===
            "DISSENT" ||
            consensus.status ===
            "DEADLOCK"
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectConsensusBoundary.ts" `
    -Encoding utf8

Write-Host "[6/8] Create Negotiation Registry"

@"
import type {
    MysticOSArchitectNegotiationProposal
} from "./MysticOSArchitectNegotiationProposal";

import type {
    MysticOSArchitectConsensus
} from "./MysticOSArchitectConsensus";

export class MysticOSArchitectNegotiationRegistry {

    private readonly negotiations =
        new Map<
            string,
            MysticOSArchitectNegotiationProposal
        >();

    private readonly consensus =
        new Map<
            string,
            MysticOSArchitectConsensus
        >();

    registerNegotiation(
        negotiation:MysticOSArchitectNegotiationProposal
    ){

        if (
            !negotiation.sealed
        ){

            throw new Error(
                "Only sealed negotiations may be registered."
            );

        }

        this.negotiations.set(
            negotiation.negotiationId,
            negotiation
        );

        return negotiation;

    }

    registerConsensus(
        result:MysticOSArchitectConsensus
    ){

        if (
            !result.sealed
        ){

            throw new Error(
                "Only sealed consensus may be registered."
            );

        }

        this.consensus.set(
            result.consensusId,
            result
        );

        return result;

    }

    getForPair(
        pairId:string
    ){

        return [
            ...this.consensus.values()
        ].filter(
            result =>
                result.pairId ===
                pairId
        );

    }

    getDeadlocks(
        pairId:string
    ){

        return this.getForPair(
            pairId
        ).filter(
            result =>
                result.status ===
                "DEADLOCK"
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectNegotiationRegistry.ts" `
    -Encoding utf8

Write-Host "[7/8] Create Tests"

@"
import {
    MysticOSArchitectNegotiationEngine
} from "../MysticOSArchitectNegotiationEngine";

import {
    MysticOSArchitectConsensusBoundary
} from "../MysticOSArchitectConsensusBoundary";

import {
    MysticOSArchitectNegotiationRegistry
} from "../MysticOSArchitectNegotiationRegistry";

export function MysticOSArchitectNegotiationConsensusTest(){

    const engine =
        new MysticOSArchitectNegotiationEngine();

    const boundary =
        new MysticOSArchitectConsensusBoundary();

    const registry =
        new MysticOSArchitectNegotiationRegistry();

    const architectA = {

        architectId:
            "architect-A",

        pairId:
            "pair-001",

        proposalId:
            "proposal-001",

        position:
            "CONDITIONAL" as const,

        conditions:
            [
                "Require runtime verification."
            ],

        concessions:
            [
                "Accept limited rollout."
            ],

        nonNegotiables:
            [],

        evidenceIds:
            [
                "evidence-A"
            ],

        confidence:
            90,

        createdAt:
            Date.now(),

        sealed:true

    };

    const architectB = {

        architectId:
            "architect-B",

        pairId:
            "pair-001",

        proposalId:
            "proposal-001",

        position:
            "CONDITIONAL" as const,

        conditions:
            [
                "Require rollback capability."
            ],

        concessions:
            [
                "Accept staged execution."
            ],

        nonNegotiables:
            [],

        evidenceIds:
            [
                "evidence-B"
            ],

        confidence:
            88,

        createdAt:
            Date.now(),

        sealed:true

    };

    const negotiation =
        engine.createProposal(
            architectA,
            architectB
        );

    if (
        !negotiation.sealed
    ){

        throw new Error(
            "Negotiation proposal must be sealed."
        );

    }

    registry.registerNegotiation(
        negotiation
    );

    const consensus =
        engine.formConsensus(
            architectA,
            architectB
        );

    registry.registerConsensus(
        consensus
    );

    if (
        consensus.status !==
        "CONDITIONAL_CONSENSUS"
    ){

        throw new Error(
            "Compatible conditions should produce conditional consensus."
        );

    }

    if (
        consensus.agreedConditions.length !==
        2
    ){

        throw new Error(
            "Consensus must preserve both architect conditions."
        );

    }

    const blocked =
        boundary.canAdvance(
            consensus
        );

    if (
        blocked.allowed
    ){

        throw new Error(
            "Conditional consensus must not bypass governance."
        );

    }

    const acceptA = {

        ...architectA,

        position:
            "ACCEPT" as const,

        conditions:[],

        concessions:[],

        nonNegotiables:[]

    };

    const acceptB = {

        ...architectB,

        position:
            "ACCEPT" as const,

        conditions:[],

        concessions:[],

        nonNegotiables:[]

    };

    const directConsensus =
        engine.formConsensus(
            acceptA,
            acceptB
        );

    if (
        directConsensus.status !==
        "CONSENSUS"
    ){

        throw new Error(
            "Two compatible unconditional accepts must reach consensus."
        );

    }

    const allowed =
        boundary.canAdvance(
            directConsensus
        );

    if (
        !allowed.allowed
    ){

        throw new Error(
            "Direct consensus should be eligible to advance."
        );

    }

    const rejectA = {

        ...architectA,

        position:
            "REJECT" as const,

        nonNegotiables:
            [
                "Architecture boundary cannot be crossed."
            ]

    };

    const rejectB = {

        ...architectB,

        position:
            "ACCEPT" as const,

        nonNegotiables:
            []

    };

    const deadlock =
        engine.formConsensus(
            rejectA,
            rejectB
        );

    if (
        deadlock.status !==
        "DEADLOCK"
    ){

        throw new Error(
            "Unresolved rejection must produce deadlock."
        );

    }

    if (
        !boundary.requiresArbitration(
            deadlock
        )
    ){

        throw new Error(
            "Deadlock must require constitutional arbitration."
        );

    }

    if (
        registry.getDeadlocks(
            "pair-001"
        ).length !==
        0
    ){

        throw new Error(
            "Unregistered deadlock must not appear in registry."
        );

    }

    registry.registerConsensus(
        deadlock
    );

    if (
        registry.getDeadlocks(
            "pair-001"
        ).length !==
        1
    ){

        throw new Error(
            "Registered deadlock must be retrievable."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-047 PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectNegotiationConsensus.test.ts" `
    -Encoding utf8

Write-Host "[8/8] Build Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-047 TypeScript validation failed."
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-047 Complete."
Write-Host ""