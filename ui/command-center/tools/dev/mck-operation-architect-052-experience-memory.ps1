# tools/dev/mck-operation-architect-052-experience-memory.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-052 ==="
Write-Host "Dual Architect Experience Memory & Counterfactual Learning"
Write-Host ""

$root = "src/core/agents/operations/architect/experience"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/7] Create Experience Contract"

@"
export type MysticOSArchitectExperienceOutcome =
    | "SUCCESS"
    | "MODIFIED"
    | "FAILED"
    | "ESCALATED";

export interface MysticOSArchitectExperience {

    experienceId:string;

    pairId:string;

    proposalId:string;

    decisionId:string;

    feedbackId:string;

    outcome:MysticOSArchitectExperienceOutcome;

    originalRationale:string;

    governanceRationale:string;

    conditions:string[];

    requiredChanges:string[];

    evidenceIds:string[];

    learningSignals:string[];

    counterfactualLesson:string;

    confidence:number;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectExperience.ts" `
    -Encoding utf8

Write-Host "[2/7] Create Counterfactual Contract"

@"
export interface MysticOSArchitectCounterfactualLesson {

    lessonId:string;

    experienceId:string;

    pairId:string;

    question:string;

    observedOutcome:string;

    alternativePath:string;

    expectedDifference:string;

    lesson:string;

    confidence:number;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectCounterfactualLesson.ts" `
    -Encoding utf8

Write-Host "[3/7] Create Experience Memory Engine"

@"
import type {
    MysticOSArchitectGovernanceResponse
} from "../feedback/MysticOSArchitectGovernanceResponse";

import type {
    MysticOSArchitectFeedbackEvent
} from "../feedback/MysticOSArchitectFeedbackEvent";

import type {
    MysticOSArchitectExperience
} from "./MysticOSArchitectExperience";

export class MysticOSArchitectExperienceMemoryEngine {

