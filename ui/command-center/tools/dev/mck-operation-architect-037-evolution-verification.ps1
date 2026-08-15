# tools/dev/mck-operation-architect-037-evolution-verification.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-037 ==="
Write-Host "Evolution Verification & Reality Validation"
Write-Host ""

$root = "src/core/agents/operations/architect/verification"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/8] Create Reality Observation Contract"

@"
export interface MysticOSArchitectRealityObservation {

    observationId:string;

    executionId:string;

    capabilityId:string;

    metric:string;

    baselineValue:number;

    observedValue:number;

    expectedValue:number;

    direction:
        "HIGHER_IS_BETTER"
        | "LOWER_IS_BETTER";

    evidenceId:string;

    confidence:number;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectRealityObservation.ts" `
    -Encoding utf8

Write-Host "[2/8] Create Verification Result Contract"

@"
export type MysticOSArchitectVerificationStatus =
    | "PASS"
    | "FAIL"
    | "INCONCLUSIVE";

export interface MysticOSArchitectEvolutionVerification {

    verificationId:string;

    executionId:string;

    capabilityId:string;

    status:MysticOSArchitectVerificationStatus;

    baselineScore:number;

    observedScore:number;

    improvement:number;

    regressionDetected:boolean;

    evidenceCount:number;

    confidence:number;

    reason:string;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectEvolutionVerification.ts" `
    -Encoding utf8

Write-Host "[3/8] Create Reality Verification Engine"

@"
import type {
    MysticOSArchitectRealityObservation
} from "./MysticOSArchitectRealityObservation";

import type {
    MysticOSArchitectEvolutionVerification
} from "./MysticOSArchitectEvolutionVerification";

export class MysticOSArchitectRealityVerificationEngine {

