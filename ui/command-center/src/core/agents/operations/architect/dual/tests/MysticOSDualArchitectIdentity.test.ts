import {
    MysticOSDualArchitectFactory
} from "../MysticOSDualArchitectFactory";

import {
    MysticOSArchitectRoleBoundary
} from "../MysticOSArchitectRoleBoundary";

import {
    MysticOSArchitectIdentityRegistry
} from "../MysticOSArchitectIdentityRegistry";

export function MysticOSDualArchitectIdentityTest(){

    const factory =
        new MysticOSDualArchitectFactory();

    const registry =
        new MysticOSArchitectIdentityRegistry();

    const boundary =
        new MysticOSArchitectRoleBoundary();

    const pair =
        factory.create(
            "architect-pair-001"
        );

    registry.register(
        pair
    );

    if (
        pair.proposer.role !==
        "PROPOSER"
    ){

        throw new Error(
            "Architect A must be PROPOSER."
        );

    }

    if (
        pair.challenger.role !==
        "CHALLENGER"
    ){

        throw new Error(
            "Architect B must be CHALLENGER."
        );

    }

    if (
        pair.proposer.architectId ===
        pair.challenger.architectId
    ){

        throw new Error(
            "Architect identities must be distinct."
        );

    }

    if (
        !pair.independent
    ){

        throw new Error(
            "Architect pair must preserve independent reasoning."
        );

    }

    if (
        !boundary.canPerform(
            "PROPOSER",
            "PROPOSE"
        )
    ){

        throw new Error(
            "Proposer must be allowed to propose."
        );

    }

    if (
        boundary.canPerform(
            "PROPOSER",
            "CHALLENGE"
        )
    ){

        throw new Error(
            "Proposer must not own challenger authority."
        );

    }

    if (
        !boundary.canPerform(
            "CHALLENGER",
            "CHALLENGE"
        )
    ){

        throw new Error(
            "Challenger must be allowed to challenge."
        );

    }

    if (
        boundary.canPerform(
            "CHALLENGER",
            "PROPOSE"
        )
    ){

        throw new Error(
            "Challenger must not own proposer authority."
        );

    }

    const registered =
        registry.get(
            "architect-pair-001"
        );

    if (
        !registered
    ){

        throw new Error(
            "Architect pair must be registered."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-022 PASS";

}
