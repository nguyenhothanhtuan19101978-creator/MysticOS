# tools/dev/mck-operation-architect-029-reality-verification.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-029 ==="
Write-Host "Reality Verification Loop"
Write-Host ""

$root = "src/core/agents/operations/architect/reality"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/7] Create Reality Observation Contract"

@"
export type MysticOSRealityVerdict =
    | "CONFIRMED"
    | "PARTIALLY_CONFIRMED"
    | "FAILED"
    | "INCONCLUSIVE";

export type MysticOSRealitySignal =
    | "POSITIVE"
    | "NEUTRAL"
    | "NEGATIVE"
    | "UNKNOWN";

export interface MysticOSExpectedOutcome {

    outcomeId:string;

    description:string;

    expectedValue:number;

    tolerance:number;

    unit:string;

}

export interface MysticOSRealityObservation {

    observationId:string;

    decisionId:string;

    outcomeId:string;

    observedValue:number;

    observedAt:number;

    sourceId:string;

    signal:MysticOSRealitySignal;

    confidence:number;

    sealed:boolean;

}

export interface MysticOSRealityVerification {

    verificationId:string;

    decisionId:string;

    outcomeId:string;

    expectedValue:number;

    actualValue:number;

    deviation:number;

    deviationPercent:number;

    tolerance:number;

    verdict:MysticOSRealityVerdict;

    confidence:number;

    observationIds:string[];

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSRealityVerification.ts" `
    -Encoding utf8

Write-Host "[2/7] Create Outcome Contract"

@"
export interface MysticOSArchitectOutcome {

    outcomeId:string;

    decisionId:string;

    description:string;

    expectedValue:number;

    tolerance:number;

    unit:string;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectOutcome.ts" `
    -Encoding utf8

Write-Host "[3/7] Create Observation Engine"

@"
import type {
    MysticOSRealityObservation,
    MysticOSExpectedOutcome,
    MysticOSRealitySignal
} from "./MysticOSRealityVerification";

export class MysticOSRealityObservationEngine {

