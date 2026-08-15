# tools/dev/mck-operation-architect-038-pair-capability-sync.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-038 ==="
Write-Host "Pair Capability Synchronization"
Write-Host ""

$root = "src/core/agents/operations/architect/pair-sync"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/7] Create Pair Capability State Contract"

@"
export type MysticOSPairCapabilityState =
    | "SYNCHRONIZED"
    | "DIVERGED"
    | "PENDING"
    | "BLOCKED";

export interface MysticOSArchitectPairCapabilityState {

    pairId:string;

    capabilityId:string;

    architectAVersionId:string | null;

    architectBVersionId:string | null;

    sharedVersionId:string | null;

    state:MysticOSPairCapabilityState;

    synchronizedAt:number | null;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectPairCapabilityState.ts" `
    -Encoding utf8

Write-Host "[2/7] Create Synchronization Proposal"

@"
export interface MysticOSArchitectCapabilitySyncProposal {

    proposalId:string;

    pairId:string;

    capabilityId:string;

    sourceVersionId:string;

    targetArchitectId:string;

    sourceArchitectId:string;

    verificationId:string;

    reason:string;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectCapabilitySyncProposal.ts" `
    -Encoding utf8

Write-Host "[3/7] Create Synchronization Engine"

@"
import type {
    MysticOSArchitectPairCapabilityState
} from "./MysticOSArchitectPairCapabilityState";

export class MysticOSArchitectPairCapabilitySyncEngine {

    inspect(
        pairId:string,
        capabilityId:string,
        architectAVersionId:string | null,
        architectBVersionId:string | null
    ):MysticOSArchitectPairCapabilityState {

        if (
            !architectAVersionId ||
            !architectBVersionId
        ){

            return {

                pairId,

                capabilityId,

                architectAVersionId,

                architectBVersionId,

                sharedVersionId:
                    null,

                state:
                    "PENDING",

                synchronizedAt:
                    null,

                sealed:true

            };

        }

        if (
            architectAVersionId ===
            architectBVersionId
        ){

            return {

                pairId,

                capabilityId,

                architectAVersionId,

                architectBVersionId,

                sharedVersionId:
                    architectAVersionId,

                state:
                    "SYNCHRONIZED",

                synchronizedAt:
                    Date.now(),

                sealed:true

            };

        }

        return {

            pairId,

            capabilityId,

            architectAVersionId,

            architectBVersionId,

            sharedVersionId:
                null,

            state:
                "DIVERGED",

            synchronizedAt:
                null,

            sealed:true

        };

    }

