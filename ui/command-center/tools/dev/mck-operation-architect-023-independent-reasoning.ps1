# tools/dev/mck-operation-architect-023-independent-reasoning.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-023 ==="
Write-Host "Dual Architect Independent Reasoning Runtime"
Write-Host ""

$root = "src/core/agents/operations/architect/independent-reasoning"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/6] Create Observation Contract"

@"
export interface MysticOSArchitectObservation {

    observationId:string;

    pairId:string;

    architectId:string;

    sourceId:string;

    realitySnapshot:string;

    observations:string[];

    evidenceIds:string[];

    observedAt:number;

}
"@ | Out-File `
    "$root/MysticOSArchitectObservation.ts" `
    -Encoding utf8

Write-Host "[2/6] Create Reasoning Contract"

@"
export interface MysticOSArchitectReasoning {

    reasoningId:string;

    pairId:string;

    architectId:string;

    observationId:string;

    hypothesis:string;

    assumptions:string[];

    reasoning:string[];

    confidence:number;

    generatedAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectReasoning.ts" `
    -Encoding utf8

Write-Host "[3/6] Create Independent Reasoning Context"

@"
import type {
    MysticOSArchitectObservation
} from "./MysticOSArchitectObservation";

export interface MysticOSArchitectIndependentContext {

    pairId:string;

    architectId:string;

    observation:
        MysticOSArchitectObservation;

    priorReasoningVisible:boolean;

    reasoningStartedAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectIndependentContext.ts" `
    -Encoding utf8

Write-Host "[4/6] Create Runtime"

@"
import type {
    MysticOSArchitectObservation
} from "./MysticOSArchitectObservation";

import type {
    MysticOSArchitectReasoning
} from "./MysticOSArchitectReasoning";

import type {
    MysticOSArchitectIndependentContext
} from "./MysticOSArchitectIndependentContext";

export class MysticOSArchitectIndependentReasoningRuntime {

    private readonly contexts =
        new Map<
            string,
            MysticOSArchitectIndependentContext
        >();

    private readonly reasoning =
        new Map<
            string,
            MysticOSArchitectReasoning
        >();

    begin(
        observation:
            MysticOSArchitectObservation
    ):MysticOSArchitectIndependentContext {

        const context:
            MysticOSArchitectIndependentContext = {

            pairId:
                observation.pairId,

            architectId:
                observation.architectId,

            observation,

            priorReasoningVisible:
                false,

            reasoningStartedAt:
                Date.now(),

            sealed:
                false

        };

        this.contexts.set(
            this.key(
                observation.pairId,
                observation.architectId
            ),
            context
        );

        return context;

    }

    reason(
        context:
            MysticOSArchitectIndependentContext,

        hypothesis:string,

        assumptions:string[],

        reasoningSteps:string[],

        confidence:number
    ):MysticOSArchitectReasoning {

        if (
            context.sealed
        ){

            throw new Error(
                "Reasoning context is already sealed."
            );

        }

        if (
            context.priorReasoningVisible
        ){

            throw new Error(
                "Independent reasoning cannot start after prior reasoning exposure."
            );

        }

        const boundedConfidence =
            Math.max(
                0,
                Math.min(
                    100,
                    confidence
                )
            );

        const result:
            MysticOSArchitectReasoning = {

            reasoningId:
                context.architectId +
                "-" +
                context.observation.observationId,

            pairId:
                context.pairId,

            architectId:
                context.architectId,

            observationId:
                context.observation.observationId,

            hypothesis,

            assumptions:[
                ...assumptions
            ],

            reasoning:[
                ...reasoningSteps
            ],

            confidence:
                boundedConfidence,

            generatedAt:
                Date.now(),

            sealed:
                true

        };

        const sealedContext = {

            ...context,

            sealed:
                true

        };

        this.contexts.set(
            this.key(
                context.pairId,
                context.architectId
            ),
            sealedContext
        );

        this.reasoning.set(
            result.reasoningId,
            result
        );

        return result;

    }

    getReasoning(
        reasoningId:string
    ){

        return this.reasoning.get(
            reasoningId
        );

    }

    getContext(
        pairId:string,
        architectId:string
    ){

        return this.contexts.get(
            this.key(
                pairId,
                architectId
            )
        );

    }

