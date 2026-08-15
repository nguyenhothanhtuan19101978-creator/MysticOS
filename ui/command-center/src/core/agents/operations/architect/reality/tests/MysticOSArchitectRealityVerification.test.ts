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
