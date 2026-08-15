# tools/dev/mck-operation-architect-034-capability-evolution.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-034 ==="
Write-Host "Architect Capability Evolution Engine"
Write-Host ""

$root = "src/core/agents/operations/architect/capability-evolution"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/7] Create Capability Version Contract"

@"
export type MysticOSCapabilityVersionStatus =
    | "CANARY"
    | "ACTIVE"
    | "ROLLED_BACK"
    | "RETIRED";

export interface MysticOSArchitectCapabilityVersion {

    versionId:string;

    architectId:string;

    pairId:string;

    capabilityId:string;

    version:number;

    parentVersionId:string | null;

    behavior:string;

    sourceProposalId:string;

    status:MysticOSCapabilityVersionStatus;

    createdAt:number;

    activatedAt:number | null;

    retiredAt:number | null;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectCapabilityVersion.ts" `
    -Encoding utf8

Write-Host "[2/7] Create Evolution Execution Contract"

@"
export interface MysticOSArchitectCapabilityEvolutionExecution {

    executionId:string;

    proposalId:string;

    architectId:string;

    pairId:string;

    capabilityId:string;

    previousVersionId:string | null;

    newVersionId:string;

    stage:
        | "CANARY"
        | "ACTIVE"
        | "ROLLED_BACK";

    status:
        | "PENDING"
        | "APPLIED"
        | "REVERTED";

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectCapabilityEvolutionExecution.ts" `
    -Encoding utf8

Write-Host "[3/7] Create Capability Evolution Engine"

@"
import type {
    MysticOSArchitectEvolutionPlan
} from "../evolution/MysticOSArchitectEvolutionPlanner";

import type {
    MysticOSArchitectCapabilityVersion
} from "./MysticOSArchitectCapabilityVersion";

import type {
    MysticOSArchitectCapabilityEvolutionExecution
} from "./MysticOSArchitectCapabilityEvolutionExecution";

export class MysticOSArchitectCapabilityEvolutionEngine {

    createCanary(
        plan:MysticOSArchitectEvolutionPlan,
        capabilityId:string,
        currentVersion:MysticOSArchitectCapabilityVersion | null
    ):{

        version:MysticOSArchitectCapabilityVersion;

        execution:MysticOSArchitectCapabilityEvolutionExecution;

    }{

        if (
            !plan.sealed
        ){

            throw new Error(
                "Only sealed evolution plans may create capability versions."
            );

        }

        if (
            plan.decision !==
            "ALLOW"
        ){

            throw new Error(
                "Only governance-approved evolution may execute."
            );

        }

        const nextVersion =
            currentVersion
                ? currentVersion.version + 1
                : 1;

        const now =
            Date.now();

        const versionId =
            plan.planId +
            "-capability-v" +
            nextVersion;

        const version:
            MysticOSArchitectCapabilityVersion = {

            versionId,

            architectId:
                plan.architectId,

            pairId:
                plan.pairId,

            capabilityId,

            version:
                nextVersion,

            parentVersionId:
                currentVersion
                    ? currentVersion.versionId
                    : null,

            behavior:
                plan.targetCapability,

            sourceProposalId:
                plan.proposalId,

            status:
                "CANARY",

            createdAt:
                now,

            activatedAt:
                null,

            retiredAt:
                null,

            sealed:true

        };

        const execution:
            MysticOSArchitectCapabilityEvolutionExecution = {

            executionId:
                versionId +
                "-execution",

            proposalId:
                plan.proposalId,

            architectId:
                plan.architectId,

            pairId:
                plan.pairId,

            capabilityId,

            previousVersionId:
                currentVersion
                    ? currentVersion.versionId
                    : null,

            newVersionId:
                versionId,

            stage:
                "CANARY",

            status:
                "APPLIED",

            createdAt:
                now,

            sealed:true

        };

        return {
            version,
            execution
        };

    }

    activate(
        version:MysticOSArchitectCapabilityVersion,
        verificationPassed:boolean
    ):MysticOSArchitectCapabilityVersion {

        if (
            !version.sealed
        ){

            throw new Error(
                "Only sealed capability versions may be activated."
            );

        }

        if (
            version.status !==
            "CANARY"
        ){

            throw new Error(
                "Only canary capability versions may be activated."
            );

        }

        if (
            !verificationPassed
        ){

            throw new Error(
                "Failed verification cannot activate a capability version."
            );

        }

        return {

            ...version,

            status:
                "ACTIVE",

            activatedAt:
                Date.now()

        };

    }

