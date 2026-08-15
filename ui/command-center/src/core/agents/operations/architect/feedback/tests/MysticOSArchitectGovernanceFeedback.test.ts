import {
    MysticOSArchitectGovernanceResponseProcessor
} from "../MysticOSArchitectGovernanceResponseProcessor";

import {
    MysticOSArchitectFeedbackBoundary
} from "../MysticOSArchitectFeedbackBoundary";

import {
    MysticOSArchitectFeedbackRegistry
} from "../MysticOSArchitectFeedbackRegistry";

import {
    MysticOSArchitectPairFeedbackAdapter
} from "../MysticOSArchitectPairFeedbackAdapter";

export function MysticOSArchitectGovernanceFeedbackTest(){

    const processor =
        new MysticOSArchitectGovernanceResponseProcessor();

    const boundary =
        new MysticOSArchitectFeedbackBoundary();

    const registry =
        new MysticOSArchitectFeedbackRegistry();

    const allow =
        processor.process({

            responseId:
                "response-allow",

            handoffId:
                "handoff-001",

            proposalId:
                "proposal-001",

            decisionId:
                "decision-001",

            pairId:
                "pair-001",

            action:
                "ALLOW",

            rationale:
                "Proposal satisfies governance requirements.",

            conditions:[],

            requiredChanges:[],

            governanceEvidenceIds:
                [
                    "gov-evidence-001"
                ],

            founderIntentVerified:
                true,

            confidence:
                96,

            feedbackRequired:
                true,

            createdAt:
                Date.now(),

            sealed:true

        });

    registry.register(
        allow
    );

    if (
        allow.outcome !==
        "ACCEPTED"
    ){

        throw new Error(
            "ALLOW must become ACCEPTED feedback."
        );

    }

    if (
        !boundary.canEnterLearning(
            allow
        ).allowed
    ){

        throw new Error(
            "Valid governance feedback must enter learning."
        );

    }

    if (
        boundary.requiresReplanning(
            allow
        )
    ){

        throw new Error(
            "Accepted proposal should not require mandatory replanning."
        );

    }

    const conditional =
        processor.process({

            responseId:
                "response-conditional",

            handoffId:
                "handoff-002",

            proposalId:
                "proposal-002",

            decisionId:
                "decision-002",

            pairId:
                "pair-001",

            action:
                "CONDITIONAL",

            rationale:
                "Proposal requires staged rollout.",

            conditions:
                [
                    "Stage rollout.",
                    "Verify Reality."
                ],

            requiredChanges:
                [
                    "Add rollback checkpoint."
                ],

            governanceEvidenceIds:
                [
                    "gov-evidence-002"
                ],

            founderIntentVerified:
                true,

            confidence:
                88,

            feedbackRequired:
                true,

            createdAt:
                Date.now(),

            sealed:true

        });

    registry.register(
        conditional
    );

    if (
        conditional.outcome !==
        "MODIFIED"
    ){

        throw new Error(
            "CONDITIONAL must become MODIFIED feedback."
        );

    }

    if (
        !boundary.requiresReplanning(
            conditional
        )
    ){

        throw new Error(
            "Modified proposals must require replanning."
        );

    }

    const rejected =
        processor.process({

            responseId:
                "response-reject",

            handoffId:
                "handoff-003",

            proposalId:
                "proposal-003",

            decisionId:
                "decision-003",

            pairId:
                "pair-001",

            action:
                "REJECT",

            rationale:
                "Insufficient Reality evidence.",

            conditions:[],

            requiredChanges:
                [
                    "Collect additional Reality evidence."
                ],

            governanceEvidenceIds:
                [
                    "gov-evidence-003"
                ],

            founderIntentVerified:
                false,

            confidence:
                91,

            feedbackRequired:
                true,

            createdAt:
                Date.now(),

            sealed:true

        });

    registry.register(
        rejected
    );

    if (
        !boundary.requiresReplanning(
            rejected
        )
    ){

        throw new Error(
            "Rejected proposal must require replanning."
        );

    }

    const escalated =
        processor.process({

            responseId:
                "response-escalate",

            handoffId:
                "handoff-004",

            proposalId:
                "proposal-004",

            decisionId:
                "decision-004",

            pairId:
                "pair-001",

            action:
                "ESCALATE",

            rationale:
                "Authoritative evidence conflict.",

            conditions:[],

            requiredChanges:[],

            governanceEvidenceIds:
                [],

            founderIntentVerified:
                false,

            confidence:
                60,

            feedbackRequired:
                true,

            createdAt:
                Date.now(),

            sealed:true

        });

    registry.register(
        escalated
    );

    if (
        escalated.outcome !==
        "ESCALATED"
    ){

        throw new Error(
            "ESCALATE must remain escalation feedback."
        );

    }

    const events =
        registry.getForPair(
            "pair-001"
        );

    const adapter =
        new MysticOSArchitectPairFeedbackAdapter();

    const summary =
        adapter.summarize(
            "pair-001",
            events
        );

    if (
        summary.feedbackCount !==
        4
    ){

        throw new Error(
            "Pair feedback count is incorrect."
        );

    }

    if (
        summary.accepted !==
        1
    ){

        throw new Error(
            "Accepted feedback count is incorrect."
        );

    }

    if (
        summary.modified !==
        1
    ){

        throw new Error(
            "Modified feedback count is incorrect."
        );

    }

    if (
        summary.rejected !==
        1
    ){

        throw new Error(
            "Rejected feedback count is incorrect."
        );

    }

    if (
        summary.escalated !==
        1
    ){

        throw new Error(
            "Escalated feedback count is incorrect."
        );

    }

    if (
        summary.latestOutcome !==
        "ESCALATED"
    ){

        throw new Error(
            "Latest pair outcome is incorrect."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-051 PASS";

}
