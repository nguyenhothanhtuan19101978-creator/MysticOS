import {
    MysticOSArchitectAdversarialReasoningEngine
} from "../MysticOSArchitectAdversarialReasoningEngine";

import {
    MysticOSArchitectDissentBoundary
} from "../MysticOSArchitectDissentBoundary";

import {
    MysticOSArchitectDissentRegistry
} from "../MysticOSArchitectDissentRegistry";

import {
    MysticOSArchitectAdversarialSummaryAdapter
} from "../MysticOSArchitectAdversarialSummaryAdapter";

export function MysticOSArchitectAdversarialReasoningTest(){

    const engine =
        new MysticOSArchitectAdversarialReasoningEngine();

    const boundary =
        new MysticOSArchitectDissentBoundary();

    const registry =
        new MysticOSArchitectDissentRegistry();

    const advocate = {

        argumentId:
            "argument-a-001",

        pairId:
            "pair-001",

        architectId:
            "architect-a",

        role:
            "ADVOCATE" as const,

        proposition:
            "Use staged operational rollout.",

        supportingEvidenceIds:
            [
                "evidence-001",
                "evidence-002"
            ],

        assumptions:
            [
                "rollback-capability-exists"
            ],

        risks:[],

        confidence:
            88,

        createdAt:
            Date.now(),

        sealed:true

    };

    const challenger = {

        argumentId:
            "argument-b-001",

        pairId:
            "pair-001",

        architectId:
            "architect-b",

        role:
            "CHALLENGER" as const,

        proposition:
            "The staged rollout may fail if rollback capability is incomplete.",

        supportingEvidenceIds:
            [
                "evidence-003"
            ],

        assumptions:[],

        risks:
            [
                "rollback-capability-exists",
                "insufficient-observability",
                "unknown-runtime-load"
            ],

        confidence:
            91,

        createdAt:
            Date.now(),

        sealed:true

    };

    const dissent =
        engine.analyze(
            advocate,
            challenger,
            "proposal-001"
        );

    registry.register(
        dissent
    );

    if (
        dissent.severity !==
        "CRITICAL"
    ){

        throw new Error(
            "Three material challenger risks should produce CRITICAL dissent."
        );

    }

    if (
        !dissent.requiresArbitration
    ){

        throw new Error(
            "Critical dissent must require arbitration."
        );

    }

    if (
        !dissent.unresolved
    ){

        throw new Error(
            "Critical dissent must remain unresolved."
        );

    }

    if (
        !boundary.validate(
            dissent
        ).allowed
    ){

        throw new Error(
            "Valid dissent must enter governance."
        );

    }

    if (
        boundary.canAutoResolve(
            dissent
        )
    ){

        throw new Error(
            "Critical dissent cannot be auto-resolved."
        );

    }

    const summaryAdapter =
        new MysticOSArchitectAdversarialSummaryAdapter();

    const summary =
        summaryAdapter.summarize(
            "pair-001",
            registry.getForPair(
                "pair-001"
            )
        );

    if (
        summary.totalDissents !==
        1
    ){

        throw new Error(
            "Dissent count is incorrect."
        );

    }

    if (
        summary.critical !==
        1
    ){

        throw new Error(
            "Critical dissent count is incorrect."
        );

    }

    if (
        summary.arbitrationRequired !==
        1
    ){

        throw new Error(
            "Arbitration count is incorrect."
        );

    }

    if (
        !summary.requiresConstitutionalReview
    ){

        throw new Error(
            "Critical dissent must require constitutional review."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-054 PASS";

}
