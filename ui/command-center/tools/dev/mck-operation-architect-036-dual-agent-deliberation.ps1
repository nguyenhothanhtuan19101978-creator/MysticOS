# tools/dev/mck-operation-architect-036-dual-agent-deliberation.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-036 ==="
Write-Host "Dual-Agent Evolution Deliberation"
Write-Host ""

$root = "src/core/agents/operations/architect/deliberation"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/8] Create Deliberation Contract"

@"
export type MysticOSDeliberationPosition =
    | "SUPPORT"
    | "CHALLENGE"
    | "ABSTAIN";

export interface MysticOSArchitectDeliberationArgument {

    argumentId:string;

    proposalId:string;

    architectId:string;

    round:number;

    position:MysticOSDeliberationPosition;

    claim:string;

    reasoning:string;

    evidenceIds:string[];

    confidence:number;

    riskAssessment:number;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectDeliberationArgument.ts" `
    -Encoding utf8

Write-Host "[2/8] Create Deliberation Round"

@"
export type MysticOSDeliberationRoundStatus =
    | "OPEN"
    | "CLOSED";

export interface MysticOSArchitectDeliberationRound {

    roundId:string;

    proposalId:string;

    round:number;

    participants:string[];

    arguments:string[];

    status:MysticOSDeliberationRoundStatus;

    createdAt:number;

    closedAt:number | null;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectDeliberationRound.ts" `
    -Encoding utf8

Write-Host "[3/8] Create Deliberation Engine"

@"
import type {
    MysticOSArchitectDeliberationArgument
} from "./MysticOSArchitectDeliberationArgument";

import type {
    MysticOSArchitectDeliberationRound
} from "./MysticOSArchitectDeliberationRound";

export class MysticOSArchitectDeliberationEngine {

    createRound(
        proposalId:string,
        round:number,
        participants:string[]
    ):MysticOSArchitectDeliberationRound {

        if (
            participants.length !==
            2
        ){

            throw new Error(
                "Dual-agent deliberation requires exactly two architects."
            );

        }

        if (
            participants[0] ===
            participants[1]
        ){

            throw new Error(
                "Deliberation participants must be distinct."
            );

        }

        return {

            roundId:
                proposalId +
                "-round-" +
                round,

            proposalId,

            round,

            participants,

            arguments:[],

            status:
                "OPEN",

            createdAt:
                Date.now(),

            closedAt:
                null,

            sealed:false

        };

    }

    addArgument(
        round:MysticOSArchitectDeliberationRound,
        argument:MysticOSArchitectDeliberationArgument
    ){

        if (
            round.status !==
            "OPEN"
        ){

            throw new Error(
                "Closed deliberation round cannot accept arguments."
            );

        }

        if (
            !round.participants.includes(
                argument.architectId
            )
        ){

            throw new Error(
                "Only registered participants may contribute arguments."
            );

        }

        if (
            argument.proposalId !==
            round.proposalId
        ){

            throw new Error(
                "Argument belongs to a different proposal."
            );

        }

        return {

            ...round,

            arguments:[
                ...round.arguments,
                argument.argumentId
            ]

        };

    }

