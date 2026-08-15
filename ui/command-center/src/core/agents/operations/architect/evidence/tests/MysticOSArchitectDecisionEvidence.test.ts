import {
    MysticOSArchitectDecisionEvidenceBuilder
} from "../MysticOSArchitectDecisionEvidenceBuilder";

import {
    MysticOSArchitectGovernanceHandoffBuilder
} from "../MysticOSArchitectGovernanceHandoffBuilder";

import {
    MysticOSArchitectDecisionEvidenceBoundary
} from "../MysticOSArchitectDecisionEvidenceBoundary";

import {
    MysticOSArchitectGovernanceHandoffBoundary
} from "../MysticOSArchitectGovernanceHandoffBoundary";

import {
    MysticOSArchitectGovernanceHandoffRegistry
} from "../MysticOSArchitectGovernanceHandoffRegistry";

export function MysticOSArchitectDecisionEvidenceTest(){

    const evidenceBuilder =
        new MysticOSArchitectDecisionEvidenceBuilder();

    const handoffBuilder =
        new MysticOSArchitectGovernanceHandoffBuilder();

    const evidenceBoundary =
        new MysticOSArchitectDecisionEvidenceBoundary();

    const handoffBoundary =
        new MysticOSArchitectGovernanceHandoffBoundary();

    const registry =
        new MysticOSArchitectGovernanceHandoffRegistry();

    const dissent = {

        dissentId:
            "dissent-001",

        pairId:
            "pair-001",

        propositionId:
            "proposal-001",

        advocateArgumentId:
            "argument-a",

        challengerArgumentId:
            "argument-b",

        severity:
            "MEDIUM" as const,

        conflict:
            "Rollback risk.",

        counterexample:
            "Rollback capability may be incomplete.",

        evidenceIds:
            [
                "evidence-a",
                "evidence-b"
            ],

        unresolved:true,

        requiresArbitration:false,

        createdAt:
            Date.now(),

        sealed:true

    };

    const resolution = {

        resolutionId:
            "resolution-001",

        pairId:
            "pair-001",

        dissentId:
            "dissent-001",

        status:
            "RESOLVED" as const,

        acceptedProposition:
            "Proceed with staged rollout.",

        rejectedProposition:
            null,

        evidenceIds:
            [
                "evidence-resolution"
            ],

        unresolvedQuestions:[],

        conditions:
            [
                "Verify rollback capability."
            ],

        rationale:
            "Evidence supports bounded rollout.",

        confidence:
            84,

        arbitrationRequired:
            false,

        createdAt:
            Date.now(),

        sealed:true

    };

    const consensus = {

        consensusId:
            "consensus-001",

        pairId:
            "pair-001",

        resolutionId:
            "resolution-001",

        proposition:
            "Proceed with staged rollout.",

        supportingEvidenceIds:
            [
                "evidence-consensus"
            ],

        conditions:
            [
                "Verify rollback capability."
            ],

        dissentPreserved:
            true,

        confidence:
            84,

        governanceReady:
            true,

        createdAt:
            Date.now(),

        sealed:true

    };

    const evidence =
        evidenceBuilder.build(
            dissent,
            resolution,
            consensus
        );

    if (
        evidence.evidenceIds.length !==
        4
    ){

        throw new Error(
            "Evidence provenance aggregation is incorrect."
        );

    }

    if (
        !evidence.dissentPreserved
    ){

        throw new Error(
            "Dissent provenance must be preserved."
        );

    }

    if (
        !evidence.governanceRequired
    ){

        throw new Error(
            "Governance must remain required."
        );

    }

    if (
        !evidenceBoundary.validate(
            evidence
        ).allowed
    ){

        throw new Error(
            "Valid evidence package should pass boundary."
        );

    }

    const handoff =
        handoffBuilder.build(
            evidence
        );

    registry.register(
        handoff
    );

    if (
        handoff.architectAuthority !==
        "ADVISORY_ONLY"
    ){

        throw new Error(
            "Architect authority must remain advisory."
        );

    }

    if (
        handoff.executionAuthorized
    ){

        throw new Error(
            "Architects must never authorize execution."
        );

    }

    if (
        !handoffBoundary.validate(
            handoff
        ).allowed
    ){

        throw new Error(
            "Governance handoff should pass boundary."
        );

    }

    const criticalResolution = {

        ...resolution,

        resolutionId:
            "resolution-critical",

        status:
            "ARBITRATION_REQUIRED" as const,

        acceptedProposition:
            null,

        arbitrationRequired:
            true,

        unresolvedQuestions:
            [
                "Constitutional arbitration required."
            ]

    };

    const criticalEvidence =
        evidenceBuilder.build(
            {
                ...dissent,

                dissentId:
                    "dissent-critical",

                severity:
                    "CRITICAL" as const,

                requiresArbitration:true

            },
            criticalResolution,
            null
        );

    if (
        !criticalEvidence.constitutionalArbitrationRequired
    ){

        throw new Error(
            "Critical dissent must require constitutional arbitration."
        );

    }

    if (
        !criticalEvidence.founderIntentVerificationRequired
    ){

        throw new Error(
            "Critical arbitration must require Founder Intent verification."
        );

    }

    if (
        registry
            .getForPair(
                "pair-001"
            )
            .length !==
        1
    ){

        throw new Error(
            "Governance handoff registry is incorrect."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-056 PASS";

}
