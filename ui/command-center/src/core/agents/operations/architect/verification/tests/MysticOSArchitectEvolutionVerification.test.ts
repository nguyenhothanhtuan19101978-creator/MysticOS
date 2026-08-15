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
