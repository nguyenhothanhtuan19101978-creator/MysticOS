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
