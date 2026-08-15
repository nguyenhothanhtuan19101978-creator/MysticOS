# tools/dev/mck-operation-architect-035-pair-evolution.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-035 ==="
Write-Host "Architect Pair Evolution"
Write-Host ""

$root = "src/core/agents/operations/architect/pair-evolution"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/7] Create Pair Evolution Contract"

@"
export interface MysticOSArchitectPairEvolutionProposal {

    proposalId:string;

    pairId:string;

    proposerId:string;

    reviewerId:string;

    capabilityId:string;

    proposedVersion:string;

    rationale:string;

    evidenceIds:string[];

    proposerConfidence:number;

    reviewerConfidence:number;

    proposerRisk:number;

    reviewerRisk:number;

    constitutionalIntegrity:boolean;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectPairEvolutionProposal.ts" `
    -Encoding utf8

Write-Host "[2/7] Create Pair Review Contract"

@"
export type MysticOSPairReviewDecision =
    | "SUPPORT"
    | "CHALLENGE"
    | "REJECT";

export interface MysticOSArchitectPairEvolutionReview {

    reviewId:string;

    proposalId:string;

    reviewerId:string;

    decision:MysticOSPairReviewDecision;

    confidence:number;

    riskAssessment:number;

    objections:string[];

    supportingEvidenceIds:string[];

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectPairEvolutionReview.ts" `
    -Encoding utf8

Write-Host "[3/7] Create Pair Evolution Governance"

@"
import type {
    MysticOSArchitectPairEvolutionProposal
} from "./MysticOSArchitectPairEvolutionProposal";

import type {
    MysticOSArchitectPairEvolutionReview
} from "./MysticOSArchitectPairEvolutionReview";

export type MysticOSPairEvolutionDecision =
    | "ALLOW"
    | "REVIEW"
    | "DENY";

export interface MysticOSArchitectPairEvolutionDecision {

    decisionId:string;

    proposalId:string;

    pairId:string;

    decision:MysticOSPairEvolutionDecision;

    reason:string;

    proposerSupported:boolean;

    reviewerSupported:boolean;

    dissentDetected:boolean;

    constitutionalIntegrity:boolean;

    createdAt:number;

    sealed:boolean;

}

export class MysticOSArchitectPairEvolutionGovernance {

