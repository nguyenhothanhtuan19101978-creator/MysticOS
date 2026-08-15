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
