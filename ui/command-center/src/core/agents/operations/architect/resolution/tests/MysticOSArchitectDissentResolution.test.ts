import {
    MysticOSArchitectDissentResolutionEngine
} from "../MysticOSArchitectDissentResolutionEngine";

import {
    MysticOSArchitectConsensusEngine
} from "../MysticOSArchitectConsensusEngine";

import {
    MysticOSArchitectResolutionBoundary
} from "../MysticOSArchitectResolutionBoundary";

import {
    MysticOSArchitectResolutionRegistry
} from "../MysticOSArchitectResolutionRegistry";

import {
    MysticOSArchitectConsensusRegistry
} from "../MysticOSArchitectConsensusRegistry";

export function MysticOSArchitectDissentResolutionTest(){

    const resolver =
        new MysticOSArchitectDissentResolutionEngine();

    const consensusEngine =
        new MysticOSArchitectConsensusEngine();

    const boundary =
        new MysticOSArchitectResolutionBoundary();

    const resolutionRegistry =
        new MysticOSArchitectResolutionRegistry();

    const consensusRegistry =
        new MysticOSArchitectConsensusRegistry();

    const mediumDissent = {

        dissentId:
            "dissent-medium",

        pairId:
            "pair-001",

        propositionId:
            "proposal-001",

        advocateArgumentId:
            "argument-a",

        challengerArgumentId:
            "argument-b",

        severity:
            "MEDIUM" as const,

        conflict:
            "Rollback risk.",

        counterexample:
            "Rollback may be incomplete.",

        evidenceIds:
            [
                "evidence-001"
            ],

        unresolved:true,

        requiresArbitration:false,

        createdAt:
            Date.now(),

        sealed:true

    };

    const resolved =
        resolver.resolve(
            mediumDissent
        );

    resolutionRegistry.register(
        resolved
    );

    if (
        resolved.status !==
        "RESOLVED"
    ){

        throw new Error(
            "Medium dissent should resolve when evidence exists."
        );

    }

    if (
        !boundary.validate(
            resolved
        ).allowed
    ){

        throw new Error(
            "Valid resolution should pass the governance boundary."
        );

    }

    const consensus =
        consensusEngine.form(
            resolved
        );

    if (
        consensus ===
        null
    ){

        throw new Error(
            "Resolved dissent should form consensus."
        );

    }

    consensusRegistry.register(
        consensus
    );

    if (
        !consensus.dissentPreserved
    ){

        throw new Error(
            "Consensus must preserve dissent provenance."
        );

    }

    if (
        consensus.supportingEvidenceIds.length ===
        0
    ){

        throw new Error(
            "Consensus requires evidence provenance."
        );

    }

    const highDissent = {

        ...mediumDissent,

        dissentId:
            "dissent-high",

        severity:
            "HIGH" as const,

        requiresArbitration:true

    };

    const conditional =
        resolver.resolve(
            highDissent
        );

    resolutionRegistry.register(
        conditional
    );

    if (
        conditional.status !==
        "CONDITIONAL"
    ){

        throw new Error(
            "High dissent should create conditional resolution."
        );

    }

    if (
        !conditional.arbitrationRequired
    ){

        throw new Error(
            "High dissent must remain subject to arbitration."
        );

    }

    const criticalDissent = {

        ...mediumDissent,

        dissentId:
            "dissent-critical",

        severity:
            "CRITICAL" as const,

        requiresArbitration:true

    };

    const arbitration =
        resolver.resolve(
            criticalDissent
        );

    resolutionRegistry.register(
        arbitration
    );

    if (
        arbitration.status !==
        "ARBITRATION_REQUIRED"
    ){

        throw new Error(
            "Critical dissent must require arbitration."
        );

    }

    if (
        consensusEngine.form(
            arbitration
        ) !==
        null
    ){

        throw new Error(
            "Critical dissent cannot form autonomous consensus."
        );

    }

    const uncertainDissent = {

        ...mediumDissent,

        dissentId:
            "dissent-uncertain",

        evidenceIds:[]

    };

    const uncertain =
        resolver.resolve(
            uncertainDissent
        );

    resolutionRegistry.register(
        uncertain
    );

    if (
        uncertain.status !==
        "UNCERTAIN"
    ){

        throw new Error(
            "Evidence-free dissent must remain uncertain."
        );

    }

    if (
        consensusEngine.form(
            uncertain
        ) !==
        null
    ){

        throw new Error(
            "Uncertain dissent cannot form consensus."
        );

    }

    if (
        resolutionRegistry
            .getArbitrationRequired(
                "pair-001"
            )
            .length !==
        2
    ){

        throw new Error(
            "Arbitration resolution registry is incorrect."
        );

    }

    if (
        consensusRegistry
            .getForPair(
                "pair-001"
            )
            .length !==
        1
    ){

        throw new Error(
            "Consensus registry is incorrect."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-055 PASS";

}