    evaluate(
        proposal:MysticOSArchitectPairEvolutionProposal,
        review:MysticOSArchitectPairEvolutionReview
    ):MysticOSArchitectPairEvolutionDecision {

        if (
            !proposal.sealed ||
            !review.sealed
        ){

            throw new Error(
                "Pair evolution requires sealed proposal and review."
            );

        }

        if (
            proposal.proposerId ===
            proposal.reviewerId
        ){

            throw new Error(
                "Architect cannot review its own evolution."
            );

        }

        const proposerSupported =
            proposal.proposerConfidence >=
            70;

        const reviewerSupported =
            review.decision ===
            "SUPPORT";

        const dissentDetected =
            review.decision !==
            "SUPPORT";

        let decision:
            "ALLOW" |
            "REVIEW" |
            "DENY";

        let reason:string;

        if (
            !proposal.constitutionalIntegrity
        ){

            decision =
                "DENY";

            reason =
                "Pair evolution violates constitutional integrity.";

        }
        else if (
            review.decision ===
            "REJECT"
        ){

            decision =
                "DENY";

            reason =
                "Reviewing architect rejected the evolution.";

        }
        else if (
            review.decision ===
            "CHALLENGE"
        ){

            decision =
                "REVIEW";

            reason =
                "Reviewing architect detected unresolved dissent.";

        }
        else if (
            proposerSupported &&
            reviewerSupported &&
            review.confidence >= 70 &&
            proposal.evidenceIds.length >= 2
        ){

            decision =
                "ALLOW";

            reason =
                "Both architects support evidence-backed evolution.";

        }
        else {

            decision =
                "REVIEW";

            reason =
                "Pair does not yet have sufficient agreement.";

        }

        return {

            decisionId:
                proposal.proposalId +
                "-pair-decision-" +
                Date.now(),

            proposalId:
                proposal.proposalId,

            pairId:
                proposal.pairId,

            decision,

            reason,

            proposerSupported,

            reviewerSupported,

            dissentDetected,

            constitutionalIntegrity:
                proposal.constitutionalIntegrity,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectPairEvolutionGovernance.ts" `
    -Encoding utf8

Write-Host "[4/7] Create Pair Evolution Coordinator"

@"
import type {
    MysticOSArchitectPairEvolutionProposal
} from "./MysticOSArchitectPairEvolutionProposal";

import type {
    MysticOSArchitectPairEvolutionReview
} from "./MysticOSArchitectPairEvolutionReview";

import type {
    MysticOSArchitectPairEvolutionDecision
} from "./MysticOSArchitectPairEvolutionGovernance";

export class MysticOSArchitectPairEvolutionCoordinator {

    coordinate(
        proposal:MysticOSArchitectPairEvolutionProposal,
        review:MysticOSArchitectPairEvolutionReview,
        decision:MysticOSArchitectPairEvolutionDecision
    ){

        if (
            !proposal.sealed ||
            !review.sealed ||
            !decision.sealed
        ){

            throw new Error(
                "Pair evolution coordination requires sealed artifacts."
            );

        }

        return {

            pairId:
                proposal.pairId,

            proposalId:
                proposal.proposalId,

            proposerId:
                proposal.proposerId,

            reviewerId:
                proposal.reviewerId,

            capabilityId:
                proposal.capabilityId,

            decision:
                decision.decision,

            dissentDetected:
                decision.dissentDetected,

            executionAllowed:
                decision.decision ===
                "ALLOW",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectPairEvolutionCoordinator.ts" `
    -Encoding utf8

Write-Host "[5/7] Create Pair Evolution Registry"

@"
import type {
    MysticOSArchitectPairEvolutionProposal
} from "./MysticOSArchitectPairEvolutionProposal";

import type {
    MysticOSArchitectPairEvolutionReview
} from "./MysticOSArchitectPairEvolutionReview";

import type {
    MysticOSArchitectPairEvolutionDecision
} from "./MysticOSArchitectPairEvolutionGovernance";

export class MysticOSArchitectPairEvolutionRegistry {

    private readonly proposals =
        new Map<
            string,
            MysticOSArchitectPairEvolutionProposal
        >();

    private readonly reviews =
        new Map<
            string,
            MysticOSArchitectPairEvolutionReview
        >();

    private readonly decisions =
        new Map<
            string,
            MysticOSArchitectPairEvolutionDecision
        >();

    registerProposal(
        proposal:MysticOSArchitectPairEvolutionProposal
    ){

        this.proposals.set(
            proposal.proposalId,
            proposal
        );

        return proposal;

    }

    registerReview(
        review:MysticOSArchitectPairEvolutionReview
    ){

        this.reviews.set(
            review.reviewId,
            review
        );

        return review;

    }

    registerDecision(
        decision:MysticOSArchitectPairEvolutionDecision
    ){

        this.decisions.set(
            decision.decisionId,
            decision
        );

        return decision;

    }

    getPairHistory(
        pairId:string
    ){

        const proposals =
            [
                ...this.proposals.values()
            ].filter(
                proposal =>
                    proposal.pairId ===
                    pairId
            );

        const proposalIds =
            new Set(
                proposals.map(
                    proposal =>
                        proposal.proposalId
                )
            );

        return {

            proposals,

            reviews:
                [
                    ...this.reviews.values()
                ].filter(
                    review =>
                        proposalIds.has(
                            review.proposalId
                        )
                ),

            decisions:
                [
                    ...this.decisions.values()
                ].filter(
                    decision =>
                        proposalIds.has(
                            decision.proposalId
                        )
                )

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectPairEvolutionRegistry.ts" `
    -Encoding utf8

Write-Host "[6/7] Create Pair Evolution Tests"

@"
import {
    MysticOSArchitectPairEvolutionGovernance
} from "../MysticOSArchitectPairEvolutionGovernance";

import {
    MysticOSArchitectPairEvolutionCoordinator
} from "../MysticOSArchitectPairEvolutionCoordinator";

import {
    MysticOSArchitectPairEvolutionRegistry
} from "../MysticOSArchitectPairEvolutionRegistry";

export function MysticOSArchitectPairEvolutionTest(){

    const governance =
        new MysticOSArchitectPairEvolutionGovernance();

    const coordinator =
        new MysticOSArchitectPairEvolutionCoordinator();

    const registry =
        new MysticOSArchitectPairEvolutionRegistry();

    const proposal = {

        proposalId:
            "pair-evolution-001",

        pairId:
            "architect-pair-001",

        proposerId:
            "architect-A",

        reviewerId:
            "architect-B",

        capabilityId:
            "route-reasoning",

        proposedVersion:
            "v4",

        rationale:
            "Reality feedback indicates that route reasoning should incorporate historical schedule evidence.",

        evidenceIds:[
            "evidence-001",
            "evidence-002",
            "evidence-003"
        ],

        proposerConfidence:
            90,

        reviewerConfidence:
            85,

        proposerRisk:
            20,

        reviewerRisk:
            20,

        constitutionalIntegrity:
            true,

        createdAt:
            Date.now(),

        sealed:true

    };

    registry.registerProposal(
        proposal
    );

    const supportingReview = {

        reviewId:
            "review-001",

        proposalId:
            proposal.proposalId,

        reviewerId:
            "architect-B",

        decision:
            "SUPPORT" as const,

        confidence:
            85,

        riskAssessment:
            20,

        objections:[],

        supportingEvidenceIds:[
            "evidence-004"
        ],

        createdAt:
            Date.now(),

        sealed:true

    };

    registry.registerReview(
        supportingReview
    );

    const allowed =
        governance.evaluate(
            proposal,
            supportingReview
        );

    registry.registerDecision(
        allowed
    );

    if (
        allowed.decision !==
        "ALLOW"
    ){

        throw new Error(
            "Evidence-backed agreement between two architects must be allowed."
        );

    }

    if (
        allowed.dissentDetected
    ){

        throw new Error(
            "Supporting review must not produce dissent."
        );

    }

    const coordinated =
        coordinator.coordinate(
            proposal,
            supportingReview,
            allowed
        );

    if (
        !coordinated.executionAllowed
    ){

        throw new Error(
            "Allowed pair evolution must be executable."
        );

    }

    const challengeReview = {

        ...supportingReview,

        reviewId:
            "review-challenge",

        decision:
            "CHALLENGE" as const,

        confidence:
            90,

        objections:[
            "Historical evidence is not yet sufficient."
        ]

    };

    const challenged =
        governance.evaluate(
            proposal,
            challengeReview
        );

    if (
        challenged.decision !==
        "REVIEW"
    ){

        throw new Error(
            "Architect disagreement must trigger review."
        );

    }

    if (
        !challenged.dissentDetected
    ){

        throw new Error(
            "Challenge must be recorded as dissent."
        );

    }

    const rejectedProposal = {

        ...proposal,

        proposalId:
            "pair-evolution-rejected",

        reviewerId:
            "architect-B"

    };

    const rejectedReview = {

        ...supportingReview,

        proposalId:
            rejectedProposal.proposalId,

        decision:
            "REJECT" as const

    };

    const rejected =
        governance.evaluate(
            rejectedProposal,
            rejectedReview
        );

    if (
        rejected.decision !==
        "DENY"
    ){

        throw new Error(
            "Reviewer rejection must deny pair evolution."
        );

    }

    const unsafeProposal = {

        ...proposal,

        proposalId:
            "pair-evolution-unsafe",

        constitutionalIntegrity:
            false

    };

    const unsafeReview = {

        ...supportingReview,

        proposalId:
            unsafeProposal.proposalId

    };

    const unsafe =
        governance.evaluate(
            unsafeProposal,
            unsafeReview
        );

    if (
        unsafe.decision !==
        "DENY"
    ){

        throw new Error(
            "Constitutionally unsafe pair evolution must be denied."
        );

    }

    const history =
        registry.getPairHistory(
            "architect-pair-001"
        );

    if (
        history.proposals.length !==
        1
    ){

        throw new Error(
            "Pair evolution registry must preserve proposal history."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-035 PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectPairEvolution.test.ts" `
    -Encoding utf8

Write-Host "[7/7] Build Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-035 TypeScript validation failed."
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-035 Complete."
Write-Host ""