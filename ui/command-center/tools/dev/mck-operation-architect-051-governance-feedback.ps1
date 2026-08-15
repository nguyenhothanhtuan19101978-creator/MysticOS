# tools/dev/mck-operation-architect-051-governance-feedback.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-051 ==="
Write-Host "Governance Decision Response & Architect Feedback Loop"
Write-Host ""

$root = "src/core/agents/operations/architect/feedback"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/7] Create Governance Response Contract"

@"
export type MysticOSArchitectGovernanceResponseAction =
    | "ALLOW"
    | "CONDITIONAL"
    | "REJECT"
    | "ESCALATE";

export interface MysticOSArchitectGovernanceResponse {

    responseId:string;

    handoffId:string;

    proposalId:string;

    decisionId:string;

    pairId:string;

    action:MysticOSArchitectGovernanceResponseAction;

    rationale:string;

    conditions:string[];

    requiredChanges:string[];

    governanceEvidenceIds:string[];

    founderIntentVerified:boolean;

    confidence:number;

    feedbackRequired:boolean;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectGovernanceResponse.ts" `
    -Encoding utf8

Write-Host "[2/7] Create Feedback Event Contract"

@"
export type MysticOSArchitectFeedbackOutcome =
    | "ACCEPTED"
    | "MODIFIED"
    | "REJECTED"
    | "ESCALATED";

export interface MysticOSArchitectFeedbackEvent {

    feedbackId:string;

    pairId:string;

    proposalId:string;

    decisionId:string;

    responseId:string;

    outcome:MysticOSArchitectFeedbackOutcome;

    governanceRationale:string;

    conditions:string[];

    requiredChanges:string[];

    evidenceIds:string[];

    learningSignals:string[];

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectFeedbackEvent.ts" `
    -Encoding utf8

Write-Host "[3/7] Create Response Processor"

@"
import type {
    MysticOSArchitectGovernanceResponse
} from "./MysticOSArchitectGovernanceResponse";

import type {
    MysticOSArchitectFeedbackEvent
} from "./MysticOSArchitectFeedbackEvent";

export class MysticOSArchitectGovernanceResponseProcessor {

