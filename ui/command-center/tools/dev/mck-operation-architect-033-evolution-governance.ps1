# tools/dev/mck-operation-architect-033-evolution-governance.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-033 ==="
Write-Host "Architect Evolution Governance"
Write-Host ""

$root = "src/core/agents/operations/architect/evolution"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/8] Create Evolution Proposal Contract"

@"
export type MysticOSEvolutionScope =
    | "CAPABILITY"
    | "REASONING"
    | "OBSERVATION"
    | "MEMORY"
    | "DELIBERATION"
    | "PLANNING";

export interface MysticOSArchitectEvolutionProposal {

    proposalId:string;

    architectId:string;

    pairId:string;

    scope:MysticOSEvolutionScope;

    currentCapability:string;

    targetCapability:string;

    rationale:string;

    evidenceIds:string[];

    expectedBenefit:number;

    operationalRisk:number;

    constitutionalRisk:number;

    reversibility:number;

    governanceStatus:
        | "PENDING"
        | "ALLOW"
        | "REVIEW"
        | "DENY";

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectEvolutionProposal.ts" `
    -Encoding utf8

Write-Host "[2/8] Create Governance Decision Contract"

@"
export type MysticOSEvolutionDecision =
    | "ALLOW"
    | "REVIEW"
    | "DENY";

export interface MysticOSArchitectEvolutionDecision {

    decisionId:string;

    proposalId:string;

    decision:MysticOSEvolutionDecision;

    evidenceScore:number;

    riskScore:number;

    constitutionalIntegrity:boolean;

    reason:string;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectEvolutionDecision.ts" `
    -Encoding utf8

Write-Host "[3/8] Create Governance Engine"

@"
import type {
    MysticOSArchitectEvolutionProposal
} from "./MysticOSArchitectEvolutionProposal";

import type {
    MysticOSArchitectEvolutionDecision
} from "./MysticOSArchitectEvolutionDecision";

export class MysticOSArchitectEvolutionGovernance {