    canUseAsSharedCapability(
        state:MysticOSArchitectPairCapabilityState
    ){

        if (
            !state.sealed
        ){

            throw new Error(
                "Unsealed capability state cannot become shared state."
            );

        }

        return {

            allowed:
                state.state ===
                "SYNCHRONIZED",

            reason:
                state.state ===
                "SYNCHRONIZED"
                    ? "Both architects use the same verified capability version."
                    : "Architect capability state is not synchronized."

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectPairCapabilitySyncEngine.ts" `
    -Encoding utf8

Write-Host "[4/7] Create Synchronization Coordinator"

@"
import type {
    MysticOSArchitectPairCapabilityState
} from "./MysticOSArchitectPairCapabilityState";

import type {
    MysticOSArchitectCapabilitySyncProposal
} from "./MysticOSArchitectCapabilitySyncProposal";

export class MysticOSArchitectPairCapabilitySyncCoordinator {

    createProposal(
        state:MysticOSArchitectPairCapabilityState,
        sourceArchitectId:string,
        targetArchitectId:string,
        verificationId:string
    ):MysticOSArchitectCapabilitySyncProposal {

        if (
            state.state !==
            "DIVERGED"
        ){

            throw new Error(
                "Synchronization proposal requires diverged capability state."
            );

        }

        if (
            !state.architectAVersionId &&
            !state.architectBVersionId
        ){

            throw new Error(
                "No capability version exists to synchronize."
            );

        }

        const sourceVersionId =
            sourceArchitectId ===
            "architect-A"
                ? state.architectAVersionId
                : state.architectBVersionId;

        if (
            !sourceVersionId
        ){

            throw new Error(
                "Source architect has no capability version."
            );

        }

        return {

            proposalId:
                state.pairId +
                "-" +
                state.capabilityId +
                "-sync-" +
                Date.now(),

            pairId:
                state.pairId,

            capabilityId:
                state.capabilityId,

            sourceVersionId,

            targetArchitectId,

            sourceArchitectId,

            verificationId,

            reason:
                "Pair capability state must converge on a verified version.",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectPairCapabilitySyncCoordinator.ts" `
    -Encoding utf8

Write-Host "[5/7] Create Shared Capability Registry"

@"
import type {
    MysticOSArchitectPairCapabilityState
} from "./MysticOSArchitectPairCapabilityState";

export class MysticOSArchitectSharedCapabilityRegistry {

    private readonly states =
        new Map<
            string,
            MysticOSArchitectPairCapabilityState
        >();

    private key(
        pairId:string,
        capabilityId:string
    ){

        return (
            pairId +
            "::" +
            capabilityId
        );

    }

    register(
        state:MysticOSArchitectPairCapabilityState
    ){

        if (
            !state.sealed
        ){

            throw new Error(
                "Only sealed pair capability states may be registered."
            );

        }

        this.states.set(
            this.key(
                state.pairId,
                state.capabilityId
            ),
            state
        );

        return state;

    }

    get(
        pairId:string,
        capabilityId:string
    ){

        return this.states.get(
            this.key(
                pairId,
                capabilityId
            )
        );

    }

    getSynchronized(){

        return [
            ...this.states.values()
        ].filter(
            state =>
                state.state ===
                "SYNCHRONIZED"
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectSharedCapabilityRegistry.ts" `
    -Encoding utf8

Write-Host "[6/7] Create Synchronization Boundary"

@"
import type {
    MysticOSArchitectPairCapabilityState
} from "./MysticOSArchitectPairCapabilityState";

export class MysticOSArchitectPairCapabilityBoundary {

    evaluate(
        state:MysticOSArchitectPairCapabilityState
    ){

        if (
            !state.sealed
        ){

            throw new Error(
                "Unsealed pair capability state is invalid."
            );

        }

        switch (
            state.state
        ){

            case "SYNCHRONIZED":

                return {

                    state:
                        state.state,

                    executionAllowed:
                        true,

                    requiresDeliberation:
                        false,

                    reason:
                        "Pair capability is synchronized."

                };

            case "DIVERGED":

                return {

                    state:
                        state.state,

                    executionAllowed:
                        false,

                    requiresDeliberation:
                        true,

                    reason:
                        "Architect capabilities diverged and require pair deliberation."

                };

            case "PENDING":

                return {

                    state:
                        state.state,

                    executionAllowed:
                        false,

                    requiresDeliberation:
                        false,

                    reason:
                        "Pair capability synchronization is incomplete."

                };

            default:

                return {

                    state:
                        state.state,

                    executionAllowed:
                        false,

                    requiresDeliberation:
                        true,

                    reason:
                        "Pair capability is blocked."

                };

        }

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectPairCapabilityBoundary.ts" `
    -Encoding utf8

Write-Host "[7/7] Create Tests"

@"
import {
    MysticOSArchitectPairCapabilitySyncEngine
} from "../MysticOSArchitectPairCapabilitySyncEngine";

import {
    MysticOSArchitectPairCapabilitySyncCoordinator
} from "../MysticOSArchitectPairCapabilitySyncCoordinator";

import {
    MysticOSArchitectSharedCapabilityRegistry
} from "../MysticOSArchitectSharedCapabilityRegistry";

import {
    MysticOSArchitectPairCapabilityBoundary
} from "../MysticOSArchitectPairCapabilityBoundary";

export function MysticOSArchitectPairCapabilitySyncTest(){

    const engine =
        new MysticOSArchitectPairCapabilitySyncEngine();

    const coordinator =
        new MysticOSArchitectPairCapabilitySyncCoordinator();

    const registry =
        new MysticOSArchitectSharedCapabilityRegistry();

    const boundary =
        new MysticOSArchitectPairCapabilityBoundary();

    const synchronized =
        engine.inspect(

            "pair-001",

            "route-reasoning",

            "capability-v5",

            "capability-v5"

        );

    registry.register(
        synchronized
    );

    if (
        synchronized.state !==
        "SYNCHRONIZED"
    ){

        throw new Error(
            "Equal verified versions must synchronize."
        );

    }

    if (
        synchronized.sharedVersionId !==
        "capability-v5"
    ){

        throw new Error(
            "Shared capability must point to common version."
        );

    }

    const allowed =
        boundary.evaluate(
            synchronized
        );

    if (
        !allowed.executionAllowed
    ){

        throw new Error(
            "Synchronized pair capability must be executable."
        );

    }

    const diverged =
        engine.inspect(

            "pair-001",

            "route-reasoning",

            "capability-v6",

            "capability-v5"

        );

    registry.register(
        diverged
    );

    if (
        diverged.state !==
        "DIVERGED"
    ){

        throw new Error(
            "Different architect versions must produce DIVERGED."
        );

    }

    const blocked =
        boundary.evaluate(
            diverged
        );

    if (
        blocked.executionAllowed
    ){

        throw new Error(
            "Diverged capability must not execute as shared state."
        );

    }

    if (
        !blocked.requiresDeliberation
    ){

        throw new Error(
            "Divergence must trigger pair deliberation."
        );

    }

    const syncProposal =
        coordinator.createProposal(

            diverged,

            "architect-A",

            "architect-B",

            "verification-v6"

        );

    if (
        syncProposal.sourceVersionId !==
        "capability-v6"
    ){

        throw new Error(
            "Synchronization proposal must use the selected source version."
        );

    }

    if (
        syncProposal.targetArchitectId !==
        "architect-B"
    ){

        throw new Error(
            "Synchronization target must be the opposing architect."
        );

    }

    const pending =
        engine.inspect(

            "pair-001",

            "route-reasoning",

            "capability-v6",

            null

        );

    if (
        pending.state !==
        "PENDING"
    ){

        throw new Error(
            "Missing capability version must remain pending."
        );

    }

    const pendingBoundary =
        boundary.evaluate(
            pending
        );

    if (
        pendingBoundary.executionAllowed
    ){

        throw new Error(
            "Pending synchronization must not execute."
        );

    }

    if (
        registry.getSynchronized().length !==
        1
    ){

        throw new Error(
            "Registry must retain only synchronized shared capabilities."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-038 PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectPairCapabilitySync.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-038 TypeScript validation failed."
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-038 Complete."
Write-Host ""