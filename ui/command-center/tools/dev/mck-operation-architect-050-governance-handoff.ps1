# tools/dev/mck-operation-architect-050-governance-handoff.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-050 ==="
Write-Host "Dual Architect Execution Proposal & Governance Handoff"
Write-Host ""

$root = "src/core/agents/operations/architect/handoff"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/7] Create Execution Proposal Contract"

@"
export type MysticOSArchitectExecutionProposalStatus =
    | "PROPOSED"
    | "READY_FOR_GOVERNANCE"
    | "WITHDRAWN";

export interface MysticOSArchitectExecutionProposal {

    proposalId:string;

    decisionId:string;

    pairId:string;

    action:
        "PROCEED"
        | "PROCEED_WITH_CONDITIONS";

    objective:string;

    conditions:string[];

    evidenceIds:string[];

    architectReviewIds:string[];

    dissentIds:string[];

    founderIntentVerified:boolean;

    confidence:number;

    status:MysticOSArchitectExecutionProposalStatus;

    executionAuthority:
        "GOVERNANCE_ONLY";

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectExecutionProposal.ts" `
    -Encoding utf8

Write-Host "[2/7] Create Governance Handoff Contract"

@"
export interface MysticOSArchitectGovernanceHandoff {

    handoffId:string;

    proposalId:string;

    decisionId:string;

    pairId:string;

    submittedBy:
        "DUAL_ARCHITECT_PAIR";

    governanceRequired:boolean;

    governanceAuthority:
        "CONSTITUTIONAL_GOVERNANCE";

    requiredChecks:string[];

    evidenceIds:string[];

    conditions:string[];

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectGovernanceHandoff.ts" `
    -Encoding utf8

Write-Host "[3/7] Create Proposal Builder"

@"
import type {
    MysticOSArchitectDecision
} from "../synthesis/MysticOSArchitectDecision";

import type {
    MysticOSArchitectExecutionProposal
} from "./MysticOSArchitectExecutionProposal";

export class MysticOSArchitectExecutionProposalBuilder {

