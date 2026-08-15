# tools/dev/mck-operation-architect-028-governance-decision-gateway.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-028 ==="
Write-Host "Governance Decision Gateway"
Write-Host ""

$root = "src/core/agents/operations/architect/governance"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/7] Create Decision Contract"

@"
export type MysticOSGovernanceDecision =
    | "ALLOW"
    | "REVIEW"
    | "REJECT"
    | "DEFER";

export type MysticOSGovernanceReason =
    | "SUFFICIENT_EVIDENCE"
    | "UNRESOLVED_DISSENT"
    | "INSUFFICIENT_EVIDENCE"
    | "HIGH_RISK"
    | "CONSTITUTION_BOUNDARY"
    | "REQUIRES_FOUNDER_REVIEW"
    | "TEMPORAL_DEFERMENT";

export interface MysticOSGovernanceDecisionRecord {

    decisionId:string;

    pairId:string;

    proposalId:string;

    counterProposalId:string;

    decision:MysticOSGovernanceDecision;

    reason:MysticOSGovernanceReason;

    confidence:number;

    evidenceIds:string[];

    dissentPresent:boolean;

    executionPermitted:boolean;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSGovernanceDecision.ts" `
    -Encoding utf8

Write-Host "[2/7] Create Governance Context"

@"
export interface MysticOSGovernanceContext {

    pairId:string;

    proposalId:string;

    counterProposalId:string;

    evidenceReliability:number;

    evidenceSufficient:boolean;

    contradictionDetected:boolean;

    dissentPresent:boolean;

    conflictSeverity:
        "LOW" |
        "MEDIUM" |
        "HIGH" |
        "CRITICAL";

    constitutionCompliant:boolean;

    founderReviewRequired:boolean;

    riskScore:number;

    evidenceIds:string[];

}
"@ | Out-File `
    "$root/MysticOSGovernanceContext.ts" `
    -Encoding utf8

Write-Host "[3/7] Create Decision Engine"

@"
import type {
    MysticOSGovernanceContext
} from "./MysticOSGovernanceContext";

import type {
    MysticOSGovernanceDecisionRecord,
    MysticOSGovernanceDecision,
    MysticOSGovernanceReason
} from "./MysticOSGovernanceDecision";

export class MysticOSGovernanceDecisionEngine {

    evaluate(
        context:MysticOSGovernanceContext
    ):MysticOSGovernanceDecisionRecord {

        let decision:
            MysticOSGovernanceDecision;

        let reason:
            MysticOSGovernanceReason;

        let executionPermitted =
            false;

        if (
            !context.constitutionCompliant
        ){

            decision =
                "REJECT";

            reason =
                "CONSTITUTION_BOUNDARY";

        }
        else if (
            context.founderReviewRequired
        ){

            decision =
                "REVIEW";

            reason =
                "REQUIRES_FOUNDER_REVIEW";

        }
        else if (
            !context.evidenceSufficient
        ){

            decision =
                "DEFER";

            reason =
                "INSUFFICIENT_EVIDENCE";

        }
        else if (
            context.contradictionDetected &&
            context.riskScore >= 70
        ){

            decision =
                "REVIEW";

            reason =
                "HIGH_RISK";

        }
        else if (
            context.dissentPresent &&
            context.conflictSeverity ===
                "CRITICAL"
        ){

            decision =
                "REVIEW";

            reason =
                "UNRESOLVED_DISSENT";

        }
        else if (
            context.evidenceReliability >= 75 &&
            context.riskScore < 50
        ){

            decision =
                "ALLOW";

            reason =
                "SUFFICIENT_EVIDENCE";

            executionPermitted =
                true;

        }
        else {

            decision =
                "DEFER";

            reason =
                "TEMPORAL_DEFERMENT";

        }

        const confidence =
            Math.max(
                0,
                Math.min(
                    100,
                    Math.round(
                        (
                            context.evidenceReliability +
                            (
                                100 -
                                context.riskScore
                            ) +
                            (
                                context.constitutionCompliant
                                    ? 100
                                    : 0
                            )
                        ) / 3
                    )
                )
            );

        return {

            decisionId:
                context.pairId +
                "-decision-" +
                Date.now(),

            pairId:
                context.pairId,

            proposalId:
                context.proposalId,

            counterProposalId:
                context.counterProposalId,

            decision,

            reason,

            confidence,

            evidenceIds:[
                ...context.evidenceIds
            ],

            dissentPresent:
                context.dissentPresent,

            executionPermitted,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSGovernanceDecisionEngine.ts" `
    -Encoding utf8

Write-Host "[4/7] Create Execution Boundary"

@"
import type {
    MysticOSGovernanceDecisionRecord
} from "./MysticOSGovernanceDecision";

export class MysticOSGovernanceExecutionBoundary {

    canExecute(
        decision:MysticOSGovernanceDecisionRecord
    ):boolean {

        if (
            !decision.sealed
        ){

            return false;

        }

        if (
            decision.decision !==
            "ALLOW"
        ){

            return false;

        }

        if (
            !decision.executionPermitted
        ){

            return false;

        }

        return true;

    }

