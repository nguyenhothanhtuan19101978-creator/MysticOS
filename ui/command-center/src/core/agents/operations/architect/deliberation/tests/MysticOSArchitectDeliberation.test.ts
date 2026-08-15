import {
    MysticOSArchitectDeliberationEngine
} from "../MysticOSArchitectDeliberationEngine";

import {
    MysticOSArchitectConsensusAnalyzer
} from "../MysticOSArchitectConsensusAnalyzer";

import {
    MysticOSArchitectPairDeliberationBoundary
} from "../MysticOSArchitectPairDeliberationBoundary";

export function MysticOSArchitectDeliberationTest(){

    const engine =
        new MysticOSArchitectDeliberationEngine();

    const analyzer =
        new MysticOSArchitectConsensusAnalyzer();

    const boundary =
        new MysticOSArchitectPairDeliberationBoundary();

    const proposalId =
        "proposal-036-001";

    const round =
        engine.createRound(
            proposalId,
            1,
            [
                "architect-A",
                "architect-B"
            ]
        );

    const argumentA = {

        argumentId:
            "argument-A-001",

        proposalId,

        architectId:
            "architect-A",

        round:
            1,

        position:
            "SUPPORT" as const,

        claim:
            "Evolution is supported by repeated operational evidence.",

        reasoning:
            "Observed improvement is consistent across verified snapshots.",

        evidenceIds:[
            "evidence-001",
            "evidence-002"
        ],

        confidence:
            90,

        riskAssessment:
            20,

        createdAt:
            Date.now(),

        sealed:true

    };

    const argumentB = {

        argumentId:
            "argument-B-001",

        proposalId,

        architectId:
            "architect-B",

        round:
            1,

        position:
            "CHALLENGE" as const,

        claim:
            "The evidence is promising but incomplete.",

        reasoning:
            "One operational edge case remains unresolved.",

        evidenceIds:[
            "evidence-003"
        ],

        confidence:
            80,

        riskAssessment:
            35,

        createdAt:
            Date.now(),

        sealed:true

    };

    let updatedRound =
        engine.addArgument(
            round,
            argumentA
        );

    updatedRound =
        engine.addArgument(
            updatedRound,
            argumentB
        );

    updatedRound =
        engine.closeRound(
            updatedRound,
            [
                argumentA,
                argumentB
            ]
        );

    if (
        updatedRound.status !==
        "CLOSED"
    ){

        throw new Error(
            "Deliberation round must close only after both architects respond."
        );

    }

    const dissentOutcome =
        analyzer.analyze(
            proposalId,
            1,
            [
                argumentA,
                argumentB
            ]
        );

    if (
        dissentOutcome.outcome !==
        "DISSENT"
    ){

        throw new Error(
            "Conflicting architect positions must produce DISSENT."
        );

    }

    const dissentBoundary =
        boundary.canProceed(
            dissentOutcome
        );

    if (
        dissentBoundary.proceed
    ){

        throw new Error(
            "Dissent must block autonomous evolution."
        );

    }

    const supportA = {

        ...argumentA,

        argumentId:
            "argument-A-002",

        round:
            2

    };

    const supportB = {

        ...argumentB,

        argumentId:
            "argument-B-002",

        round:
            2,

        position:
            "SUPPORT" as const,

        reasoning:
            "The unresolved edge case has now been verified.",

        evidenceIds:[
            "evidence-004",
            "evidence-005"
        ],

        confidence:
            88

    };

    const consensusOutcome =
        analyzer.analyze(
            proposalId,
            2,
            [
                argumentA,
                argumentB,
                supportA,
                supportB
            ]
        );

    if (
        consensusOutcome.outcome !==
        "CONSENSUS"
    ){

        throw new Error(
            "Two supporting architects in the latest round must produce consensus."
        );

    }

    const consensusBoundary =
        boundary.canProceed(
            consensusOutcome
        );

    if (
        !consensusBoundary.proceed
    ){

        throw new Error(
            "Consensus must permit governance progression."
        );

    }

    if (
        !consensusBoundary.requiresGovernance
    ){

        throw new Error(
            "Consensus must still pass through governance."
        );

    }

    const invalidRound =
        engine.createRound(
            "invalid",
            1,
            [
                "architect-A",
                "architect-A"
            ]
        );

    void invalidRound;

    return
        "MCK-OPERATION-ARCHITECT-036 PASS";

}
