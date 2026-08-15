# tools/dev/mck-operation-architect-025-adversarial-deliberation.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-025 ==="
Write-Host "Adversarial Deliberation Engine"
Write-Host ""

$root = "src/core/agents/operations/architect/deliberation"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/7] Create Deliberation Types"

@"
export type MysticOSDeliberationPhase =
    | "CHALLENGE"
    | "DEFENSE"
    | "REBUTTAL"
    | "FINAL_POSITION";

export type MysticOSDeliberationOutcome =
    | "CONSENSUS"
    | "PARTIAL_CONSENSUS"
    | "DISSENT"
    | "INCONCLUSIVE";

export interface MysticOSDeliberationStatement {

    statementId:string;

    pairId:string;

    architectId:string;

    phase:MysticOSDeliberationPhase;

    content:string;

    evidenceIds:string[];

    confidence:number;

    createdAt:number;

}

export interface MysticOSDeliberationSession {

    sessionId:string;

    pairId:string;

    proposalId:string;

    counterProposalId:string;

    currentPhase:MysticOSDeliberationPhase;

    round:number;

    statements:MysticOSDeliberationStatement[];

    outcome?:MysticOSDeliberationOutcome;

    sealed:boolean;

    createdAt:number;

}
"@ | Out-File `
    "$root/MysticOSArchitectDeliberation.ts" `
    -Encoding utf8

Write-Host "[2/7] Create Session Factory"

@"
import type {
    MysticOSArchitectProposal
} from "../proposal/MysticOSArchitectProposal";

import type {
    MysticOSDeliberationSession
} from "./MysticOSArchitectDeliberation";

export class MysticOSArchitectDeliberationFactory {

    create(
        proposal:MysticOSArchitectProposal,
        counterProposal:MysticOSArchitectProposal
    ):MysticOSDeliberationSession {

        if (
            proposal.pairId !==
            counterProposal.pairId
        ){

            throw new Error(
                "Proposal and counter-proposal must belong to the same architect pair."
            );

        }

        return {

            sessionId:
                proposal.pairId +
                "-deliberation-" +
                Date.now(),

            pairId:
                proposal.pairId,

            proposalId:
                proposal.proposalId,

            counterProposalId:
                counterProposal.proposalId,

            currentPhase:
                "CHALLENGE",

            round:
                1,

            statements:[],

            sealed:false,

            createdAt:
                Date.now()

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectDeliberationFactory.ts" `
    -Encoding utf8

Write-Host "[3/7] Create Deliberation Engine"

@"
import type {
    MysticOSDeliberationPhase,
    MysticOSDeliberationSession,
    MysticOSDeliberationStatement,
    MysticOSDeliberationOutcome
} from "./MysticOSArchitectDeliberation";

export class MysticOSArchitectAdversarialDeliberationEngine {

    private readonly sessions =
        new Map<
            string,
            MysticOSDeliberationSession
        >();

    private readonly phaseOrder:
        MysticOSDeliberationPhase[] = [

        "CHALLENGE",
        "DEFENSE",
        "REBUTTAL",
        "FINAL_POSITION"

    ];

    register(
        session:MysticOSDeliberationSession
    ){

        if (
            session.sealed
        ){

            throw new Error(
                "A sealed deliberation session cannot be registered."
            );

        }

        this.sessions.set(
            session.sessionId,
            session
        );

        return session;

    }

    submitStatement(
        sessionId:string,
        architectId:string,
        content:string,
        evidenceIds:string[],
        confidence:number
    ){

        const session =
            this.sessions.get(
                sessionId
            );

        if (
            !session
        ){

            throw new Error(
                "Deliberation session not found."
            );

        }

        if (
            session.sealed
        ){

            throw new Error(
                "Deliberation session is sealed."
            );

        }

        if (
            !content.trim()
        ){

            throw new Error(
                "Deliberation statement cannot be empty."
            );

        }

        const statement:
            MysticOSDeliberationStatement = {

            statementId:
                sessionId +
                "-statement-" +
                (session.statements.length + 1),

            pairId:
                session.pairId,

            architectId,

            phase:
                session.currentPhase,

            content,

            evidenceIds:[
                ...evidenceIds
            ],

            confidence:
                Math.max(
                    0,
                    Math.min(
                        100,
                        confidence
                    )
                ),

            createdAt:
                Date.now()

        };

        session.statements.push(
            statement
        );

        return statement;

    }

