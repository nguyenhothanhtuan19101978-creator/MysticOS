# tools/dev/mck-operation-architect-032-self-improvement.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-032 ==="
Write-Host "Architect Self-Improvement Loop"
Write-Host ""

$root = "src/core/agents/operations/architect/self-improvement"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/8] Create Capability Assessment Contract"

@"
export type MysticOSCapabilityHealth =
    | "STRONG"
    | "STABLE"
    | "DEGRADED"
    | "WEAK";

export interface MysticOSArchitectCapabilityAssessment {

    assessmentId:string;

    architectId:string;

    capabilityId:string;

    capabilityName:string;

    performanceScore:number;

    expectedScore:number;

    gap:number;

    health:MysticOSCapabilityHealth;

    evidenceIds:string[];

    assessedAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectCapabilityAssessment.ts" `
    -Encoding utf8

Write-Host "[2/8] Create Improvement Proposal Contract"

@"
export type MysticOSImprovementType =
    | "REASONING"
    | "OBSERVATION"
    | "EVIDENCE"
    | "DELIBERATION"
    | "PLANNING"
    | "MEMORY_RETRIEVAL";

export interface MysticOSArchitectImprovementProposal {

    proposalId:string;

    architectId:string;

    capabilityId:string;

    improvementType:MysticOSImprovementType;

    currentBehavior:string;

    proposedBehavior:string;

    rationale:string;

    expectedBenefit:number;

    risk:number;

    evidenceIds:string[];

    governanceStatus:
        | "PENDING"
        | "ALLOW"
        | "REVIEW"
        | "DENY";

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectImprovementProposal.ts" `
    -Encoding utf8

Write-Host "[3/8] Create Improvement Engine"

@"
import type {
    MysticOSArchitectCapabilityAssessment
} from "./MysticOSArchitectCapabilityAssessment";

import type {
    MysticOSArchitectImprovementProposal,
    MysticOSImprovementType
} from "./MysticOSArchitectImprovementProposal";

export class MysticOSArchitectSelfImprovementEngine {

    assess(
        architectId:string,
        capabilityId:string,
        capabilityName:string,
        performanceScore:number,
        expectedScore:number,
        evidenceIds:string[]
    ):MysticOSArchitectCapabilityAssessment {

        const boundedPerformance =
            Math.max(
                0,
                Math.min(
                    100,
                    performanceScore
                )
            );

        const boundedExpected =
            Math.max(
                0,
                Math.min(
                    100,
                    expectedScore
                )
            );

        const gap =
            boundedExpected -
            boundedPerformance;

        let health:
            "STRONG" |
            "STABLE" |
            "DEGRADED" |
            "WEAK";

        if (
            boundedPerformance >= 90
        ){

            health =
                "STRONG";

        }
        else if (
            boundedPerformance >= 75
        ){

            health =
                "STABLE";

        }
        else if (
            boundedPerformance >= 50
        ){

            health =
                "DEGRADED";

        }
        else {

            health =
                "WEAK";

        }

        return {

            assessmentId:
                architectId +
                "-" +
                capabilityId +
                "-assessment-" +
                Date.now(),

            architectId,

            capabilityId,

            capabilityName,

            performanceScore:
                boundedPerformance,

            expectedScore:
                boundedExpected,

            gap,

            health,

            evidenceIds:[
                ...evidenceIds
            ],

            assessedAt:
                Date.now(),

            sealed:true

        };

    }