    build(
        decision:MysticOSArchitectDecision,
        objective:string
    ):MysticOSArchitectExecutionProposal {

        if (
            !decision.sealed
        ){

            throw new Error(
                "Unsealed decision cannot become an execution proposal."
            );

        }

        if (
            decision.action !==
            "PROCEED" &&
            decision.action !==
            "PROCEED_WITH_CONDITIONS"
        ){

            throw new Error(
                "Only executable decision classes may become proposals."
            );

        }

        if (
            decision.executionAuthorized
        ){

            throw new Error(
                "Architects cannot possess execution authority."
            );

        }

        return {

            proposalId:
                decision.decisionId +
                "-execution-" +
                Date.now(),

            decisionId:
                decision.decisionId,

            pairId:
                decision.pairId,

            action:
                decision.action,

            objective,

            conditions:
                [
                    ...decision.conditions
                ],

            evidenceIds:
                [
                    ...decision.evidenceIds
                ],

            architectReviewIds:
                [
                    ...decision.architectReviewIds
                ],

            dissentIds:
                [
                    ...decision.dissentIds
                ],

            founderIntentVerified:
                decision.founderIntentVerified,

            confidence:
                decision.confidence,

            status:
                "READY_FOR_GOVERNANCE",

            executionAuthority:
                "GOVERNANCE_ONLY",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectExecutionProposalBuilder.ts" `
    -Encoding utf8

Write-Host "[4/7] Create Governance Handoff Engine"

@"
import type {
    MysticOSArchitectExecutionProposal
} from "./MysticOSArchitectExecutionProposal";

import type {
    MysticOSArchitectGovernanceHandoff
} from "./MysticOSArchitectGovernanceHandoff";

export class MysticOSArchitectGovernanceHandoffEngine {

    handoff(
        proposal:MysticOSArchitectExecutionProposal
    ):MysticOSArchitectGovernanceHandoff {

        if (
            !proposal.sealed
        ){

            throw new Error(
                "Unsealed execution proposal cannot enter governance."
            );

        }

        if (
            proposal.status !==
            "READY_FOR_GOVERNANCE"
        ){

            throw new Error(
                "Proposal is not ready for governance."
            );

        }

        return {

            handoffId:
                proposal.proposalId +
                "-handoff-" +
                Date.now(),

            proposalId:
                proposal.proposalId,

            decisionId:
                proposal.decisionId,

            pairId:
                proposal.pairId,

            submittedBy:
                "DUAL_ARCHITECT_PAIR",

            governanceRequired:
                true,

            governanceAuthority:
                "CONSTITUTIONAL_GOVERNANCE",

            requiredChecks:
                [
                    "CONSTITUTION_COMPLIANCE",
                    "FOUNDER_INTENT_ALIGNMENT",
                    "REALITY_EVIDENCE",
                    "ROLLBACK_CAPABILITY",
                    "POST_EXECUTION_FEEDBACK"
                ],

            evidenceIds:
                [
                    ...proposal.evidenceIds
                ],

            conditions:
                [
                    ...proposal.conditions
                ],

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectGovernanceHandoffEngine.ts" `
    -Encoding utf8

Write-Host "[5/7] Create Governance Boundary"

@"
import type {
    MysticOSArchitectGovernanceHandoff
} from "./MysticOSArchitectGovernanceHandoff";

export class MysticOSArchitectGovernanceHandoffBoundary {

    canSubmit(
        handoff:MysticOSArchitectGovernanceHandoff
    ){

        if (
            !handoff.sealed
        ){

            return {

                allowed:false,

                reason:
                    "Unsealed handoff cannot enter governance."

            };

        }

        if (
            !handoff.governanceRequired
        ){

            return {

                allowed:false,

                reason:
                    "Architect handoff must always require governance."

            };

        }

        if (
            handoff.governanceAuthority !==
            "CONSTITUTIONAL_GOVERNANCE"
        ){

            return {

                allowed:false,

                reason:
                    "Invalid governance authority."

            };

        }

        return {

            allowed:true,

            reason:
                "Execution proposal is correctly handed to Constitutional Governance."

        };

    }

    canExecuteDirectly(
        handoff:MysticOSArchitectGovernanceHandoff
    ){

        void handoff;

        return {

            allowed:false,

            reason:
                "Architect Governance Handoff never grants direct execution authority."

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectGovernanceHandoffBoundary.ts" `
    -Encoding utf8

Write-Host "[6/7] Create Registry"

@"
import type {
    MysticOSArchitectGovernanceHandoff
} from "./MysticOSArchitectGovernanceHandoff";

export class MysticOSArchitectGovernanceHandoffRegistry {

    private readonly handoffs =
        new Map<
            string,
            MysticOSArchitectGovernanceHandoff
        >();

    register(
        handoff:MysticOSArchitectGovernanceHandoff
    ){

        if (
            !handoff.sealed
        ){

            throw new Error(
                "Only sealed governance handoffs may be registered."
            );

        }

        this.handoffs.set(
            handoff.handoffId,
            handoff
        );

        return handoff;

    }

    get(
        handoffId:string
    ){

        return this.handoffs.get(
            handoffId
        );

    }

    getForPair(
        pairId:string
    ){

        return [
            ...this.handoffs.values()
        ].filter(
            handoff =>
                handoff.pairId ===
                pairId
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectGovernanceHandoffRegistry.ts" `
    -Encoding utf8

Write-Host "[7/7] Create Tests"

@"
import {
    MysticOSArchitectExecutionProposalBuilder
} from "../MysticOSArchitectExecutionProposalBuilder";

import {
    MysticOSArchitectGovernanceHandoffEngine
} from "../MysticOSArchitectGovernanceHandoffEngine";

import {
    MysticOSArchitectGovernanceHandoffBoundary
} from "../MysticOSArchitectGovernanceHandoffBoundary";

import {
    MysticOSArchitectGovernanceHandoffRegistry
} from "../MysticOSArchitectGovernanceHandoffRegistry";

export function MysticOSArchitectGovernanceHandoffTest(){

    const builder =
        new MysticOSArchitectExecutionProposalBuilder();

    const engine =
        new MysticOSArchitectGovernanceHandoffEngine();

    const boundary =
        new MysticOSArchitectGovernanceHandoffBoundary();

    const registry =
        new MysticOSArchitectGovernanceHandoffRegistry();

    const decision = {

        decisionId:
            "decision-001",

        pairId:
            "pair-001",

        proposalId:
            "proposal-001",

        action:
            "PROCEED_WITH_CONDITIONS" as const,

        rationale:
            "Both architects support staged execution.",

        conditions:
            [
                "Rollback required.",
                "Reality verification required."
            ],

        evidenceIds:
            [
                "evidence-001",
                "evidence-002"
            ],

        architectReviewIds:
            [
                "review-A",
                "review-B"
            ],

        dissentIds:
            [],

        arbitrationId:
            "arbitration-001",

        founderIntentVerified:
            true,

        confidence:
            94,

        executionAuthorized:
            false,

        createdAt:
            Date.now(),

        sealed:true

    };

    const proposal =
        builder.build(
            decision,
            "Apply staged operational architecture improvement."
        );

    if (
        proposal.status !==
        "READY_FOR_GOVERNANCE"
    ){

        throw new Error(
            "Proposal must become ready for governance."
        );

    }

    if (
        proposal.executionAuthority !==
        "GOVERNANCE_ONLY"
    ){

        throw new Error(
            "Execution authority must remain governance-only."
        );

    }

    const handoff =
        engine.handoff(
            proposal
        );

    registry.register(
        handoff
    );

    const submission =
        boundary.canSubmit(
            handoff
        );

    if (
        !submission.allowed
    ){

        throw new Error(
            "Valid governance handoff must be accepted."
        );

    }

    const direct =
        boundary.canExecuteDirectly(
            handoff
        );

    if (
        direct.allowed
    ){

        throw new Error(
            "Architect handoff must never authorize direct execution."
        );

    }

    if (
        handoff.requiredChecks.length !==
        5
    ){

        throw new Error(
            "Governance handoff must preserve all constitutional checks."
        );

    }

    if (
        handoff.conditions.length !==
        2
    ){

        throw new Error(
            "Execution conditions were not preserved."
        );

    }

    if (
        registry.getForPair(
            "pair-001"
        ).length !==
        1
    ){

        throw new Error(
            "Governance handoff registry failed."
        );

    }

    let rejected =
        false;

    try {

        builder.build(
            {
                ...decision,

                action:
                    "REJECT" as never

            },
            "Invalid execution proposal"
        );

    }
    catch {

        rejected = true;

    }

    if (
        !rejected
    ){

        throw new Error(
            "Rejected architect decisions must not become execution proposals."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-050 PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectGovernanceHandoff.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[VALIDATION] TypeScript"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-050"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-050 Complete."
Write-Host ""