    observe(
        decisionId:string,
        outcome:MysticOSExpectedOutcome,
        observedValue:number,
        sourceId:string,
        confidence:number
    ):MysticOSRealityObservation {

        const deviation =
            observedValue -
            outcome.expectedValue;

        let signal:
            MysticOSRealitySignal;

        if (
            Math.abs(deviation) <=
            outcome.tolerance
        ){

            signal =
                "POSITIVE";

        }
        else if (
            deviation < 0
        ){

            signal =
                "NEGATIVE";

        }
        else {

            signal =
                "NEUTRAL";

        }

        return {

            observationId:
                decisionId +
                "-" +
                outcome.outcomeId +
                "-observation-" +
                Date.now(),

            decisionId,

            outcomeId:
                outcome.outcomeId,

            observedValue,

            observedAt:
                Date.now(),

            sourceId,

            signal,

            confidence:
                Math.max(
                    0,
                    Math.min(
                        100,
                        confidence
                    )
                ),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSRealityObservationEngine.ts" `
    -Encoding utf8

Write-Host "[4/7] Create Verification Engine"

@"
import type {
    MysticOSExpectedOutcome,
    MysticOSRealityObservation,
    MysticOSRealityVerification,
    MysticOSRealityVerdict
} from "./MysticOSRealityVerification";

export class MysticOSRealityVerificationEngine {

    verify(
        decisionId:string,
        outcome:MysticOSExpectedOutcome,
        observations:
            MysticOSRealityObservation[]
    ):MysticOSRealityVerification {

        if (
            observations.length === 0
        ){

            throw new Error(
                "Reality verification requires at least one observation."
            );

        }

        const weightedValue =
            observations.reduce(
                (
                    total,
                    observation
                ) =>
                    total +
                    (
                        observation.observedValue *
                        observation.confidence
                    ),
                0
            ) /
            observations.reduce(
                (
                    total,
                    observation
                ) =>
                    total +
                    observation.confidence,
                0
            );

        const deviation =
            weightedValue -
            outcome.expectedValue;

        const deviationPercent =
            outcome.expectedValue === 0
                ? Math.abs(deviation) * 100
                : (
                    Math.abs(deviation) /
                    Math.abs(
                        outcome.expectedValue
                    )
                ) * 100;

        const tolerancePercent =
            outcome.expectedValue === 0
                ? outcome.tolerance * 100
                : (
                    outcome.tolerance /
                    Math.abs(
                        outcome.expectedValue
                    )
                ) * 100;

        let verdict:
            MysticOSRealityVerdict;

        if (
            observations.some(
                observation =>
                    observation.confidence < 40
            )
        ){

            verdict =
                "INCONCLUSIVE";

        }
        else if (
            Math.abs(
                deviation
            ) <=
            outcome.tolerance
        ){

            verdict =
                "CONFIRMED";

        }
        else if (
            deviationPercent <=
            tolerancePercent * 2
        ){

            verdict =
                "PARTIALLY_CONFIRMED";

        }
        else {

            verdict =
                "FAILED";

        }

        const confidence =
            Math.round(
                observations.reduce(
                    (
                        total,
                        observation
                    ) =>
                        total +
                        observation.confidence,
                    0
                ) /
                observations.length
            );

        return {

            verificationId:
                decisionId +
                "-" +
                outcome.outcomeId +
                "-verification-" +
                Date.now(),

            decisionId,

            outcomeId:
                outcome.outcomeId,

            expectedValue:
                outcome.expectedValue,

            actualValue:
                weightedValue,

            deviation,

            deviationPercent,

            tolerance:
                outcome.tolerance,

            verdict,

            confidence,

            observationIds:
                observations.map(
                    observation =>
                        observation.observationId
                ),

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSRealityVerificationEngine.ts" `
    -Encoding utf8

Write-Host "[5/7] Create Reality Feedback"

@"
import type {
    MysticOSRealityVerification
} from "./MysticOSRealityVerification";

export type MysticOSRealityFeedbackType =
    | "SUCCESS"
    | "PARTIAL_SUCCESS"
    | "FAILURE"
    | "UNKNOWN";

export interface MysticOSRealityFeedback {

    feedbackId:string;

    decisionId:string;

    verificationId:string;

    type:MysticOSRealityFeedbackType;

    learningSignal:number;

    summary:string;

    requiresReconsideration:boolean;

    createdAt:number;

    sealed:boolean;

}

export class MysticOSRealityFeedbackFactory {

    create(
        verification:MysticOSRealityVerification
    ):MysticOSRealityFeedback {

        let type:
            MysticOSRealityFeedbackType;

        let learningSignal:number;

        let summary:string;

        switch (
            verification.verdict
        ){

            case "CONFIRMED":

                type =
                    "SUCCESS";

                learningSignal =
                    100;

                summary =
                    "Expected operational outcome was confirmed by reality.";

                break;

            case "PARTIALLY_CONFIRMED":

                type =
                    "PARTIAL_SUCCESS";

                learningSignal =
                    65;

                summary =
                    "Reality partially confirmed the expected outcome.";

                break;

            case "FAILED":

                type =
                    "FAILURE";

                learningSignal =
                    0;

                summary =
                    "Observed reality contradicted the expected outcome.";

                break;

            default:

                type =
                    "UNKNOWN";

                learningSignal =
                    50;

                summary =
                    "Reality evidence was insufficient for a reliable verdict.";

        }

        return {

            feedbackId:
                verification.verificationId +
                "-feedback",

            decisionId:
                verification.decisionId,

            verificationId:
                verification.verificationId,

            type,

            learningSignal,

            summary,

            requiresReconsideration:
                verification.verdict ===
                    "FAILED" ||
                verification.verdict ===
                    "INCONCLUSIVE",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSRealityFeedback.ts" `
    -Encoding utf8

Write-Host "[6/7] Create Reality Registry"

@"
import type {
    MysticOSRealityObservation,
    MysticOSRealityVerification
} from "./MysticOSRealityVerification";

export class MysticOSRealityRegistry {

    private readonly observations =
        new Map<
            string,
            MysticOSRealityObservation
        >();

    private readonly verifications =
        new Map<
            string,
            MysticOSRealityVerification
        >();

    registerObservation(
        observation:MysticOSRealityObservation
    ){

        if (
            !observation.sealed
        ){

            throw new Error(
                "Only sealed observations may be registered."
            );

        }

        this.observations.set(
            observation.observationId,
            observation
        );

        return observation;

    }

    registerVerification(
        verification:MysticOSRealityVerification
    ){

        if (
            !verification.sealed
        ){

            throw new Error(
                "Only sealed verifications may be registered."
            );

        }

        this.verifications.set(
            verification.verificationId,
            verification
        );

        return verification;

    }

    getObservations(
        decisionId:string
    ){

        return [
            ...this.observations.values()
        ].filter(
            observation =>
                observation.decisionId ===
                decisionId
        );

    }

    getVerifications(
        decisionId:string
    ){

        return [
            ...this.verifications.values()
        ].filter(
            verification =>
                verification.decisionId ===
                decisionId
        );

    }

}
"@ | Out-File `
    "$root/MysticOSRealityRegistry.ts" `
    -Encoding utf8

Write-Host "[7/7] Create Tests"

@"
import {
    MysticOSRealityObservationEngine
} from "../MysticOSRealityObservationEngine";

import {
    MysticOSRealityVerificationEngine
} from "../MysticOSRealityVerificationEngine";

import {
    MysticOSRealityFeedbackFactory
} from "../MysticOSRealityFeedback";

import {
    MysticOSRealityRegistry
} from "../MysticOSRealityRegistry";

export function MysticOSArchitectRealityVerificationTest(){

    const observationEngine =
        new MysticOSRealityObservationEngine();

    const verificationEngine =
        new MysticOSRealityVerificationEngine();

    const feedbackFactory =
        new MysticOSRealityFeedbackFactory();

    const registry =
        new MysticOSRealityRegistry();

    const outcome = {

        outcomeId:
            "outcome-001",

        description:
            "Improve route utilization.",

        expectedValue:
            90,

        tolerance:
            5,

        unit:
            "percent"

    };

    const observation =
        observationEngine.observe(

            "decision-001",

            outcome,

            92,

            "reality-source-001",

            95

        );

    registry.registerObservation(
        observation
    );

    const verification =
        verificationEngine.verify(

            "decision-001",

            outcome,

            [observation]

        );

    registry.registerVerification(
        verification
    );

    if (
        verification.verdict !==
        "CONFIRMED"
    ){

        throw new Error(
            "Observed value inside tolerance must be confirmed."
        );

    }

    const feedback =
        feedbackFactory.create(
            verification
        );

    if (
        feedback.type !==
        "SUCCESS"
    ){

        throw new Error(
            "Confirmed reality must generate SUCCESS feedback."
        );

    }

    const failedObservation =
        observationEngine.observe(

            "decision-002",

            outcome,

            60,

            "reality-source-002",

            95

        );

    const failedVerification =
        verificationEngine.verify(

            "decision-002",

            outcome,

            [failedObservation]

        );

    if (
        failedVerification.verdict !==
        "FAILED"
    ){

        throw new Error(
            "Large deviation must be classified as FAILED."
        );

    }

    const failedFeedback =
        feedbackFactory.create(
            failedVerification
        );

    if (
        !failedFeedback.requiresReconsideration
    ){

        throw new Error(
            "Failed reality outcome must require reconsideration."
        );

    }

    const uncertainObservation =
        observationEngine.observe(

            "decision-003",

            outcome,

            91,

            "reality-source-003",

            20

        );

    const uncertainVerification =
        verificationEngine.verify(

            "decision-003",

            outcome,

            [uncertainObservation]

        );

    if (
        uncertainVerification.verdict !==
        "INCONCLUSIVE"
    ){

        throw new Error(
            "Low-confidence reality evidence must remain inconclusive."
        );

    }

    if (
        registry.getObservations(
            "decision-001"
        ).length !== 1
    ){

        throw new Error(
            "Reality observation must remain traceable to its decision."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-029 PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectRealityVerification.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-029 TypeScript validation failed."
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-029 Complete."
Write-Host ""