    rollback(
        version:MysticOSArchitectCapabilityVersion
    ):MysticOSArchitectCapabilityVersion {

        if (
            !version.sealed
        ){

            throw new Error(
                "Only sealed capability versions may rollback."
            );

        }

        if (
            version.status ===
            "RETIRED"
        ){

            throw new Error(
                "Retired capability version cannot rollback."
            );

        }

        return {

            ...version,

            status:
                "ROLLED_BACK",

            retiredAt:
                Date.now()

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectCapabilityEvolutionEngine.ts" `
    -Encoding utf8

Write-Host "[4/7] Create Capability Registry"

@"
import type {
    MysticOSArchitectCapabilityVersion
} from "./MysticOSArchitectCapabilityVersion";

export class MysticOSArchitectCapabilityRegistry {

    private readonly versions =
        new Map<
            string,
            MysticOSArchitectCapabilityVersion
        >();

    register(
        version:MysticOSArchitectCapabilityVersion
    ){

        if (
            !version.sealed
        ){

            throw new Error(
                "Only sealed capability versions may be registered."
            );

        }

        this.versions.set(
            version.versionId,
            version
        );

        return version;

    }

    get(
        versionId:string
    ){

        return this.versions.get(
            versionId
        );

    }

    getCapabilityHistory(
        architectId:string,
        capabilityId:string
    ){

        return [
            ...this.versions.values()
        ]
        .filter(
            version =>
                version.architectId ===
                architectId &&
                version.capabilityId ===
                capabilityId
        )
        .sort(
            (
                a,
                b
            ) =>
                a.version -
                b.version
        );

    }

    getActive(
        architectId:string,
        capabilityId:string
    ){

        return [
            ...this.versions.values()
        ]
        .find(
            version =>
                version.architectId ===
                architectId &&
                version.capabilityId ===
                capabilityId &&
                version.status ===
                "ACTIVE"
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectCapabilityRegistry.ts" `
    -Encoding utf8

Write-Host "[5/7] Create Evolution Boundary"

@"
import type {
    MysticOSArchitectCapabilityVersion
} from "./MysticOSArchitectCapabilityVersion";

export interface MysticOSArchitectCapabilityBoundary {

    architectId:string;

    capabilityId:string;

    activeVersionId:string | null;

    canaryVersionId:string | null;

    history:string[];

}

export class MysticOSArchitectCapabilityBoundaryBuilder {

    build(
        architectId:string,
        capabilityId:string,
        versions:MysticOSArchitectCapabilityVersion[]
    ):MysticOSArchitectCapabilityBoundary {

        const owned =
            versions
                .filter(
                    version =>
                        version.architectId ===
                        architectId &&
                        version.capabilityId ===
                        capabilityId
                )
                .sort(
                    (
                        a,
                        b
                    ) =>
                        b.version -
                        a.version
                );

        const active =
            owned.find(
                version =>
                    version.status ===
                    "ACTIVE"
            );

        const canary =
            owned.find(
                version =>
                    version.status ===
                    "CANARY"
            );

        return {

            architectId,

            capabilityId,

            activeVersionId:
                active
                    ? active.versionId
                    : null,

            canaryVersionId:
                canary
                    ? canary.versionId
                    : null,

            history:
                owned.map(
                    version =>
                        version.versionId
                )

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectCapabilityBoundary.ts" `
    -Encoding utf8

Write-Host "[6/7] Create Evolution Tests"

@"
import {
    MysticOSArchitectCapabilityEvolutionEngine
} from "../MysticOSArchitectCapabilityEvolutionEngine";

import {
    MysticOSArchitectCapabilityRegistry
} from "../MysticOSArchitectCapabilityRegistry";

import {
    MysticOSArchitectCapabilityBoundaryBuilder
} from "../MysticOSArchitectCapabilityBoundary";

export function MysticOSArchitectCapabilityEvolutionTest(){

    const engine =
        new MysticOSArchitectCapabilityEvolutionEngine();

    const registry =
        new MysticOSArchitectCapabilityRegistry();

    const boundaryBuilder =
        new MysticOSArchitectCapabilityBoundaryBuilder();

    const plan = {

        planId:
            "plan-001",

        proposalId:
            "proposal-001",

        architectId:
            "architect-A",

        pairId:
            "pair-001",

        scope:
            "REASONING",

        targetCapability:
            "Reasoning uses verified collective memory.",

        decision:
            "ALLOW" as const,

        rolloutStage:
            "CANARY" as const,

        rollbackRequired:
            true,

        createdAt:
            Date.now(),

        sealed:true

    };

    const first =
        engine.createCanary(
            plan,
            "reasoning",
            null
        );

    registry.register(
        first.version
    );

    if (
        first.version.version !==
        1
    ){

        throw new Error(
            "First capability version must be v1."
        );

    }

    if (
        first.version.status !==
        "CANARY"
    ){

        throw new Error(
            "New capability must start as CANARY."
        );

    }

    const active =
        engine.activate(
            first.version,
            true
        );

    registry.register(
        active
    );

    if (
        active.status !==
        "ACTIVE"
    ){

        throw new Error(
            "Verified canary must become ACTIVE."
        );

    }

    const second =
        engine.createCanary(
            plan,
            "reasoning",
            active
        );

    registry.register(
        second.version
    );

    if (
        second.version.version !==
        2
    ){

        throw new Error(
            "Evolution must increment capability version."
        );

    }

    if (
        second.version.parentVersionId !==
        active.versionId
    ){

        throw new Error(
            "New capability must preserve version lineage."
        );

    }

    const rolledBack =
        engine.rollback(
            second.version
        );

    registry.register(
        rolledBack
    );

    if (
        rolledBack.status !==
        "ROLLED_BACK"
    ){

        throw new Error(
            "Failed evolution must support rollback."
        );

    }

    const history =
        registry.getCapabilityHistory(
            "architect-A",
            "reasoning"
        );

    if (
        history.length !==
        3
    ){

        throw new Error(
            "Capability history must preserve all versions."
        );

    }

    const boundary =
        boundaryBuilder.build(

            "architect-A",

            "reasoning",

            history

        );

    if (
        boundary.activeVersionId !==
        active.versionId
    ){

        throw new Error(
            "Active capability boundary must preserve verified version."
        );

    }

    if (
        boundary.canaryVersionId !==
        null
    ){

        throw new Error(
            "Rolled-back version must no longer remain canary."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-034 PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectCapabilityEvolution.test.ts" `
    -Encoding utf8

Write-Host "[7/7] Build Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-034 TypeScript validation failed."
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-034 Complete."
Write-Host ""