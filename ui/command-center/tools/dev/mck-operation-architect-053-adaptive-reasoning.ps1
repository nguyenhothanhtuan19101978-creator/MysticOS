# tools/dev/mck-operation-architect-053-adaptive-reasoning.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-053 ==="
Write-Host "Adaptive Dual Architect Reasoning Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/adaptive"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/7] Create Adaptive Reasoning Contract"

@"
export type MysticOSArchitectReasoningAdjustment =
    | "REINFORCE"
    | "CAUTION"
    | "AVOID"
    | "ESCALATE";

export interface MysticOSArchitectAdaptiveReasoning {

    reasoningId:string;

    pairId:string;

    contextKey:string;

    adjustment:MysticOSArchitectReasoningAdjustment;

    priorExperienceIds:string[];

    lessons:string[];

    rationale:string;

    confidence:number;

    constitutionOverrideAllowed:boolean;

    founderIntentOverrideAllowed:boolean;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectAdaptiveReasoning.ts" `
    -Encoding utf8

Write-Host "[2/7] Create Experience Signal Contract"

@"
export interface MysticOSArchitectExperienceSignal {

    experienceId:string;

    pairId:string;

    contextKey:string;

    outcome:
        "SUCCESS"
        | "MODIFIED"
        | "FAILED"
        | "ESCALATED";

    lesson:string;

    confidence:number;

    evidenceIds:string[];

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectExperienceSignal.ts" `
    -Encoding utf8

Write-Host "[3/7] Create Adaptive Reasoning Engine"

@"
import type {
    MysticOSArchitectAdaptiveReasoning
} from "./MysticOSArchitectAdaptiveReasoning";

import type {
    MysticOSArchitectExperienceSignal
} from "./MysticOSArchitectExperienceSignal";

export class MysticOSArchitectAdaptiveReasoningEngine {