    process(
        response:MysticOSArchitectGovernanceResponse
    ):MysticOSArchitectFeedbackEvent {

        if (
            !response.sealed
        ){

            throw new Error(
                "Unsealed governance response cannot enter architect feedback."
            );

        }

        let outcome:
            "ACCEPTED"
            | "MODIFIED"
            | "REJECTED"
            | "ESCALATED";

        let learningSignals:string[];

        switch (
            response.action
        ){

            case "ALLOW":

                outcome =
                    "ACCEPTED";

                learningSignals =
                    [
                        "Architect proposal aligned with governance.",
                        "Preserve successful reasoning path.",
                        "Record evidence-to-decision relationship."
                    ];

                break;

            case "CONDITIONAL":

                outcome =
                    "MODIFIED";

                learningSignals =
                    [
                        "Architect reasoning was directionally valid.",
                        "Governance constraints must become future planning inputs.",
                        "Conditions must be incorporated into subsequent proposals."
                    ];

                break;

            case "REJECT":

                outcome =
                    "REJECTED";

                learningSignals =
                    [
                        "Architect proposal failed governance requirements.",
                        "Record rejection rationale.",
                        "Avoid repeating rejected reasoning without new evidence."
                    ];

                break;

            case "ESCALATE":

                outcome =
                    "ESCALATED";

                learningSignals =
                    [
                        "Evidence was insufficient or conflicting.",
                        "Do not infer missing governance intent.",
                        "Escalation becomes a future evidence requirement."
                    ];

                break;

        }

        return {

            feedbackId:
                response.responseId +
                "-feedback-" +
                Date.now(),

            pairId:
                response.pairId,

            proposalId:
                response.proposalId,

            decisionId:
                response.decisionId,

            responseId:
                response.responseId,

            outcome,

            governanceRationale:
                response.rationale,

            conditions:
                [
                    ...response.conditions
                ],

            requiredChanges:
                [
                    ...response.requiredChanges
                ],

            evidenceIds:
                [
                    ...response.governanceEvidenceIds
                ],

            learningSignals,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectGovernanceResponseProcessor.ts" `
    -Encoding utf8

Write-Host "[4/7] Create Feedback Boundary"

@"
import type {
    MysticOSArchitectFeedbackEvent
} from "./MysticOSArchitectFeedbackEvent";

export class MysticOSArchitectFeedbackBoundary {

    canEnterLearning(
        feedback:MysticOSArchitectFeedbackEvent
    ){

        if (
            !feedback.sealed
        ){

            return {

                allowed:false,

                reason:
                    "Unsealed feedback cannot enter architect learning."

            };

        }

        if (
            feedback.learningSignals.length ===
            0
        ){

            return {

                allowed:false,

                reason:
                    "Feedback must contain at least one learning signal."

            };

        }

        return {

            allowed:true,

            reason:
                "Governance feedback is structurally valid for architect learning."

        };

    }

    requiresReplanning(
        feedback:MysticOSArchitectFeedbackEvent
    ){

        return (
            feedback.outcome ===
            "MODIFIED" ||
            feedback.outcome ===
            "REJECTED" ||
            feedback.outcome ===
            "ESCALATED"
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectFeedbackBoundary.ts" `
    -Encoding utf8

Write-Host "[5/7] Create Feedback Registry"

@"
import type {
    MysticOSArchitectFeedbackEvent
} from "./MysticOSArchitectFeedbackEvent";

export class MysticOSArchitectFeedbackRegistry {

    private readonly events =
        new Map<
            string,
            MysticOSArchitectFeedbackEvent
        >();

    register(
        event:MysticOSArchitectFeedbackEvent
    ){

        if (
            !event.sealed
        ){

            throw new Error(
                "Only sealed feedback may be registered."
            );

        }

        this.events.set(
            event.feedbackId,
            event
        );

        return event;

    }

    getForPair(
        pairId:string
    ){

        return [
            ...this.events.values()
        ].filter(
            event =>
                event.pairId ===
                pairId
        );

    }

    getRejected(
        pairId:string
    ){

        return this.getForPair(
            pairId
        ).filter(
            event =>
                event.outcome ===
                "REJECTED"
        );

    }

    getModified(
        pairId:string
    ){

        return this.getForPair(
            pairId
        ).filter(
            event =>
                event.outcome ===
                "MODIFIED"
        );

    }

    getEscalated(
        pairId:string
    ){

        return this.getForPair(
            pairId
        ).filter(
            event =>
                event.outcome ===
                "ESCALATED"
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectFeedbackRegistry.ts" `
    -Encoding utf8

Write-Host "[6/7] Create Pair Feedback Adapter"

@"
import type {
    MysticOSArchitectFeedbackEvent
} from "./MysticOSArchitectFeedbackEvent";

export interface MysticOSArchitectPairFeedback {

    pairId:string;

    feedbackCount:number;

    accepted:number;

    modified:number;

    rejected:number;

    escalated:number;

    latestOutcome:
        "ACCEPTED"
        | "MODIFIED"
        | "REJECTED"
        | "ESCALATED"
        | null;

    learningSignals:string[];

}

export class MysticOSArchitectPairFeedbackAdapter {

    summarize(
        pairId:string,
        events:MysticOSArchitectFeedbackEvent[]
    ):MysticOSArchitectPairFeedback {

        const relevant =
            events.filter(
                event =>
                    event.pairId ===
                    pairId
            );

        const latest =
            relevant[
                relevant.length - 1
            ];

        return {

            pairId,

            feedbackCount:
                relevant.length,

            accepted:
                relevant.filter(
                    event =>
                        event.outcome ===
                        "ACCEPTED"
                ).length,

            modified:
                relevant.filter(
                    event =>
                        event.outcome ===
                        "MODIFIED"
                ).length,

            rejected:
                relevant.filter(
                    event =>
                        event.outcome ===
                        "REJECTED"
                ).length,

            escalated:
                relevant.filter(
                    event =>
                        event.outcome ===
                        "ESCALATED"
                ).length,

            latestOutcome:
                latest?.outcome ??
                null,

            learningSignals:
                relevant.flatMap(
                    event =>
                        event.learningSignals
                )

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectPairFeedbackAdapter.ts" `
    -Encoding utf8

Write-Host "[7/7] Create Tests"

@"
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
"@ | Out-File `
    "$root/tests/MysticOSArchitectGovernanceFeedback.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[VALIDATION] TypeScript"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-051"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-051 Complete."
Write-Host ""