    record(
        response:MysticOSArchitectGovernanceResponse,
        feedback:MysticOSArchitectFeedbackEvent,
        originalRationale:string
    ):MysticOSArchitectExperience {

        if (
            !response.sealed ||
            !feedback.sealed
        ){

            throw new Error(
                "Only sealed governance artifacts may enter experience memory."
            );

        }

        let outcome:
            "SUCCESS"
            | "MODIFIED"
            | "FAILED"
            | "ESCALATED";

        switch (
            feedback.outcome
        ){

            case "ACCEPTED":
                outcome = "SUCCESS";
                break;

            case "MODIFIED":
                outcome = "MODIFIED";
                break;

            case "REJECTED":
                outcome = "FAILED";
                break;

            case "ESCALATED":
                outcome = "ESCALATED";
                break;

        }

        const counterfactualLesson =
            this.buildCounterfactualLesson(
                outcome,
                feedback
            );

        return {

            experienceId:
                feedback.feedbackId +
                "-experience-" +
                Date.now(),

            pairId:
                feedback.pairId,

            proposalId:
                feedback.proposalId,

            decisionId:
                feedback.decisionId,

            feedbackId:
                feedback.feedbackId,

            outcome,

            originalRationale,

            governanceRationale:
                feedback.governanceRationale,

            conditions:
                [
                    ...feedback.conditions
                ],

            requiredChanges:
                [
                    ...feedback.requiredChanges
                ],

            evidenceIds:
                [
                    ...feedback.evidenceIds
                ],

            learningSignals:
                [
                    ...feedback.learningSignals
                ],

            counterfactualLesson,

            confidence:
                response.confidence,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

    private buildCounterfactualLesson(
        outcome:
            "SUCCESS"
            | "MODIFIED"
            | "FAILED"
            | "ESCALATED",
        feedback:MysticOSArchitectFeedbackEvent
    ){

        switch (
            outcome
        ){

            case "SUCCESS":

                return
                    "Preserve the reasoning pattern while verifying that the same evidence conditions remain valid.";

            case "MODIFIED":

                return
                    "The reasoning direction was useful, but future proposals should incorporate governance constraints before submission.";

            case "FAILED":

                return
                    "Do not repeat the rejected reasoning path without materially new evidence or a changed architectural context.";

            case "ESCALATED":

                return
                    "When authoritative evidence is insufficient or conflicting, escalate rather than infer missing intent.";

        }

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectExperienceMemoryEngine.ts" `
    -Encoding utf8

Write-Host "[4/7] Create Counterfactual Engine"

@"
import type {
    MysticOSArchitectExperience
} from "./MysticOSArchitectExperience";

import type {
    MysticOSArchitectCounterfactualLesson
} from "./MysticOSArchitectCounterfactualLesson";

export class MysticOSArchitectCounterfactualLearningEngine {

    derive(
        experience:MysticOSArchitectExperience,
        alternativePath:string
    ):MysticOSArchitectCounterfactualLesson {

        if (
            !experience.sealed
        ){

            throw new Error(
                "Unsealed experience cannot produce a counterfactual lesson."
            );

        }

        if (
            !alternativePath.trim()
        ){

            throw new Error(
                "Counterfactual alternative path is required."
            );

        }

        return {

            lessonId:
                experience.experienceId +
                "-lesson-" +
                Date.now(),

            experienceId:
                experience.experienceId,

            pairId:
                experience.pairId,

            question:
                "What should the architect pair change if the same architectural situation occurs again?",

            observedOutcome:
                experience.outcome,

            alternativePath,

            expectedDifference:
                experience.outcome ===
                "SUCCESS"

                    ? "Maintain the successful reasoning path while validating evidence freshness."

                    : "The alternative path should address the governance or evidence weakness identified by the observed outcome.",

            lesson:
                experience.counterfactualLesson,

            confidence:
                experience.confidence,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectCounterfactualLearningEngine.ts" `
    -Encoding utf8

Write-Host "[5/7] Create Experience Registry"

@"
import type {
    MysticOSArchitectExperience
} from "./MysticOSArchitectExperience";

export class MysticOSArchitectExperienceRegistry {

    private readonly experiences =
        new Map<
            string,
            MysticOSArchitectExperience
        >();

    register(
        experience:MysticOSArchitectExperience
    ){

        if (
            !experience.sealed
        ){

            throw new Error(
                "Only sealed experiences may be registered."
            );

        }

        this.experiences.set(
            experience.experienceId,
            experience
        );

        return experience;

    }

    getForPair(
        pairId:string
    ){

        return [
            ...this.experiences.values()
        ].filter(
            experience =>
                experience.pairId ===
                pairId
        );

    }

    getSuccessful(
        pairId:string
    ){

        return this.getForPair(
            pairId
        ).filter(
            experience =>
                experience.outcome ===
                "SUCCESS"
        );

    }

    getFailed(
        pairId:string
    ){

        return this.getForPair(
            pairId
        ).filter(
            experience =>
                experience.outcome ===
                "FAILED"
        );

    }

    getEscalated(
        pairId:string
    ){

        return this.getForPair(
            pairId
        ).filter(
            experience =>
                experience.outcome ===
                "ESCALATED"
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectExperienceRegistry.ts" `
    -Encoding utf8

Write-Host "[6/7] Create Learning Adapter"

@"
import type {
    MysticOSArchitectExperience
} from "./MysticOSArchitectExperience";

export interface MysticOSArchitectExperienceSummary {

    pairId:string;

    total:number;

    successful:number;

    modified:number;

    failed:number;

    escalated:number;

    successRate:number;

    lessons:string[];

}

export class MysticOSArchitectExperienceLearningAdapter {

    summarize(
        pairId:string,
        experiences:MysticOSArchitectExperience[]
    ):MysticOSArchitectExperienceSummary {

        const relevant =
            experiences.filter(
                experience =>
                    experience.pairId ===
                    pairId
            );

        const total =
            relevant.length;

        const successful =
            relevant.filter(
                experience =>
                    experience.outcome ===
                    "SUCCESS"
            ).length;

        const modified =
            relevant.filter(
                experience =>
                    experience.outcome ===
                    "MODIFIED"
            ).length;

        const failed =
            relevant.filter(
                experience =>
                    experience.outcome ===
                    "FAILED"
            ).length;

        const escalated =
            relevant.filter(
                experience =>
                    experience.outcome ===
                    "ESCALATED"
            ).length;

        return {

            pairId,

            total,

            successful,

            modified,

            failed,

            escalated,

            successRate:
                total === 0
                    ? 0
                    : successful / total,

            lessons:
                relevant.map(
                    experience =>
                        experience.counterfactualLesson
                )

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectExperienceLearningAdapter.ts" `
    -Encoding utf8

Write-Host "[7/7] Create Tests"

@"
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
"@ | Out-File `
    "$root/tests/MysticOSArchitectExperienceMemory.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[VALIDATION] TypeScript"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-052"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-052 Complete."
Write-Host ""