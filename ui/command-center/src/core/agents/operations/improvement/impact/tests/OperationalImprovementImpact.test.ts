import {
    OperationalImprovementImpactEngine
} from "../OperationalImprovementImpactEngine";

export function OperationalImprovementImpactTest(){

    const engine =
        new OperationalImprovementImpactEngine();

    const prediction =
        engine.predict(

            "gap-cross-worksheet-correlation",

            [
                "WORKSHEET_INTELLIGENCE_INGESTION",
                "WORKSHEET_SEMANTIC_INTERPRETATION"
            ]

        );

    if (
        prediction.expectedBenefit !== 88
    ) {

        throw new Error(
            "Expected benefit prediction invalid"
        );

    }

    if (
        prediction.expectedRisk !== 22
    ) {

        throw new Error(
            "Expected risk prediction invalid"
        );

    }

    if (
        prediction.implementationCost !== 45
    ) {

        throw new Error(
            "Implementation cost prediction invalid"
        );

    }

    if (
        prediction.confidence !== 91
    ) {

        throw new Error(
            "Prediction confidence invalid"
        );

    }

    if (
        prediction.impactLevel !==
        "HIGH"
    ) {

        throw new Error(
            "Impact level classification invalid"
        );

    }

    const existingCapability =
        engine.predict(

            "gap-cross-worksheet-correlation",

            [
                "WORKSHEET_INTELLIGENCE_INGESTION",
                "WORKSHEET_SEMANTIC_INTERPRETATION",
                "CROSS_WORKSHEET_CORRELATION"
            ]

        );

    if (
        existingCapability.expectedBenefit !== 20
    ) {

        throw new Error(
            "Existing capability impact handling failed"
        );

    }

    return
        "Operational Improvement Impact Prediction PASS";

}