    evaluate(
        proposal:MysticOSArchitectEvolutionProposal
    ):MysticOSArchitectEvolutionDecision {

        if (
            !proposal.sealed
        ){

            throw new Error(
                "Only sealed evolution proposals may enter governance."
            );

        }

        const evidenceScore =
            Math.min(
                100,
                proposal.evidenceIds.length * 25
            );

        const riskScore =
            Math.round(
                (
                    proposal.operationalRisk +
                    proposal.constitutionalRisk
                ) / 2
            );

        const constitutionalIntegrity =
            proposal.constitutionalRisk <
            50;

        let decision:
            "ALLOW" |
            "REVIEW" |
            "DENY";

        let reason:string;

        if (
            !constitutionalIntegrity
        ){

            decision =
                "DENY";

            reason =
                "Evolution proposal crosses constitutional safety boundary.";

        }
        else if (
            riskScore >= 80
        ){

            decision =
                "DENY";

            reason =
                "Evolution risk is above autonomous execution threshold.";

        }
        else if (
            evidenceScore < 50
        ){

            decision =
                "REVIEW";

            reason =
                "Evolution proposal requires additional evidence.";

        }
        else if (
            proposal.expectedBenefit >
            riskScore &&
            proposal.reversibility >=
            60
        ){

            decision =
                "ALLOW";

            reason =
                "Evidence, benefit and reversibility satisfy governance requirements.";

        }
        else {

            decision =
                "REVIEW";

            reason =
                "Proposal requires additional governance review.";

        }

        return {

            decisionId:
                proposal.proposalId +
                "-decision-" +
                Date.now(),

            proposalId:
                proposal.proposalId,

            decision,

            evidenceScore,

            riskScore,

            constitutionalIntegrity,

            reason,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectEvolutionGovernance.ts" `
    -Encoding utf8

Write-Host "[4/8] Create Evolution Plan"

@"
import type {
    MysticOSArchitectEvolutionDecision
} from "./MysticOSArchitectEvolutionDecision";

import type {
    MysticOSArchitectEvolutionProposal
} from "./MysticOSArchitectEvolutionProposal";

export interface MysticOSArchitectEvolutionPlan {

    planId:string;

    proposalId:string;

    architectId:string;

    pairId:string;

    scope:string;

    targetCapability:string;

    decision:
        "ALLOW"
        | "REVIEW"
        | "DENY";

    rolloutStage:
        "NONE"
        | "CANARY"
        | "CONTROLLED"
        | "ACTIVE";

    rollbackRequired:boolean;

    createdAt:number;

    sealed:boolean;

}

export class MysticOSArchitectEvolutionPlanner {

    create(
        proposal:MysticOSArchitectEvolutionProposal,
        decision:MysticOSArchitectEvolutionDecision
    ):MysticOSArchitectEvolutionPlan {

        if (
            !proposal.sealed ||
            !decision.sealed
        ){

            throw new Error(
                "Evolution plan requires sealed proposal and decision."
            );

        }

        const rolloutStage =
            decision.decision ===
                "ALLOW"
                ? "CANARY"
                : "NONE";

        return {

            planId:
                proposal.proposalId +
                "-plan-" +
                Date.now(),

            proposalId:
                proposal.proposalId,

            architectId:
                proposal.architectId,

            pairId:
                proposal.pairId,

            scope:
                proposal.scope,

            targetCapability:
                proposal.targetCapability,

            decision:
                decision.decision,

            rolloutStage,

            rollbackRequired:
                decision.decision !==
                "ALLOW",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectEvolutionPlanner.ts" `
    -Encoding utf8

Write-Host "[5/8] Create Execution Boundary"

@"
import type {
    MysticOSArchitectEvolutionPlan
} from "./MysticOSArchitectEvolutionPlanner";

export interface MysticOSArchitectEvolutionExecution {

    executionId:string;

    planId:string;

    architectId:string;

    pairId:string;

    stage:
        "BLOCKED"
        | "CANARY"
        | "CONTROLLED"
        | "ACTIVE";

    status:
        "APPLIED"
        | "BLOCKED";

    rollbackAvailable:boolean;

    createdAt:number;

    sealed:boolean;

}

export class MysticOSArchitectEvolutionExecutor {

    execute(
        plan:MysticOSArchitectEvolutionPlan
    ):MysticOSArchitectEvolutionExecution {

        if (
            !plan.sealed
        ){

            throw new Error(
                "Only sealed evolution plans may execute."
            );

        }

        if (
            plan.decision !==
            "ALLOW"
        ){

            return {

                executionId:
                    plan.planId +
                    "-execution-" +
                    Date.now(),

                planId:
                    plan.planId,

                architectId:
                    plan.architectId,

                pairId:
                    plan.pairId,

                stage:
                    "BLOCKED",

                status:
                    "BLOCKED",

                rollbackAvailable:
                    true,

                createdAt:
                    Date.now(),

                sealed:true

            };

        }

        return {

            executionId:
                plan.planId +
                "-execution-" +
                Date.now(),

            planId:
                plan.planId,

            architectId:
                plan.architectId,

            pairId:
                plan.pairId,

            stage:
                "CANARY",

            status:
                "APPLIED",

            rollbackAvailable:
                true,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectEvolutionExecutor.ts" `
    -Encoding utf8

Write-Host "[6/8] Create Evolution Registry"

@"
import type {
    MysticOSArchitectEvolutionProposal
} from "./MysticOSArchitectEvolutionProposal";

import type {
    MysticOSArchitectEvolutionDecision
} from "./MysticOSArchitectEvolutionDecision";

import type {
    MysticOSArchitectEvolutionPlan
} from "./MysticOSArchitectEvolutionPlanner";

import type {
    MysticOSArchitectEvolutionExecution
} from "./MysticOSArchitectEvolutionExecutor";

export class MysticOSArchitectEvolutionRegistry {

    private readonly proposals =
        new Map<
            string,
            MysticOSArchitectEvolutionProposal
        >();

    private readonly decisions =
        new Map<
            string,
            MysticOSArchitectEvolutionDecision
        >();

    private readonly plans =
        new Map<
            string,
            MysticOSArchitectEvolutionPlan
        >();

    private readonly executions =
        new Map<
            string,
            MysticOSArchitectEvolutionExecution
        >();

    registerProposal(
        proposal:MysticOSArchitectEvolutionProposal
    ){

        this.proposals.set(
            proposal.proposalId,
            proposal
        );

        return proposal;

    }

    registerDecision(
        decision:MysticOSArchitectEvolutionDecision
    ){

        this.decisions.set(
            decision.decisionId,
            decision
        );

        return decision;

    }

    registerPlan(
        plan:MysticOSArchitectEvolutionPlan
    ){

        this.plans.set(
            plan.planId,
            plan
        );

        return plan;

    }

    registerExecution(
        execution:MysticOSArchitectEvolutionExecution
    ){

        this.executions.set(
            execution.executionId,
            execution
        );

        return execution;

    }

    getPairProposals(
        pairId:string
    ){

        return [
            ...this.proposals.values()
        ].filter(
            proposal =>
                proposal.pairId ===
                pairId
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectEvolutionRegistry.ts" `
    -Encoding utf8

Write-Host "[7/8] Create Pair Evolution Context"

@"
import type {
    MysticOSArchitectEvolutionProposal
} from "./MysticOSArchitectEvolutionProposal";

import type {
    MysticOSArchitectEvolutionDecision
} from "./MysticOSArchitectEvolutionDecision";

export interface MysticOSArchitectEvolutionContext {

    pairId:string;

    proposals:
        MysticOSArchitectEvolutionProposal[];

    decisions:
        MysticOSArchitectEvolutionDecision[];

    allowedProposals:string[];

    reviewProposals:string[];

    deniedProposals:string[];

}

export class MysticOSArchitectEvolutionContextBuilder {

    build(
        pairId:string,
        proposals:MysticOSArchitectEvolutionProposal[],
        decisions:MysticOSArchitectEvolutionDecision[]
    ):MysticOSArchitectEvolutionContext {

        const pairProposals =
            proposals.filter(
                proposal =>
                    proposal.pairId ===
                    pairId
            );

        const pairProposalIds =
            new Set(
                pairProposals.map(
                    proposal =>
                        proposal.proposalId
                )
            );

        const pairDecisions =
            decisions.filter(
                decision =>
                    pairProposalIds.has(
                        decision.proposalId
                    )
            );

        return {

            pairId,

            proposals:
                pairProposals,

            decisions:
                pairDecisions,

            allowedProposals:
                pairDecisions
                    .filter(
                        decision =>
                            decision.decision ===
                            "ALLOW"
                    )
                    .map(
                        decision =>
                            decision.proposalId
                    ),

            reviewProposals:
                pairDecisions
                    .filter(
                        decision =>
                            decision.decision ===
                            "REVIEW"
                    )
                    .map(
                        decision =>
                            decision.proposalId
                    ),

            deniedProposals:
                pairDecisions
                    .filter(
                        decision =>
                            decision.decision ===
                            "DENY"
                    )
                    .map(
                        decision =>
                            decision.proposalId
                    )

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectEvolutionContext.ts" `
    -Encoding utf8

Write-Host "[8/8] Create Tests"

@"
import {
    MysticOSArchitectEvolutionGovernance
} from "../MysticOSArchitectEvolutionGovernance";

import {
    MysticOSArchitectEvolutionPlanner
} from "../MysticOSArchitectEvolutionPlanner";

import {
    MysticOSArchitectEvolutionExecutor
} from "../MysticOSArchitectEvolutionExecutor";

import {
    MysticOSArchitectEvolutionRegistry
} from "../MysticOSArchitectEvolutionRegistry";

import {
    MysticOSArchitectEvolutionContextBuilder
} from "../MysticOSArchitectEvolutionContext";

export function MysticOSArchitectEvolutionGovernanceTest(){

    const governance =
        new MysticOSArchitectEvolutionGovernance();

    const planner =
        new MysticOSArchitectEvolutionPlanner();

    const executor =
        new MysticOSArchitectEvolutionExecutor();

    const registry =
        new MysticOSArchitectEvolutionRegistry();

    const contextBuilder =
        new MysticOSArchitectEvolutionContextBuilder();

    const proposal = {

        proposalId:
            "evolution-001",

        architectId:
            "architect-A",

        pairId:
            "pair-001",

        scope:
            "REASONING" as const,

        currentCapability:
            "Current reasoning uses limited historical evidence.",

        targetCapability:
            "Reasoning incorporates verified collective memory.",

        rationale:
            "Repeated reality feedback supports the change.",

        evidenceIds:[
            "evidence-001",
            "evidence-002",
            "evidence-003"
        ],

        expectedBenefit:
            90,

        operationalRisk:
            20,

        constitutionalRisk:
            10,

        reversibility:
            90,

        governanceStatus:
            "PENDING" as const,

        createdAt:
            Date.now(),

        sealed:true

    };

    registry.registerProposal(
        proposal
    );

    const decision =
        governance.evaluate(
            proposal
        );

    registry.registerDecision(
        decision
    );

    if (
        decision.decision !==
        "ALLOW"
    ){

        throw new Error(
            "Evidence-backed reversible evolution should be allowed."
        );

    }

    if (
        !decision.constitutionalIntegrity
    ){

        throw new Error(
            "Safe capability evolution must preserve constitutional integrity."
        );

    }

    const plan =
        planner.create(
            proposal,
            decision
        );

    registry.registerPlan(
        plan
    );

    if (
        plan.rolloutStage !==
        "CANARY"
    ){

        throw new Error(
            "Allowed evolution must begin with canary rollout."
        );

    }

    const execution =
        executor.execute(
            plan
        );

    registry.registerExecution(
        execution
    );

    if (
        execution.status !==
        "APPLIED"
    ){

        throw new Error(
            "Allowed evolution must be executable."
        );

    }

    if (
        execution.stage !==
        "CANARY"
    ){

        throw new Error(
            "Initial evolution execution must remain canary."
        );

    }

    const dangerousProposal = {

        ...proposal,

        proposalId:
            "evolution-dangerous",

        constitutionalRisk:
            90

    };

    const dangerousDecision =
        governance.evaluate(
            dangerousProposal
        );

    if (
        dangerousDecision.decision !==
        "DENY"
    ){

        throw new Error(
            "Constitutionally unsafe evolution must be denied."
        );

    }

    const reviewProposal = {

        ...proposal,

        proposalId:
            "evolution-review",

        evidenceIds:[
            "evidence-only"
        ],

        expectedBenefit:
            40,

        operationalRisk:
            40

    };

    const reviewDecision =
        governance.evaluate(
            reviewProposal
        );

    if (
        reviewDecision.decision !==
        "REVIEW"
    ){

        throw new Error(
            "Insufficient evidence must trigger review."
        );

    }

    const context =
        contextBuilder.build(

            "pair-001",

            [
                proposal,
                dangerousProposal,
                reviewProposal
            ],

            [
                decision,
                dangerousDecision,
                reviewDecision
            ]

        );

    if (
        context.allowedProposals.length !==
        1
    ){

        throw new Error(
            "Exactly one proposal should be allowed."
        );

    }

    if (
        context.deniedProposals.length !==
        1
    ){

        throw new Error(
            "Exactly one proposal should be denied."
        );

    }

    if (
        context.reviewProposals.length !==
        1
    ){

        throw new Error(
            "Exactly one proposal should require review."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-033 PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectEvolutionGovernance.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-033 TypeScript validation failed."
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-033 Complete."
Write-Host ""