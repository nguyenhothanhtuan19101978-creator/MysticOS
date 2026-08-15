# tools/dev/mck-operation-architect-027-conflict-dissent.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-027 ==="
Write-Host "Conflict & Dissent Resolution Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/conflict"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/7] Create Conflict Contract"

@"
export type MysticOSConflictType =
    | "EVIDENCE"
    | "ASSUMPTION"
    | "CAUSALITY"
    | "RISK"
    | "STRATEGY"
    | "OUTCOME";

export type MysticOSConflictSeverity =
    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "CRITICAL";

export type MysticOSDissentStatus =
    | "OPEN"
    | "ACKNOWLEDGED"
    | "RESOLVED"
    | "ESCALATED";

export interface MysticOSArchitectConflict {

    conflictId:string;

    pairId:string;

    architectA:string;

    architectB:string;

    type:MysticOSConflictType;

    severity:MysticOSConflictSeverity;

    subject:string;

    positionA:string;

    positionB:string;

    evidenceIds:string[];

    status:MysticOSDissentStatus;

    resolution?:string;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectConflict.ts" `
    -Encoding utf8

Write-Host "[2/7] Create Conflict Detector"

@"
import type {
    MysticOSArchitectConflict,
    MysticOSConflictSeverity,
    MysticOSConflictType
} from "./MysticOSArchitectConflict";

export class MysticOSArchitectConflictDetector {