    propose(
        assessment:MysticOSArchitectCapabilityAssessment,
        improvementType:MysticOSImprovementType,
        currentBehavior:string,
        proposedBehavior:string,
        rationale:string,
        expectedBenefit:number,
        risk:number
    ):MysticOSArchitectImprovementProposal {

        if (
            !assessment.sealed
        ){

            throw new Error(
                "Only sealed assessments may create improvement proposals."
            );

        }

        return {

            proposalId:
                assessment.assessmentId +
                "-proposal-" +
                Date.now(),

            architectId:
                assessment.architectId,

            capabilityId:
                assessment.capabilityId,

            improvementType,

            currentBehavior,

            proposedBehavior,

            rationale,

            expectedBenefit:
                Math.max(
                    0,
                    Math.min(
                        100,
                        expectedBenefit
                    )
                ),

            risk:
                Math.max(
                    0,
                    Math.min(
                        100,
                        risk
                    )
                ),

            evidenceIds:[
                ...assessment.evidenceIds
            ],

            governanceStatus:
                "PENDING",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectSelfImprovementEngine.ts" `
    -Encoding utf8

Write-Host "[4/8] Create Governance Boundary"

@"
import type {
    MysticOSArchitectImprovementProposal
} from "./MysticOSArchitectImprovementProposal";

export class MysticOSArchitectImprovementGovernance {

    evaluate(
        proposal:MysticOSArchitectImprovementProposal
    ):MysticOSArchitectImprovementProposal {

        if (
            !proposal.sealed
        ){

            throw new Error(
                "Only sealed improvement proposals may enter governance."
            );

        }

        const evidenceScore =
            Math.min(
                100,
                proposal.evidenceIds.length * 25
            );

        if (
            proposal.risk >= 80
        ){

            return {

                ...proposal,

                governanceStatus:
                    "DENY"

            };

        }

        if (
            evidenceScore < 50
        ){

            return {

                ...proposal,

                governanceStatus:
                    "REVIEW"

            };

        }

        if (
            proposal.expectedBenefit >
            proposal.risk
        ){

            return {

                ...proposal,

                governanceStatus:
                    "ALLOW"

            };

        }

        return {

            ...proposal,

            governanceStatus:
                "REVIEW"

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectImprovementGovernance.ts" `
    -Encoding utf8

Write-Host "[5/8] Create Improvement Execution Boundary"

@"
import type {
    MysticOSArchitectImprovementProposal
} from "./MysticOSArchitectImprovementProposal";

export interface MysticOSArchitectImprovementExecution {

    executionId:string;

    proposalId:string;

    architectId:string;

    appliedBehavior:string;

    status:
        | "APPLIED"
        | "BLOCKED";

    createdAt:number;

    sealed:boolean;

}

export class MysticOSArchitectImprovementExecutor {

    execute(
        proposal:MysticOSArchitectImprovementProposal
    ):MysticOSArchitectImprovementExecution {

        if (
            !proposal.sealed
        ){

            throw new Error(
                "Only sealed proposals may execute."
            );

        }

        if (
            proposal.governanceStatus !==
            "ALLOW"
        ){

            return {

                executionId:
                    proposal.proposalId +
                    "-execution-" +
                    Date.now(),

                proposalId:
                    proposal.proposalId,

                architectId:
                    proposal.architectId,

                appliedBehavior:
                    "",

                status:
                    "BLOCKED",

                createdAt:
                    Date.now(),

                sealed:true

            };

        }

        return {

            executionId:
                proposal.proposalId +
                "-execution-" +
                Date.now(),

            proposalId:
                proposal.proposalId,

            architectId:
                proposal.architectId,

            appliedBehavior:
                proposal.proposedBehavior,

            status:
                "APPLIED",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectImprovementExecutor.ts" `
    -Encoding utf8

Write-Host "[6/8] Create Improvement Registry"

@"
import type {
    MysticOSArchitectCapabilityAssessment
} from "./MysticOSArchitectCapabilityAssessment";

import type {
    MysticOSArchitectImprovementProposal
} from "./MysticOSArchitectImprovementProposal";

import type {
    MysticOSArchitectImprovementExecution
} from "./MysticOSArchitectImprovementExecutor";

export class MysticOSArchitectImprovementRegistry {

    private readonly assessments =
        new Map<
            string,
            MysticOSArchitectCapabilityAssessment
        >();

    private readonly proposals =
        new Map<
            string,
            MysticOSArchitectImprovementProposal
        >();

    private readonly executions =
        new Map<
            string,
            MysticOSArchitectImprovementExecution
        >();

    registerAssessment(
        assessment:MysticOSArchitectCapabilityAssessment
    ){

        this.assessments.set(
            assessment.assessmentId,
            assessment
        );

        return assessment;

    }

    registerProposal(
        proposal:MysticOSArchitectImprovementProposal
    ){

        this.proposals.set(
            proposal.proposalId,
            proposal
        );

        return proposal;

    }

    registerExecution(
        execution:MysticOSArchitectImprovementExecution
    ){

        this.executions.set(
            execution.executionId,
            execution
        );

        return execution;

    }

    getArchitectAssessments(
        architectId:string
    ){

        return [
            ...this.assessments.values()
        ].filter(
            assessment =>
                assessment.architectId ===
                architectId
        );

    }

    getArchitectProposals(
        architectId:string
    ){

        return [
            ...this.proposals.values()
        ].filter(
            proposal =>
                proposal.architectId ===
                architectId
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectImprovementRegistry.ts" `
    -Encoding utf8

Write-Host "[7/8] Create Self-Improvement Context"

@"
import type {
    MysticOSArchitectCapabilityAssessment
} from "./MysticOSArchitectCapabilityAssessment";

import type {
    MysticOSArchitectImprovementProposal
} from "./MysticOSArchitectImprovementProposal";

export interface MysticOSArchitectSelfImprovementContext {

    architectId:string;

    assessments:
        MysticOSArchitectCapabilityAssessment[];

    proposals:
        MysticOSArchitectImprovementProposal[];

    activeGaps:string[];

    approvedImprovements:string[];

}

export class MysticOSArchitectSelfImprovementContextBuilder {

    build(
        architectId:string,
        assessments:MysticOSArchitectCapabilityAssessment[],
        proposals:MysticOSArchitectImprovementProposal[]
    ):MysticOSArchitectSelfImprovementContext {

        const ownedAssessments =
            assessments.filter(
                assessment =>
                    assessment.architectId ===
                    architectId
            );

        const ownedProposals =
            proposals.filter(
                proposal =>
                    proposal.architectId ===
                    architectId
            );

        return {

            architectId,

            assessments:
                ownedAssessments,

            proposals:
                ownedProposals,

            activeGaps:
                ownedAssessments
                    .filter(
                        assessment =>
                            assessment.gap > 0
                    )
                    .map(
                        assessment =>
                            assessment.capabilityId
                    ),

            approvedImprovements:
                ownedProposals
                    .filter(
                        proposal =>
                            proposal.governanceStatus ===
                            "ALLOW"
                    )
                    .map(
                        proposal =>
                            proposal.proposalId
                    )

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectSelfImprovementContext.ts" `
    -Encoding utf8

Write-Host "[8/8] Create Tests"

@"
import {
    MysticOSArchitectSelfImprovementEngine
} from "../MysticOSArchitectSelfImprovementEngine";

import {
    MysticOSArchitectImprovementGovernance
} from "../MysticOSArchitectImprovementGovernance";

import {
    MysticOSArchitectImprovementExecutor
} from "../MysticOSArchitectImprovementExecutor";

import {
    MysticOSArchitectImprovementRegistry
} from "../MysticOSArchitectImprovementRegistry";

import {
    MysticOSArchitectSelfImprovementContextBuilder
} from "../MysticOSArchitectSelfImprovementContext";

export function MysticOSArchitectSelfImprovementTest(){

    const engine =
        new MysticOSArchitectSelfImprovementEngine();

    const governance =
        new MysticOSArchitectImprovementGovernance();

    const executor =
        new MysticOSArchitectImprovementExecutor();

    const registry =
        new MysticOSArchitectImprovementRegistry();

    const contextBuilder =
        new MysticOSArchitectSelfImprovementContextBuilder();

    const assessment =
        engine.assess(

            "architect-A",

            "route-reasoning",

            "Operational Route Reasoning",

            55,

            85,

            [
                "evidence-001",
                "evidence-002"
            ]

        );

    registry.registerAssessment(
        assessment
    );

    if (
        assessment.health !==
        "DEGRADED"
    ){

        throw new Error(
            "55 performance should be classified as DEGRADED."
        );

    }

    const proposal =
        engine.propose(

            assessment,

            "REASONING",

            "Reasoning relies mainly on current observations.",

            "Reasoning must incorporate verified historical experience before producing a recommendation.",

            "Reality feedback shows repeated reasoning weakness.",

            85,

            20

        );

    registry.registerProposal(
        proposal
    );

    const governed =
        governance.evaluate(
            proposal
        );

    if (
        governed.governanceStatus !==
        "ALLOW"
    ){

        throw new Error(
            "Evidence-backed low-risk improvement should be allowed."
        );

    }

    const execution =
        executor.execute(
            governed
        );

    if (
        execution.status !==
        "APPLIED"
    ){

        throw new Error(
            "Governance-approved improvement must be executable."
        );

    }

    const blockedProposal =
        engine.propose(

            assessment,

            "PLANNING",

            "Current planning behavior.",

            "Unbounded autonomous planning.",

            "Insufficient evidence.",

            95,

            90

        );

    const blockedGoverned =
        governance.evaluate(
            blockedProposal
        );

    const blockedExecution =
        executor.execute(
            blockedGoverned
        );

    if (
        blockedExecution.status !==
        "BLOCKED"
    ){

        throw new Error(
            "Non-approved improvement must never execute."
        );

    }

    const context =
        contextBuilder.build(

            "architect-A",

            [
                assessment
            ],

            [
                governed
            ]

        );

    if (
        context.activeGaps.length !==
        1
    ){

        throw new Error(
            "Capability gap must remain visible to the architect."
        );

    }

    if (
        context.approvedImprovements.length !==
        1
    ){

        throw new Error(
            "Approved improvement must appear in self-improvement context."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-032 PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectSelfImprovement.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-032 TypeScript validation failed."
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-032 Complete."
Write-Host ""