    verify(
        executionId:string,
        capabilityId:string,
        observations:MysticOSArchitectRealityObservation[]
    ):MysticOSArchitectEvolutionVerification {

        if (
            observations.length ===
            0
        ){

            return {

                verificationId:
                    executionId +
                    "-verification-" +
                    Date.now(),

                executionId,

                capabilityId,

                status:
                    "INCONCLUSIVE",

                baselineScore:
                    0,

                observedScore:
                    0,

                improvement:
                    0,

                regressionDetected:
                    false,

                evidenceCount:
                    0,

                confidence:
                    0,

                reason:
                    "No reality observations were supplied.",

                createdAt:
                    Date.now(),

                sealed:true

            };

        }

        const valid =
            observations.filter(
                observation =>
                    observation.sealed
            );

        if (
            valid.length !==
            observations.length
        ){

            throw new Error(
                "All reality observations must be sealed."
            );

        }

        let baselineTotal = 0;
        let observedTotal = 0;
        let expectedTotal = 0;

        let regressionDetected =
            false;

        let confidenceTotal = 0;

        for (
            const observation
            of valid
        ){

            baselineTotal +=
                observation.baselineValue;

            observedTotal +=
                observation.observedValue;

            expectedTotal +=
                observation.expectedValue;

            confidenceTotal +=
                observation.confidence;

            const improvement =
                observation.direction ===
                "HIGHER_IS_BETTER"
                    ?
                    observation.observedValue -
                    observation.baselineValue
                    :
                    observation.baselineValue -
                    observation.observedValue;

            const expectedImprovement =
                observation.direction ===
                "HIGHER_IS_BETTER"
                    ?
                    observation.expectedValue -
                    observation.baselineValue
                    :
                    observation.baselineValue -
                    observation.expectedValue;

            if (
                improvement <
                0
            ){

                regressionDetected =
                    true;

            }

            if (
                expectedImprovement > 0 &&
                improvement <
                expectedImprovement * 0.5
            ){

                regressionDetected =
                    true;

            }

        }

        const baselineScore =
            baselineTotal /
            valid.length;

        const observedScore =
            observedTotal /
            valid.length;

        const expectedScore =
            expectedTotal /
            valid.length;

        const improvement =
            observedScore -
            baselineScore;

        const confidence =
            confidenceTotal /
            valid.length;

        let status:
            "PASS" |
            "FAIL" |
            "INCONCLUSIVE";

        let reason:string;

        if (
            regressionDetected
        ){

            status =
                "FAIL";

            reason =
                "Reality verification detected regression or insufficient expected improvement.";

        }
        else if (
            confidence <
            60
        ){

            status =
                "INCONCLUSIVE";

            reason =
                "Reality evidence confidence is below verification threshold.";

        }
        else if (
            observedScore >=
            expectedScore
        ){

            status =
                "PASS";

            reason =
                "Observed reality meets or exceeds expected evolution outcome.";

        }
        else {

            status =
                "INCONCLUSIVE";

            reason =
                "Observed improvement exists but does not yet satisfy the expected outcome.";

        }

        return {

            verificationId:
                executionId +
                "-verification-" +
                Date.now(),

            executionId,

            capabilityId,

            status,

            baselineScore,

            observedScore,

            improvement,

            regressionDetected,

            evidenceCount:
                valid.length,

            confidence,

            reason,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectRealityVerificationEngine.ts" `
    -Encoding utf8

Write-Host "[4/8] Create Verification Decision Boundary"

@"
import type {
    MysticOSArchitectEvolutionVerification
} from "./MysticOSArchitectEvolutionVerification";

export class MysticOSArchitectVerificationBoundary {

    decide(
        verification:MysticOSArchitectEvolutionVerification
    ){

        if (
            !verification.sealed
        ){

            throw new Error(
                "Unsealed verification cannot control capability state."
            );

        }

        return {

            verificationId:
                verification.verificationId,

            activate:
                verification.status ===
                "PASS",

            rollback:
                verification.status ===
                "FAIL",

            continueCanary:
                verification.status ===
                "INCONCLUSIVE",

            requiresReview:
                verification.status !==
                "PASS",

            reason:
                verification.reason

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectVerificationBoundary.ts" `
    -Encoding utf8

Write-Host "[5/8] Create Verification Registry"

@"
import type {
    MysticOSArchitectRealityObservation
} from "./MysticOSArchitectRealityObservation";

import type {
    MysticOSArchitectEvolutionVerification
} from "./MysticOSArchitectEvolutionVerification";

export class MysticOSArchitectVerificationRegistry {

    private readonly observations =
        new Map<
            string,
            MysticOSArchitectRealityObservation
        >();

    private readonly verifications =
        new Map<
            string,
            MysticOSArchitectEvolutionVerification
        >();

    registerObservation(
        observation:MysticOSArchitectRealityObservation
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
        verification:MysticOSArchitectEvolutionVerification
    ){

        if (
            !verification.sealed
        ){

            throw new Error(
                "Only sealed verification results may be registered."
            );

        }

        this.verifications.set(
            verification.verificationId,
            verification
        );

        return verification;

    }

    getExecutionObservations(
        executionId:string
    ){

        return [
            ...this.observations.values()
        ].filter(
            observation =>
                observation.executionId ===
                executionId
        );

    }

    getExecutionVerification(
        executionId:string
    ){

        return [
            ...this.verifications.values()
        ].find(
            verification =>
                verification.executionId ===
                executionId
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectVerificationRegistry.ts" `
    -Encoding utf8

Write-Host "[6/8] Create Reality Feedback Contract"

@"
import type {
    MysticOSArchitectEvolutionVerification
} from "./MysticOSArchitectEvolutionVerification";

export interface MysticOSArchitectRealityFeedback {

    feedbackId:string;

    executionId:string;

    capabilityId:string;

    verificationStatus:
        "PASS"
        | "FAIL"
        | "INCONCLUSIVE";

    learningSignal:
        "POSITIVE"
        | "NEGATIVE"
        | "INSUFFICIENT";

    recommendation:
        "ACTIVATE"
        | "ROLLBACK"
        | "CONTINUE_OBSERVATION";

    verificationId:string;

    createdAt:number;

    sealed:boolean;

}

export class MysticOSArchitectRealityFeedbackBuilder {

    build(
        verification:MysticOSArchitectEvolutionVerification
    ):MysticOSArchitectRealityFeedback {

        if (
            !verification.sealed
        ){

            throw new Error(
                "Reality feedback requires sealed verification."
            );

        }

        const learningSignal =
            verification.status ===
            "PASS"
                ? "POSITIVE"
                : verification.status ===
                  "FAIL"
                    ? "NEGATIVE"
                    : "INSUFFICIENT";

        const recommendation =
            verification.status ===
            "PASS"
                ? "ACTIVATE"
                : verification.status ===
                  "FAIL"
                    ? "ROLLBACK"
                    : "CONTINUE_OBSERVATION";

        return {

            feedbackId:
                verification.verificationId +
                "-feedback",

            executionId:
                verification.executionId,

            capabilityId:
                verification.capabilityId,

            verificationStatus:
                verification.status,

            learningSignal,

            recommendation,

            verificationId:
                verification.verificationId,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectRealityFeedback.ts" `
    -Encoding utf8

Write-Host "[7/8] Create Verification Tests"

@"
import {
    MysticOSArchitectRealityVerificationEngine
} from "../MysticOSArchitectRealityVerificationEngine";

import {
    MysticOSArchitectVerificationBoundary
} from "../MysticOSArchitectVerificationBoundary";

import {
    MysticOSArchitectRealityFeedbackBuilder
} from "../MysticOSArchitectRealityFeedback";

export function MysticOSArchitectEvolutionVerificationTest(){

    const engine =
        new MysticOSArchitectRealityVerificationEngine();

    const boundary =
        new MysticOSArchitectVerificationBoundary();

    const feedbackBuilder =
        new MysticOSArchitectRealityFeedbackBuilder();

    const passingObservations = [

        {

            observationId:
                "obs-001",

            executionId:
                "execution-001",

            capabilityId:
                "reasoning",

            metric:
                "decision-quality",

            baselineValue:
                60,

            observedValue:
                88,

            expectedValue:
                80,

            direction:
                "HIGHER_IS_BETTER" as const,

            evidenceId:
                "evidence-001",

            confidence:
                90,

            createdAt:
                Date.now(),

            sealed:true

        },

        {

            observationId:
                "obs-002",

            executionId:
                "execution-001",

            capabilityId:
                "reasoning",

            metric:
                "route-accuracy",

            baselineValue:
                70,

            observedValue:
                91,

            expectedValue:
                85,

            direction:
                "HIGHER_IS_BETTER" as const,

            evidenceId:
                "evidence-002",

            confidence:
                88,

            createdAt:
                Date.now(),

            sealed:true

        }

    ];

    const passing =
        engine.verify(
            "execution-001",
            "reasoning",
            passingObservations
        );

    if (
        passing.status !==
        "PASS"
    ){

        throw new Error(
            "Reality evidence meeting expectations must PASS."
        );

    }

    const passBoundary =
        boundary.decide(
            passing
        );

    if (
        !passBoundary.activate
    ){

        throw new Error(
            "PASS verification must permit activation."
        );

    }

    const passFeedback =
        feedbackBuilder.build(
            passing
        );

    if (
        passFeedback.learningSignal !==
        "POSITIVE"
    ){

        throw new Error(
            "Successful evolution must generate positive learning."
        );

    }

    const failingObservations = [

        {

            observationId:
                "obs-fail-001",

            executionId:
                "execution-fail",

            capabilityId:
                "reasoning",

            metric:
                "decision-quality",

            baselineValue:
                90,

            observedValue:
                70,

            expectedValue:
                95,

            direction:
                "HIGHER_IS_BETTER" as const,

            evidenceId:
                "evidence-fail",

            confidence:
                92,

            createdAt:
                Date.now(),

            sealed:true

        }

    ];

    const failing =
        engine.verify(
            "execution-fail",
            "reasoning",
            failingObservations
        );

    if (
        failing.status !==
        "FAIL"
    ){

        throw new Error(
            "Reality regression must FAIL verification."
        );

    }

    const failBoundary =
        boundary.decide(
            failing
        );

    if (
        !failBoundary.rollback
    ){

        throw new Error(
            "Failed evolution must trigger rollback."
        );

    }

    const failFeedback =
        feedbackBuilder.build(
            failing
        );

    if (
        failFeedback.learningSignal !==
        "NEGATIVE"
    ){

        throw new Error(
            "Failed evolution must generate negative learning."
        );

    }

    const inconclusive =
        engine.verify(
            "execution-empty",
            "reasoning",
            []
        );

    if (
        inconclusive.status !==
        "INCONCLUSIVE"
    ){

        throw new Error(
            "Missing reality evidence must remain inconclusive."
        );

    }

    const inconclusiveBoundary =
        boundary.decide(
            inconclusive
        );

    if (
        !inconclusiveBoundary.continueCanary
    ){

        throw new Error(
            "Inconclusive verification must continue observation."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-037 PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectEvolutionVerification.test.ts" `
    -Encoding utf8

Write-Host "[8/8] Build Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-037 TypeScript validation failed."
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-037 Complete."
Write-Host ""