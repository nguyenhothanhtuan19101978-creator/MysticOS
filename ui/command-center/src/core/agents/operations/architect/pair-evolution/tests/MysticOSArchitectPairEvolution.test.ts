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