    advance(
        sessionId:string
    ){

        const session =
            this.sessions.get(
                sessionId
            );

        if (
            !session
        ){

            throw new Error(
                "Deliberation session not found."
            );

        }

        const currentIndex =
            this.phaseOrder.indexOf(
                session.currentPhase
            );

        if (
            currentIndex ===
            this.phaseOrder.length - 1
        ){

            session.outcome =
                this.evaluateOutcome(
                    session
                );

            session.sealed =
                true;

            return session;

        }

        const currentStatements =
            session.statements.filter(
                statement =>
                    statement.phase ===
                    session.currentPhase
            );

        const architectIds =
            new Set(
                currentStatements.map(
                    statement =>
                        statement.architectId
                )
            );

        if (
            architectIds.size < 2
        ){

            throw new Error(
                "Each deliberation phase requires independent participation from both architects."
            );

        }

        session.currentPhase =
            this.phaseOrder[
                currentIndex + 1
            ];

        session.round++;

        return session;

    }

    get(
        sessionId:string
    ){

        return this.sessions.get(
            sessionId
        );

    }

    private evaluateOutcome(
        session:MysticOSDeliberationSession
    ):MysticOSDeliberationOutcome {

        const finalStatements =
            session.statements.filter(
                statement =>
                    statement.phase ===
                    "FINAL_POSITION"
            );

        if (
            finalStatements.length < 2
        ){

            return "INCONCLUSIVE";

        }

        const uniquePositions =
            new Set(
                finalStatements.map(
                    statement =>
                        statement.content.trim().toLowerCase()
                )
            );

        if (
            uniquePositions.size === 1
        ){

            return "CONSENSUS";

        }

        const confidenceValues =
            finalStatements.map(
                statement =>
                    statement.confidence
            );

        const max =
            Math.max(
                ...confidenceValues
            );

        const min =
            Math.min(
                ...confidenceValues
            );

        if (
            max - min <= 10
        ){

            return "PARTIAL_CONSENSUS";

        }

        return "DISSENT";

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectAdversarialDeliberationEngine.ts" `
    -Encoding utf8

Write-Host "[4/7] Create Governance Handoff Contract"

@"
import type {
    MysticOSDeliberationOutcome,
    MysticOSDeliberationSession
} from "./MysticOSArchitectDeliberation";

export interface MysticOSDeliberationEvidence {

    sessionId:string;

    pairId:string;

    outcome:MysticOSDeliberationOutcome;

    statementCount:number;

    dissentPresent:boolean;

    sealed:boolean;

    generatedAt:number;

}

export class MysticOSDeliberationEvidenceFactory {

    create(
        session:MysticOSDeliberationSession
    ):MysticOSDeliberationEvidence {

        if (
            !session.sealed ||
            !session.outcome
        ){

            throw new Error(
                "Only completed deliberations can produce governance evidence."
            );

        }

        return {

            sessionId:
                session.sessionId,

            pairId:
                session.pairId,

            outcome:
                session.outcome,

            statementCount:
                session.statements.length,

            dissentPresent:
                session.outcome ===
                    "DISSENT",

            sealed:
                true,

            generatedAt:
                Date.now()

        };

    }

}
"@ | Out-File `
    "$root/MysticOSDeliberationEvidence.ts" `
    -Encoding utf8

Write-Host "[5/7] Create Deliberation Registry"

@"
import type {
    MysticOSDeliberationSession
} from "./MysticOSArchitectDeliberation";

export class MysticOSArchitectDeliberationRegistry {

    private readonly sessions =
        new Map<
            string,
            MysticOSDeliberationSession
        >();

    register(
        session:MysticOSDeliberationSession
    ){

        this.sessions.set(
            session.sessionId,
            session
        );

        return session;

    }

    get(
        sessionId:string
    ){

        return this.sessions.get(
            sessionId
        );

    }

    listByPair(
        pairId:string
    ){

        return [
            ...this.sessions.values()
        ].filter(
            session =>
                session.pairId ===
                pairId
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectDeliberationRegistry.ts" `
    -Encoding utf8

Write-Host "[6/7] Create Tests"

@"
import {
    MysticOSArchitectDeliberationFactory
} from "../MysticOSArchitectDeliberationFactory";

import {
    MysticOSArchitectAdversarialDeliberationEngine
} from "../MysticOSArchitectAdversarialDeliberationEngine";

import {
    MysticOSDeliberationEvidenceFactory
} from "../MysticOSDeliberationEvidence";

export function MysticOSArchitectAdversarialDeliberationTest(){

    const factory =
        new MysticOSArchitectDeliberationFactory();

    const engine =
        new MysticOSArchitectAdversarialDeliberationEngine();

    const proposal = {

        proposalId:"proposal-001",
        pairId:"pair-001",
        architectId:"architect-A",
        type:"PROPOSAL" as const,
        title:"Redistribute capacity",
        objective:"Improve utilization.",
        hypothesis:"Redistribution improves balance.",
        assumptions:["Demand is persistent."],
        actions:["Reassign capacity."],
        expectedOutcomes:["Higher utilization."],
        risks:["Wrong demand interpretation."],
        evidenceIds:["evidence-001"],
        confidence:82,
        createdAt:Date.now(),
        sealed:true

    };

    const counterProposal = {

        proposalId:"counter-001",
        pairId:"pair-001",
        architectId:"architect-B",
        type:"COUNTER_PROPOSAL" as const,
        title:"Delay redistribution",
        objective:"Avoid premature changes.",
        hypothesis:"Demand may be temporary.",
        assumptions:["Observation window is limited."],
        actions:["Collect more evidence."],
        expectedOutcomes:["Lower execution risk."],
        risks:["Delayed optimization."],
        evidenceIds:["evidence-002"],
        confidence:77,
        basedOnProposalId:"proposal-001",
        createdAt:Date.now(),
        sealed:true

    };

    const session =
        factory.create(
            proposal,
            counterProposal
        );

    engine.register(
        session
    );

    const phases = [

        "CHALLENGE" as const,
        "DEFENSE" as const,
        "REBUTTAL" as const,
        "FINAL_POSITION" as const

    ];

    const architects = [
        "architect-A",
        "architect-B"
    ];

    for (
        const phase of phases
    ){

        for (
            const architectId of architects
        ){

            engine.submitStatement(

                session.sessionId,

                architectId,

                phase +
                " statement from " +
                architectId,

                [
                    "evidence-" +
                    architectId
                ],

                architectId ===
                    "architect-A"
                        ? 80
                        : 75

            );

        }

        if (
            phase !==
            "FINAL_POSITION"
        ){

            engine.advance(
                session.sessionId
            );

        }

    }

    const completed =
        engine.advance(
            session.sessionId
        );

    if (
        !completed.sealed
    ){

        throw new Error(
            "Completed deliberation must be sealed."
        );

    }

    if (
        !completed.outcome
    ){

        throw new Error(
            "Completed deliberation must produce an outcome."
        );

    }

    if (
        completed.statements.length !==
        8
    ){

        throw new Error(
            "Four phases require eight architect statements."
        );

    }

    const evidenceFactory =
        new MysticOSDeliberationEvidenceFactory();

    const governanceEvidence =
        evidenceFactory.create(
            completed
        );

    if (
        !governanceEvidence.sealed
    ){

        throw new Error(
            "Governance evidence must be sealed."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-025 PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectAdversarialDeliberation.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[7/7] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-025 TypeScript validation failed."
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-025 Complete."
Write-Host ""