    assertExecutionAllowed(
        decision:MysticOSGovernanceDecisionRecord
    ):void {

        if (
            !this.canExecute(
                decision
            )
        ){

            throw new Error(
                "Governance decision does not permit execution."
            );

        }

    }

}
"@ | Out-File `
    "$root/MysticOSGovernanceExecutionBoundary.ts" `
    -Encoding utf8

Write-Host "[5/7] Create Decision Registry"

@"
import type {
    MysticOSGovernanceDecisionRecord
} from "./MysticOSGovernanceDecision";

export class MysticOSGovernanceDecisionRegistry {

    private readonly decisions =
        new Map<
            string,
            MysticOSGovernanceDecisionRecord
        >();

    register(
        decision:MysticOSGovernanceDecisionRecord
    ){

        if (
            !decision.sealed
        ){

            throw new Error(
                "Only sealed governance decisions may be registered."
            );

        }

        this.decisions.set(
            decision.decisionId,
            decision
        );

        return decision;

    }

    get(
        decisionId:string
    ){

        return this.decisions.get(
            decisionId
        );

    }

    listByPair(
        pairId:string
    ){

        return [
            ...this.decisions.values()
        ].filter(
            decision =>
                decision.pairId ===
                pairId
        );

    }

}
"@ | Out-File `
    "$root/MysticOSGovernanceDecisionRegistry.ts" `
    -Encoding utf8

Write-Host "[6/7] Create Governance Evidence"

@"
import type {
    MysticOSGovernanceDecisionRecord
} from "./MysticOSGovernanceDecision";

export interface MysticOSGovernanceDecisionEvidence {

    decisionId:string;

    pairId:string;

    decision:string;

    reason:string;

    confidence:number;

    executionPermitted:boolean;

    dissentPresent:boolean;

    evidenceIds:string[];

    sealed:boolean;

    generatedAt:number;

}

export class MysticOSGovernanceDecisionEvidenceFactory {

    create(
        decision:MysticOSGovernanceDecisionRecord
    ):MysticOSGovernanceDecisionEvidence {

        if (
            !decision.sealed
        ){

            throw new Error(
                "Only sealed decisions can become governance evidence."
            );

        }

        return {

            decisionId:
                decision.decisionId,

            pairId:
                decision.pairId,

            decision:
                decision.decision,

            reason:
                decision.reason,

            confidence:
                decision.confidence,

            executionPermitted:
                decision.executionPermitted,

            dissentPresent:
                decision.dissentPresent,

            evidenceIds:[
                ...decision.evidenceIds
            ],

            sealed:true,

            generatedAt:
                Date.now()

        };

    }

}
"@ | Out-File `
    "$root/MysticOSGovernanceDecisionEvidence.ts" `
    -Encoding utf8

Write-Host "[7/7] Create Tests"

@"
import {
    MysticOSGovernanceDecisionEngine
} from "../MysticOSGovernanceDecisionEngine";

import {
    MysticOSGovernanceExecutionBoundary
} from "../MysticOSGovernanceExecutionBoundary";

import {
    MysticOSGovernanceDecisionRegistry
} from "../MysticOSGovernanceDecisionRegistry";

import {
    MysticOSGovernanceDecisionEvidenceFactory
} from "../MysticOSGovernanceDecisionEvidence";

export function MysticOSGovernanceDecisionGatewayTest(){

    const engine =
        new MysticOSGovernanceDecisionEngine();

    const boundary =
        new MysticOSGovernanceExecutionBoundary();

    const registry =
        new MysticOSGovernanceDecisionRegistry();

    const evidenceFactory =
        new MysticOSGovernanceDecisionEvidenceFactory();

    const context = {

        pairId:
            "pair-001",

        proposalId:
            "proposal-001",

        counterProposalId:
            "counter-001",

        evidenceReliability:
            86,

        evidenceSufficient:
            true,

        contradictionDetected:
            false,

        dissentPresent:
            false,

        conflictSeverity:
            "LOW" as const,

        constitutionCompliant:
            true,

        founderReviewRequired:
            false,

        riskScore:
            25,

        evidenceIds:[
            "evidence-001",
            "evidence-002"
        ]

    };

    const decision =
        engine.evaluate(
            context
        );

    registry.register(
        decision
    );

    if (
        decision.decision !==
        "ALLOW"
    ){

        throw new Error(
            "Strong evidence and low risk should produce ALLOW."
        );

    }

    if (
        !boundary.canExecute(
            decision
        )
    ){

        throw new Error(
            "ALLOW decision must permit execution."
        );

    }

    const evidence =
        evidenceFactory.create(
            decision
        );

    if (
        !evidence.sealed
    ){

        throw new Error(
            "Governance evidence must be sealed."
        );

    }

    const constitutionViolation =
        engine.evaluate({

            ...context,

            constitutionCompliant:
                false

        });

    if (
        constitutionViolation.decision !==
        "REJECT"
    ){

        throw new Error(
            "Constitution violation must always reject."
        );

    }

    if (
        boundary.canExecute(
            constitutionViolation
        )
    ){

        throw new Error(
            "Rejected governance decision must never execute."
        );

    }

    const highRisk =
        engine.evaluate({

            ...context,

            contradictionDetected:
                true,

            dissentPresent:
                true,

            conflictSeverity:
                "HIGH",

            riskScore:
                80

        });

    if (
        highRisk.decision !==
        "REVIEW"
    ){

        throw new Error(
            "High-risk contradiction must require review."
        );

    }

    const insufficient =
        engine.evaluate({

            ...context,

            evidenceReliability:
                40,

            evidenceSufficient:
                false

        });

    if (
        insufficient.decision !==
        "DEFER"
    ){

        throw new Error(
            "Insufficient evidence must defer."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-028 PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSGovernanceDecisionGateway.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-028 TypeScript validation failed."
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-028 Complete."
Write-Host ""