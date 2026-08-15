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
