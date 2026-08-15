import {
    MysticOSArchitectExperienceMemoryEngine
} from "../MysticOSArchitectExperienceMemoryEngine";

import {
    MysticOSArchitectCounterfactualLearningEngine
} from "../MysticOSArchitectCounterfactualLearningEngine";

import {
    MysticOSArchitectExperienceRegistry
} from "../MysticOSArchitectExperienceRegistry";

import {
    MysticOSArchitectExperienceLearningAdapter
} from "../MysticOSArchitectExperienceLearningAdapter";

export function MysticOSArchitectExperienceMemoryTest(){

    const memory =
        new MysticOSArchitectExperienceMemoryEngine();

    const counterfactual =
        new MysticOSArchitectCounterfactualLearningEngine();

    const registry =
        new MysticOSArchitectExperienceRegistry();

    const adapter =
        new MysticOSArchitectExperienceLearningAdapter();

    const response = {

        responseId:
            "response-001",

        handoffId:
            "handoff-001",

        proposalId:
            "proposal-001",

        decisionId:
            "decision-001",

        pairId:
            "pair-001",

        action:
            "ALLOW" as const,

        rationale:
            "Governance approved the staged architecture.",

        conditions:[],

        requiredChanges:[],

        governanceEvidenceIds:
            [
                "gov-001"
            ],

        founderIntentVerified:
            true,

        confidence:
            94,

        feedbackRequired:
            true,

        createdAt:
            Date.now(),

        sealed:true

    };

    const feedback = {

        feedbackId:
            "feedback-001",

        pairId:
            "pair-001",

        proposalId:
            "proposal-001",

        decisionId:
            "decision-001",

        responseId:
            "response-001",

        outcome:
            "ACCEPTED" as const,

        governanceRationale:
            "Approved.",

        conditions:[],

        requiredChanges:[],

        evidenceIds:
            [
                "gov-001"
            ],

        learningSignals:
            [
                "Preserve successful reasoning path."
            ],

        createdAt:
            Date.now(),

        sealed:true

    };

    const experience =
        memory.record(
            response,
            feedback,
            "Use staged execution because evidence supports gradual rollout."
        );

    registry.register(
        experience
    );

    if (
        experience.outcome !==
        "SUCCESS"
    ){

        throw new Error(
            "ACCEPTED feedback must create SUCCESS experience."
        );

    }

    if (
        !experience.counterfactualLesson
    ){

        throw new Error(
            "Experience must contain a counterfactual lesson."
        );

    }

    const lesson =
        counterfactual.derive(
            experience,
            "Repeat staged execution only after validating evidence freshness."
        );

    if (
        !lesson.sealed
    ){

        throw new Error(
            "Counterfactual lesson must be sealed."
        );

    }

    if (
        lesson.experienceId !==
        experience.experienceId
    ){

        throw new Error(
            "Counterfactual lesson provenance is invalid."
        );

    }

    const modifiedFeedback = {

        ...feedback,

        feedbackId:
            "feedback-002",

        outcome:
            "MODIFIED" as const,

        conditions:
            [
                "Add rollback checkpoint."
            ],

        requiredChanges:
            [
                "Add Reality verification."
            ]

    };

    const modified =
        memory.record(
            {
                ...response,

                responseId:
                    "response-002",

                action:
                    "CONDITIONAL" as const

            },
            modifiedFeedback,
            "Proceed with staged rollout."
        );

    registry.register(
        modified
    );

    if (
        modified.outcome !==
        "MODIFIED"
    ){

        throw new Error(
            "CONDITIONAL feedback must create MODIFIED experience."
        );

    }

    const failedFeedback = {

        ...feedback,

        feedbackId:
            "feedback-003",

        outcome:
            "REJECTED" as const,

        governanceRationale:
            "Insufficient Reality evidence."

    };

    const failed =
        memory.record(
            {
                ...response,

                responseId:
                    "response-003",

                action:
                    "REJECT" as const,

                confidence:
                    90

            },
            failedFeedback,
            "Proceed based on architectural evidence."
        );

    registry.register(
        failed
    );

    if (
        failed.outcome !==
        "FAILED"
    ){

        throw new Error(
            "REJECTED feedback must create FAILED experience."
        );

    }

    const escalatedFeedback = {

        ...feedback,

        feedbackId:
            "feedback-004",

        outcome:
            "ESCALATED" as const,

        governanceRationale:
            "Founder Intent evidence unavailable."

    };

    const escalated =
        memory.record(
            {
                ...response,

                responseId:
                    "response-004",

                action:
                    "ESCALATE" as const,

                founderIntentVerified:
                    false,

                confidence:
                    60

            },
            escalatedFeedback,
            "Architects could not establish authoritative direction."
        );

    registry.register(
        escalated
    );

    if (
        escalated.outcome !==
        "ESCALATED"
    ){

        throw new Error(
            "ESCALATED feedback must create ESCALATED experience."
        );

    }

    const summary =
        adapter.summarize(
            "pair-001",
            registry.getForPair(
                "pair-001"
            )
        );

    if (
        summary.total !==
        4
    ){

        throw new Error(
            "Experience count is incorrect."
        );

    }

    if (
        summary.successful !==
        1
    ){

        throw new Error(
            "Successful experience count is incorrect."
        );

    }

    if (
        summary.modified !==
        1
    ){

        throw new Error(
            "Modified experience count is incorrect."
        );

    }

    if (
        summary.failed !==
        1
    ){

        throw new Error(
            "Failed experience count is incorrect."
        );

    }

    if (
        summary.escalated !==
        1
    ){

        throw new Error(
            "Escalated experience count is incorrect."
        );

    }

    if (
        summary.successRate !==
        0.25
    ){

        throw new Error(
            "Experience success rate is incorrect."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-052 PASS";

}