    exposeToDeliberation(
        pairId:string
    ){

        const results =
            [
                ...this.reasoning.values()
            ].filter(
                result =>
                    result.pairId ===
                    pairId
            );

        if (
            results.length < 2
        ){

            throw new Error(
                "Deliberation requires independent reasoning from both architects."
            );

        }

        const architectIds =
            new Set(
                results.map(
                    result =>
                        result.architectId
                )
            );

        if (
            architectIds.size < 2
        ){

            throw new Error(
                "Deliberation requires two distinct architect identities."
            );

        }

        return results;

    }

    private key(
        pairId:string,
        architectId:string
    ){

        return (
            pairId +
            "::" +
            architectId
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectIndependentReasoningRuntime.ts" `
    -Encoding utf8

Write-Host "[5/6] Create Observation Factory"

@"
export class MysticOSArchitectObservationFactory {

    create(
        pairId:string,
        architectId:string,
        sourceId:string,
        realitySnapshot:string,
        observations:string[],
        evidenceIds:string[] = []
    ){

        return {

            observationId:
                architectId +
                "-observation-" +
                Date.now(),

            pairId,

            architectId,

            sourceId,

            realitySnapshot,

            observations:[
                ...observations
            ],

            evidenceIds:[
                ...evidenceIds
            ],

            observedAt:
                Date.now()

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectObservationFactory.ts" `
    -Encoding utf8

Write-Host "[6/6] Create Tests"

@"
import {
    MysticOSArchitectIndependentReasoningRuntime
} from "../MysticOSArchitectIndependentReasoningRuntime";

import {
    MysticOSArchitectObservationFactory
} from "../MysticOSArchitectObservationFactory";

export function MysticOSArchitectIndependentReasoningTest(){

    const factory =
        new MysticOSArchitectObservationFactory();

    const runtime =
        new MysticOSArchitectIndependentReasoningRuntime();

    const observationA =
        factory.create(

            "pair-001",

            "architect-001-A",

            "reality-001",

            "Operational worksheet reality snapshot.",

            [
                "Route demand increased.",
                "Vehicle utilization is uneven."
            ],

            [
                "evidence-001",
                "evidence-002"
            ]

        );

    const observationB =
        factory.create(

            "pair-001",

            "architect-001-B",

            "reality-001",

            "Operational worksheet reality snapshot.",

            [
                "Route demand increased.",
                "Vehicle utilization is uneven."
            ],

            [
                "evidence-001",
                "evidence-002"
            ]

        );

    const contextA =
        runtime.begin(
            observationA
        );

    const contextB =
        runtime.begin(
            observationB
        );

    if (
        contextA.priorReasoningVisible
    ){

        throw new Error(
            "Architect A must begin with isolated reasoning."
        );

    }

    if (
        contextB.priorReasoningVisible
    ){

        throw new Error(
            "Architect B must begin with isolated reasoning."
        );

    }

    const reasoningA =
        runtime.reason(

            contextA,

            "Demand should be redistributed across available capacity.",

            [
                "Demand increase is persistent."
            ],

            [
                "Compare route demand.",
                "Compare available capacity.",
                "Identify imbalance."
            ],

            82

        );

    const reasoningB =
        runtime.reason(

            contextB,

            "Demand increase may be temporary and should not immediately trigger redistribution.",

            [
                "Current observation window is limited."
            ],

            [
                "Check historical baseline.",
                "Check duration of demand change.",
                "Avoid premature structural changes."
            ],

            74

        );

    if (
        !reasoningA.sealed ||
        !reasoningB.sealed
    ){

        throw new Error(
            "Independent reasoning must be sealed."
        );

    }

    if (
        reasoningA.architectId ===
        reasoningB.architectId
    ){

        throw new Error(
            "Independent reasoning requires distinct architects."
        );

    }

    if (
        reasoningA.hypothesis ===
        reasoningB.hypothesis
    ){

        throw new Error(
            "Test requires independent hypotheses."
        );

    }

    const deliberationInputs =
        runtime.exposeToDeliberation(
            "pair-001"
        );

    if (
        deliberationInputs.length !==
        2
    ){

        throw new Error(
            "Deliberation must receive both independent reasoning outputs."
        );

    }

    const sealedContext =
        runtime.getContext(
            "pair-001",
            "architect-001-A"
        );

    if (
        !sealedContext?.sealed
    ){

        throw new Error(
            "Reasoning context must remain sealed after reasoning."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-023 PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectIndependentReasoning.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-023 TypeScript validation failed."
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-023 Complete."
Write-Host ""