    closeRound(
        round:MysticOSArchitectDeliberationRound,
        argumentsForRound:MysticOSArchitectDeliberationArgument[]
    ){

        const participantIds =
            new Set(
                argumentsForRound.map(
                    argument =>
                        argument.architectId
                )
            );

        for (
            const participant
            of round.participants
        ){

            if (
                !participantIds.has(
                    participant
                )
            ){

                throw new Error(
                    "Every deliberation participant must submit an argument."
                );

            }

        }

        return {

            ...round,

            status:
                "CLOSED",

            closedAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectDeliberationEngine.ts" `
    -Encoding utf8

Write-Host "[4/8] Create Deliberation Outcome"

@"
export type MysticOSDeliberationOutcome =
    | "CONSENSUS"
    | "QUALIFIED_CONSENSUS"
    | "DISSENT"
    | "INCONCLUSIVE";

export interface MysticOSArchitectDeliberationOutcome {

    proposalId:string;

    outcome:MysticOSDeliberationOutcome;

    rounds:number;

    supportingArchitects:string[];

    challengingArchitects:string[];

    unresolvedObjections:string[];

    consensusConfidence:number;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectDeliberationOutcome.ts" `
    -Encoding utf8

Write-Host "[5/8] Create Consensus Analyzer"

@"
import type {
    MysticOSArchitectDeliberationArgument
} from "./MysticOSArchitectDeliberationArgument";

import type {
    MysticOSArchitectDeliberationOutcome
} from "./MysticOSArchitectDeliberationOutcome";

export class MysticOSArchitectConsensusAnalyzer {

    analyze(
        proposalId:string,
        rounds:number,
        argumentsForProposal:MysticOSArchitectDeliberationArgument[]
    ):MysticOSArchitectDeliberationOutcome {

        const proposalArguments =
            argumentsForProposal.filter(
                argument =>
                    argument.proposalId ===
                    proposalId
            );

        const supporting =
            proposalArguments.filter(
                argument =>
                    argument.position ===
                    "SUPPORT"
            );

        const challenging =
            proposalArguments.filter(
                argument =>
                    argument.position ===
                    "CHALLENGE"
            );

        const supportingArchitects =
            [
                ...new Set(
                    supporting.map(
                        argument =>
                            argument.architectId
                    )
                )
            ];

        const challengingArchitects =
            [
                ...new Set(
                    challenging.map(
                        argument =>
                            argument.architectId
                    )
                )
            ];

        const latestByArchitect =
            new Map<
                string,
                MysticOSArchitectDeliberationArgument
            >();

        for (
            const argument
            of proposalArguments
        ){

            const existing =
                latestByArchitect.get(
                    argument.architectId
                );

            if (
                !existing ||
                argument.round >
                existing.round
            ){

                latestByArchitect.set(
                    argument.architectId,
                    argument
                );

            }

        }

        const latest =
            [
                ...latestByArchitect.values()
            ];

        const latestSupport =
            latest.filter(
                argument =>
                    argument.position ===
                    "SUPPORT"
            );

        const latestChallenge =
            latest.filter(
                argument =>
                    argument.position ===
                    "CHALLENGE"
            );

        let outcome:
            "CONSENSUS" |
            "QUALIFIED_CONSENSUS" |
            "DISSENT" |
            "INCONCLUSIVE";

        if (
            latestSupport.length ===
            2
        ){

            outcome =
                "CONSENSUS";

        }
        else if (
            latestSupport.length ===
            1 &&
            latestChallenge.length ===
            1
        ){

            outcome =
                "DISSENT";

        }
        else if (
            latestChallenge.length ===
            2
        ){

            outcome =
                "DISSENT";

        }
        else {

            outcome =
                "INCONCLUSIVE";

        }

        const confidenceValues =
            latest.map(
                argument =>
                    argument.confidence
            );

        const consensusConfidence =
            confidenceValues.length
                ? Math.round(
                    confidenceValues.reduce(
                        (
                            total,
                            value
                        ) =>
                            total + value,
                        0
                    ) /
                    confidenceValues.length
                )
                : 0;

        const unresolvedObjections =
            latestChallenge.map(
                argument =>
                    argument.reasoning
            );

        return {

            proposalId,

            outcome,

            rounds,

            supportingArchitects,

            challengingArchitects,

            unresolvedObjections,

            consensusConfidence,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectConsensusAnalyzer.ts" `
    -Encoding utf8

Write-Host "[6/8] Create Deliberation Registry"

@"
import type {
    MysticOSArchitectDeliberationArgument
} from "./MysticOSArchitectDeliberationArgument";

import type {
    MysticOSArchitectDeliberationRound
} from "./MysticOSArchitectDeliberationRound";

import type {
    MysticOSArchitectDeliberationOutcome
} from "./MysticOSArchitectDeliberationOutcome";

export class MysticOSArchitectDeliberationRegistry {

    private readonly rounds =
        new Map<
            string,
            MysticOSArchitectDeliberationRound
        >();

    private readonly arguments =
        new Map<
            string,
            MysticOSArchitectDeliberationArgument
        >();

    private readonly outcomes =
        new Map<
            string,
            MysticOSArchitectDeliberationOutcome
        >();

    registerRound(
        round:MysticOSArchitectDeliberationRound
    ){

        this.rounds.set(
            round.roundId,
            round
        );

        return round;

    }

    registerArgument(
        argument:MysticOSArchitectDeliberationArgument
    ){

        this.arguments.set(
            argument.argumentId,
            argument
        );

        return argument;

    }

    registerOutcome(
        outcome:MysticOSArchitectDeliberationOutcome
    ){

        this.outcomes.set(
            outcome.proposalId,
            outcome
        );

        return outcome;

    }

    getArguments(
        proposalId:string
    ){

        return [
            ...this.arguments.values()
        ].filter(
            argument =>
                argument.proposalId ===
                proposalId
        );

    }

    getRounds(
        proposalId:string
    ){

        return [
            ...this.rounds.values()
        ].filter(
            round =>
                round.proposalId ===
                proposalId
        );

    }

    getOutcome(
        proposalId:string
    ){

        return this.outcomes.get(
            proposalId
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectDeliberationRegistry.ts" `
    -Encoding utf8

Write-Host "[7/8] Create Pair Deliberation Boundary"

@"
import type {
    MysticOSArchitectDeliberationOutcome
} from "./MysticOSArchitectDeliberationOutcome";

export class MysticOSArchitectPairDeliberationBoundary {

    canProceed(
        outcome:MysticOSArchitectDeliberationOutcome
    ){

        if (
            !outcome.sealed
        ){

            throw new Error(
                "Unsealed deliberation outcome cannot proceed."
            );

        }

        return {

            proposalId:
                outcome.proposalId,

            proceed:
                outcome.outcome ===
                "CONSENSUS",

            requiresGovernance:
                outcome.outcome ===
                "CONSENSUS",

            blockedByDissent:
                outcome.outcome ===
                "DISSENT",

            requiresMoreEvidence:
                outcome.outcome ===
                "INCONCLUSIVE",

            confidence:
                outcome.consensusConfidence

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectPairDeliberationBoundary.ts" `
    -Encoding utf8

Write-Host "[8/8] Create Tests"

@"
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
"@ | Out-File `
    "$root/tests/MysticOSArchitectDeliberation.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-036 TypeScript validation failed."
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-036 Complete."
Write-Host ""