    derive(
        pairId:string,
        contextKey:string,
        signals:MysticOSArchitectExperienceSignal[]
    ):MysticOSArchitectAdaptiveReasoning {

        const relevant =
            signals.filter(
                signal =>
                    signal.sealed &&
                    signal.pairId ===
                    pairId &&
                    signal.contextKey ===
                    contextKey
            );

        if (
            relevant.length ===
            0
        ){

            return {

                reasoningId:
                    pairId +
                    "-adaptive-" +
                    Date.now(),

                pairId,

                contextKey,

                adjustment:
                    "ESCALATE",

                priorExperienceIds:[],

                lessons:
                    [
                        "No relevant experience exists; obtain new evidence before adapting reasoning."
                    ],

                rationale:
                    "Experience memory is insufficient for context-specific adaptation.",

                confidence:
                    0,

                constitutionOverrideAllowed:
                    false,

                founderIntentOverrideAllowed:
                    false,

                createdAt:
                    Date.now(),

                sealed:true

            };

        }

        const successful =
            relevant.filter(
                signal =>
                    signal.outcome ===
                    "SUCCESS"
            );

        const modified =
            relevant.filter(
                signal =>
                    signal.outcome ===
                    "MODIFIED"
            );

        const failed =
            relevant.filter(
                signal =>
                    signal.outcome ===
                    "FAILED"
            );

        const escalated =
            relevant.filter(
                signal =>
                    signal.outcome ===
                    "ESCALATED"
            );

        let adjustment:
            "REINFORCE"
            | "CAUTION"
            | "AVOID"
            | "ESCALATE";

        let rationale:string;

        let confidence:number;

        if (
            escalated.length >
            0
        ){

            adjustment =
                "ESCALATE";

            rationale =
                "Previous authoritative uncertainty requires renewed evidence rather than inferred intent.";

            confidence =
                90;

        }
        else if (
            failed.length >
            successful.length
        ){

            adjustment =
                "AVOID";

            rationale =
                "Repeated failed outcomes indicate that the previous reasoning pattern should not be reused without materially new evidence.";

            confidence =
                85;

        }
        else if (
            modified.length >
            successful.length
        ){

            adjustment =
                "CAUTION";

            rationale =
                "Governance repeatedly modified the reasoning path; future proposals should incorporate those constraints earlier.";

            confidence =
                80;

        }
        else {

            adjustment =
                "REINFORCE";

            rationale =
                "Successful experience supports reuse of the reasoning pattern while validating evidence freshness.";

            confidence =
                82;

        }

        return {

            reasoningId:
                pairId +
                "-adaptive-" +
                Date.now(),

            pairId,

            contextKey,

            adjustment,

            priorExperienceIds:
                relevant.map(
                    signal =>
                        signal.experienceId
                ),

            lessons:
                relevant.map(
                    signal =>
                        signal.lesson
                ),

            rationale,

            confidence,

            constitutionOverrideAllowed:
                false,

            founderIntentOverrideAllowed:
                false,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectAdaptiveReasoningEngine.ts" `
    -Encoding utf8

Write-Host "[4/7] Create Reasoning Guard"

@"
import type {
    MysticOSArchitectAdaptiveReasoning
} from "./MysticOSArchitectAdaptiveReasoning";

export class MysticOSArchitectAdaptiveReasoningGuard {

    validate(
        reasoning:MysticOSArchitectAdaptiveReasoning
    ){

        if (
            !reasoning.sealed
        ){

            return {

                allowed:false,

                reason:
                    "Unsealed adaptive reasoning cannot influence architect cognition."

            };

        }

        if (
            reasoning.constitutionOverrideAllowed
        ){

            return {

                allowed:false,

                reason:
                    "Experience cannot override Constitution."

            };

        }

        if (
            reasoning.founderIntentOverrideAllowed
        ){

            return {

                allowed:false,

                reason:
                    "Experience cannot override verified Founder Intent."

            };

        }

        return {

            allowed:true,

            reason:
                "Adaptive reasoning may influence cognition as non-authoritative experience evidence."

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectAdaptiveReasoningGuard.ts" `
    -Encoding utf8

Write-Host "[5/7] Create Pair Adaptation Adapter"

@"
import type {
    MysticOSArchitectAdaptiveReasoning
} from "./MysticOSArchitectAdaptiveReasoning";

export interface MysticOSArchitectPairAdaptation {

    pairId:string;

    primaryAdjustment:
        "REINFORCE"
        | "CAUTION"
        | "AVOID"
        | "ESCALATE";

    secondaryAdjustment:
        "REINFORCE"
        | "CAUTION"
        | "AVOID"
        | "ESCALATE";

    reasoningDifference:string;

    lessons:string[];

}

export class MysticOSArchitectPairAdaptationAdapter {

    combine(
        architectA:MysticOSArchitectAdaptiveReasoning,
        architectB:MysticOSArchitectAdaptiveReasoning
    ):MysticOSArchitectPairAdaptation {

        if (
            architectA.pairId !==
            architectB.pairId
        ){

            throw new Error(
                "Architect reasoning inputs must belong to the same pair."
            );

        }

        return {

            pairId:
                architectA.pairId,

            primaryAdjustment:
                architectA.adjustment,

            secondaryAdjustment:
                architectB.adjustment,

            reasoningDifference:
                architectA.adjustment ===
                architectB.adjustment

                    ? "Both architects share the same experience-derived adjustment."

                    : "Architects retain distinct experience-derived reasoning adjustments for adversarial comparison.",

            lessons:
                [
                    ...architectA.lessons,
                    ...architectB.lessons
                ]

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectPairAdaptationAdapter.ts" `
    -Encoding utf8

Write-Host "[6/7] Create Registry"

@"
import type {
    MysticOSArchitectAdaptiveReasoning
} from "./MysticOSArchitectAdaptiveReasoning";

export class MysticOSArchitectAdaptiveReasoningRegistry {

    private readonly reasoning =
        new Map<
            string,
            MysticOSArchitectAdaptiveReasoning
        >();

    register(
        reasoning:MysticOSArchitectAdaptiveReasoning
    ){

        if (
            !reasoning.sealed
        ){

            throw new Error(
                "Only sealed adaptive reasoning may be registered."
            );

        }

        this.reasoning.set(
            reasoning.reasoningId,
            reasoning
        );

        return reasoning;

    }

    getForPair(
        pairId:string
    ){

        return [
            ...this.reasoning.values()
        ].filter(
            reasoning =>
                reasoning.pairId ===
                pairId
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectAdaptiveReasoningRegistry.ts" `
    -Encoding utf8

Write-Host "[7/7] Create Tests"

@"
import {
    MysticOSArchitectAdaptiveReasoningEngine
} from "../MysticOSArchitectAdaptiveReasoningEngine";

import {
    MysticOSArchitectAdaptiveReasoningGuard
} from "../MysticOSArchitectAdaptiveReasoningGuard";

import {
    MysticOSArchitectPairAdaptationAdapter
} from "../MysticOSArchitectPairAdaptationAdapter";

import {
    MysticOSArchitectAdaptiveReasoningRegistry
} from "../MysticOSArchitectAdaptiveReasoningRegistry";

export function MysticOSArchitectAdaptiveReasoningTest(){

    const engine =
        new MysticOSArchitectAdaptiveReasoningEngine();

    const guard =
        new MysticOSArchitectAdaptiveReasoningGuard();

    const adapter =
        new MysticOSArchitectPairAdaptationAdapter();

    const registry =
        new MysticOSArchitectAdaptiveReasoningRegistry();

    const successfulSignals = [

        {

            experienceId:
                "exp-success-001",

            pairId:
                "pair-001",

            contextKey:
                "route-optimization",

            outcome:
                "SUCCESS" as const,

            lesson:
                "Staged rollout succeeded after Reality validation.",

            confidence:
                94,

            evidenceIds:
                [
                    "evidence-success"
                ],

            sealed:true

        }

    ];

    const reinforce =
        engine.derive(
            "pair-001",
            "route-optimization",
            successfulSignals
        );

    registry.register(
        reinforce
    );

    if (
        reinforce.adjustment !==
        "REINFORCE"
    ){

        throw new Error(
            "Successful experience should reinforce reasoning."
        );

    }

    if (
        !guard.validate(
            reinforce
        ).allowed
    ){

        throw new Error(
            "Valid adaptive reasoning should pass the guard."
        );

    }

    const failedSignals = [

        {

            experienceId:
                "exp-failed-001",

            pairId:
                "pair-001",

            contextKey:
                "route-optimization",

            outcome:
                "FAILED" as const,

            lesson:
                "Previous route strategy failed Reality verification.",

            confidence:
                91,

            evidenceIds:
                [
                    "evidence-failed"
                ],

            sealed:true

        },

        {

            experienceId:
                "exp-failed-002",

            pairId:
                "pair-001",

            contextKey:
                "route-optimization",

            outcome:
                "FAILED" as const,

            lesson:
                "Repeated route strategy failed.",

            confidence:
                89,

            evidenceIds:
                [
                    "evidence-failed-2"
                ],

            sealed:true

        }

    ];

    const avoid =
        engine.derive(
            "pair-001",
            "route-optimization",
            failedSignals
        );

    registry.register(
        avoid
    );

    if (
        avoid.adjustment !==
        "AVOID"
    ){

        throw new Error(
            "Repeated failure should produce AVOID."
        );

    }

    const escalationSignals = [

        {

            experienceId:
                "exp-escalated-001",

            pairId:
                "pair-001",

            contextKey:
                "route-optimization",

            outcome:
                "ESCALATED" as const,

            lesson:
                "Authoritative intent was unavailable.",

            confidence:
                92,

            evidenceIds:
                [],

            sealed:true

        }

    ];

    const escalate =
        engine.derive(
            "pair-001",
            "route-optimization",
            escalationSignals
        );

    registry.register(
        escalate
    );

    if (
        escalate.adjustment !==
        "ESCALATE"
    ){

        throw new Error(
            "Escalated experience should force renewed evidence."
        );

    }

    if (
        escalate.constitutionOverrideAllowed
    ){

        throw new Error(
            "Adaptive reasoning must never override Constitution."
        );

    }

    if (
        escalate.founderIntentOverrideAllowed
    ){

        throw new Error(
            "Adaptive reasoning must never override Founder Intent."
        );

    }

    const architectB =
        engine.derive(
            "pair-001",
            "route-optimization",
            successfulSignals
        );

    const pairAdaptation =
        adapter.combine(
            reinforce,
            architectB
        );

    if (
        pairAdaptation.pairId !==
        "pair-001"
    ){

        throw new Error(
            "Pair adaptation identity is invalid."
        );

    }

    if (
        pairAdaptation.lessons.length !==
        2
    ){

        throw new Error(
            "Both architects must contribute their experience lessons."
        );

    }

    const empty =
        engine.derive(
            "pair-001",
            "unknown-context",
            []
        );

    if (
        empty.adjustment !==
        "ESCALATE"
    ){

        throw new Error(
            "Unknown context must request new evidence."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-053 PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectAdaptiveReasoning.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[VALIDATION] TypeScript"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-053"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-053 Complete."
Write-Host ""