    detect(
        pairId:string,
        architectA:string,
        architectB:string,
        type:MysticOSConflictType,
        subject:string,
        positionA:string,
        positionB:string,
        evidenceIds:string[],
        severity:MysticOSConflictSeverity
    ):MysticOSArchitectConflict {

        if (
            architectA ===
            architectB
        ){

            throw new Error(
                "A conflict requires two distinct architects."
            );

        }

        if (
            positionA.trim() ===
            positionB.trim()
        ){

            throw new Error(
                "Identical positions cannot form a conflict."
            );

        }

        return {

            conflictId:
                pairId +
                "-conflict-" +
                Date.now(),

            pairId,

            architectA,

            architectB,

            type,

            severity,

            subject,

            positionA,

            positionB,

            evidenceIds:[
                ...evidenceIds
            ],

            status:
                "OPEN",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectConflictDetector.ts" `
    -Encoding utf8

Write-Host "[3/7] Create Dissent Record"

@"
import type {
    MysticOSArchitectConflict
} from "./MysticOSArchitectConflict";

export interface MysticOSDissentRecord {

    dissentId:string;

    conflictId:string;

    pairId:string;

    dissentingArchitect:string;

    opposingArchitect:string;

    reason:string;

    evidenceIds:string[];

    strength:number;

    acknowledged:boolean;

    createdAt:number;

    sealed:boolean;

}

export class MysticOSDissentRecordFactory {

    create(
        conflict:MysticOSArchitectConflict,
        dissentingArchitect:string,
        reason:string,
        evidenceIds:string[],
        strength:number
    ):MysticOSDissentRecord {

        if (
            dissentingArchitect !==
                conflict.architectA &&
            dissentingArchitect !==
                conflict.architectB
        ){

            throw new Error(
                "Dissenting architect must belong to the conflict."
            );

        }

        const opposingArchitect =
            dissentingArchitect ===
                conflict.architectA
                    ? conflict.architectB
                    : conflict.architectA;

        return {

            dissentId:
                conflict.conflictId +
                "-dissent-" +
                Date.now(),

            conflictId:
                conflict.conflictId,

            pairId:
                conflict.pairId,

            dissentingArchitect,

            opposingArchitect,

            reason,

            evidenceIds:[
                ...evidenceIds
            ],

            strength:
                Math.max(
                    0,
                    Math.min(
                        100,
                        strength
                    )
                ),

            acknowledged:false,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSDissentRecord.ts" `
    -Encoding utf8

Write-Host "[4/7] Create Conflict Resolution Engine"

@"
import type {
    MysticOSArchitectConflict
} from "./MysticOSArchitectConflict";

import type {
    MysticOSDissentRecord
} from "./MysticOSDissentRecord";

export class MysticOSConflictResolutionEngine {

    acknowledge(
        conflict:MysticOSArchitectConflict
    ):MysticOSArchitectConflict {

        if (
            conflict.status ===
            "RESOLVED"
        ){

            throw new Error(
                "A resolved conflict cannot be acknowledged again."
            );

        }

        return {

            ...conflict,

            status:
                "ACKNOWLEDGED"

        };

    }

    resolve(
        conflict:MysticOSArchitectConflict,
        resolution:string
    ):MysticOSArchitectConflict {

        if (
            !resolution.trim()
        ){

            throw new Error(
                "Conflict resolution cannot be empty."
            );

        }

        return {

            ...conflict,

            status:
                "RESOLVED",

            resolution

        };

    }

    escalate(
        conflict:MysticOSArchitectConflict
    ):MysticOSArchitectConflict {

        return {

            ...conflict,

            status:
                "ESCALATED"

        };

    }

    preserveDissent(
        conflict:MysticOSArchitectConflict,
        dissent:MysticOSDissentRecord
    ){

        if (
            dissent.conflictId !==
            conflict.conflictId
        ){

            throw new Error(
                "Dissent must belong to the conflict."
            );

        }

        return {

            conflictId:
                conflict.conflictId,

            dissentId:
                dissent.dissentId,

            preserved:
                true,

            consensusForced:
                false,

            createdAt:
                Date.now()

        };

    }

}
"@ | Out-File `
    "$root/MysticOSConflictResolutionEngine.ts" `
    -Encoding utf8

Write-Host "[5/7] Create Governance Conflict Evidence"

@"
import type {
    MysticOSArchitectConflict
} from "./MysticOSArchitectConflict";

import type {
    MysticOSDissentRecord
} from "./MysticOSDissentRecord";

export interface MysticOSConflictGovernanceEvidence {

    conflictId:string;

    pairId:string;

    status:string;

    severity:string;

    dissentPresent:boolean;

    resolutionPresent:boolean;

    evidenceIds:string[];

    sealed:boolean;

    generatedAt:number;

}

export class MysticOSConflictGovernanceEvidenceFactory {

    create(
        conflict:MysticOSArchitectConflict,
        dissents:MysticOSDissentRecord[]
    ):MysticOSConflictGovernanceEvidence {

        return {

            conflictId:
                conflict.conflictId,

            pairId:
                conflict.pairId,

            status:
                conflict.status,

            severity:
                conflict.severity,

            dissentPresent:
                dissents.length > 0,

            resolutionPresent:
                !!conflict.resolution,

            evidenceIds:[
                ...new Set(
                    [
                        ...conflict.evidenceIds,
                        ...dissents.flatMap(
                            dissent =>
                                dissent.evidenceIds
                        )
                    ]
                )
            ],

            sealed:true,

            generatedAt:
                Date.now()

        };

    }

}
"@ | Out-File `
    "$root/MysticOSConflictGovernanceEvidence.ts" `
    -Encoding utf8

Write-Host "[6/7] Create Conflict Registry"

@"
import type {
    MysticOSArchitectConflict
} from "./MysticOSArchitectConflict";

import type {
    MysticOSDissentRecord
} from "./MysticOSDissentRecord";

export class MysticOSArchitectConflictRegistry {

    private readonly conflicts =
        new Map<
            string,
            MysticOSArchitectConflict
        >();

    private readonly dissents =
        new Map<
            string,
            MysticOSDissentRecord
        >();

    registerConflict(
        conflict:MysticOSArchitectConflict
    ){

        if (
            !conflict.sealed
        ){

            throw new Error(
                "Only sealed conflicts may be registered."
            );

        }

        this.conflicts.set(
            conflict.conflictId,
            conflict
        );

        return conflict;

    }

    registerDissent(
        dissent:MysticOSDissentRecord
    ){

        if (
            !dissent.sealed
        ){

            throw new Error(
                "Only sealed dissent records may be registered."
            );

        }

        this.dissents.set(
            dissent.dissentId,
            dissent
        );

        return dissent;

    }

    getConflict(
        conflictId:string
    ){

        return this.conflicts.get(
            conflictId
        );

    }

    getDissent(
        dissentId:string
    ){

        return this.dissents.get(
            dissentId
        );

    }

    getPairConflicts(
        pairId:string
    ){

        return [
            ...this.conflicts.values()
        ].filter(
            conflict =>
                conflict.pairId ===
                pairId
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectConflictRegistry.ts" `
    -Encoding utf8

Write-Host "[7/7] Create Tests"

@"
import {
    MysticOSArchitectConflictDetector
} from "../MysticOSArchitectConflictDetector";

import {
    MysticOSDissentRecordFactory
} from "../MysticOSDissentRecord";

import {
    MysticOSConflictResolutionEngine
} from "../MysticOSConflictResolutionEngine";

import {
    MysticOSConflictGovernanceEvidenceFactory
} from "../MysticOSConflictGovernanceEvidence";

import {
    MysticOSArchitectConflictRegistry
} from "../MysticOSArchitectConflictRegistry";

export function MysticOSArchitectConflictDissentTest(){

    const detector =
        new MysticOSArchitectConflictDetector();

    const dissentFactory =
        new MysticOSDissentRecordFactory();

    const engine =
        new MysticOSConflictResolutionEngine();

    const evidenceFactory =
        new MysticOSConflictGovernanceEvidenceFactory();

    const registry =
        new MysticOSArchitectConflictRegistry();

    const conflict =
        detector.detect(

            "pair-001",

            "architect-A",

            "architect-B",

            "STRATEGY",

            "Capacity redistribution timing",

            "Redistribute capacity immediately.",

            "Delay redistribution until more evidence exists.",

            [
                "evidence-001",
                "evidence-002"
            ],

            "HIGH"

        );

    registry.registerConflict(
        conflict
    );

    const dissent =
        dissentFactory.create(

            conflict,

            "architect-B",

            "The available evidence does not establish that the demand increase is persistent.",

            [
                "evidence-002"
            ],

            84

        );

    registry.registerDissent(
        dissent
    );

    const acknowledged =
        engine.acknowledge(
            conflict
        );

    if (
        acknowledged.status !==
        "ACKNOWLEDGED"
    ){

        throw new Error(
            "Conflict must be explicitly acknowledged."
        );

    }

    const preserved =
        engine.preserveDissent(
            acknowledged,
            dissent
        );

    if (
        !preserved.preserved
    ){

        throw new Error(
            "Dissent must be preserved."
        );

    }

    if (
        preserved.consensusForced
    ){

        throw new Error(
            "The system must never force consensus."
        );

    }

    const escalated =
        engine.escalate(
            acknowledged
        );

    if (
        escalated.status !==
        "ESCALATED"
    ){

        throw new Error(
            "Unresolved conflict must be capable of escalation."
        );

    }

    const governanceEvidence =
        evidenceFactory.create(
            escalated,
            [dissent]
        );

    if (
        !governanceEvidence.sealed
    ){

        throw new Error(
            "Conflict governance evidence must be sealed."
        );

    }

    if (
        !governanceEvidence.dissentPresent
    ){

        throw new Error(
            "Governance evidence must preserve dissent."
        );

    }

    if (
        governanceEvidence.evidenceIds.length !==
        2
    ){

        throw new Error(
            "Conflict evidence must be deduplicated and preserved."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-027 PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectConflictDissent.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-027 TypeScript validation failed."
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-027 Complete."
Write-Host ""