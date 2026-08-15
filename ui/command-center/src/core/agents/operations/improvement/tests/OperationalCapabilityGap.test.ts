import {
    OperationalCapabilityGapEngine
} from "../OperationalCapabilityGapEngine";

export function OperationalCapabilityGapTest(){

    const engine =
        new OperationalCapabilityGapEngine();

    const gaps =
        engine.detect([
            "WORKSHEET_INTELLIGENCE_INGESTION",
            "WORKSHEET_SEMANTIC_INTERPRETATION"
        ]);

    const correlationGap =
        gaps.find(
            gap =>
                gap.capability ===
                "CROSS_WORKSHEET_CORRELATION"
        );

    if (
        !correlationGap
    ) {

        throw new Error(
            "Cross worksheet correlation gap not detected"
        );

    }

    if (
        correlationGap.severity !==
        "HIGH"
    ) {

        throw new Error(
            "Correlation gap severity invalid"
        );

    }

    const anomalyGap =
        gaps.find(
            gap =>
                gap.capability ===
                "ANOMALY_DETECTION"
        );

    if (
        !anomalyGap
    ) {

        throw new Error(
            "Anomaly detection gap not detected"
        );

    }

    if (
        anomalyGap.severity !==
        "MEDIUM"
    ) {

        throw new Error(
            "Anomaly detection gap severity invalid"
        );

    }

    const complete =
        engine.detect([
            "WORKSHEET_INTELLIGENCE_INGESTION",
            "WORKSHEET_SEMANTIC_INTERPRETATION",
            "CROSS_WORKSHEET_CORRELATION",
            "ANOMALY_DETECTION"
        ]);

    if (
        complete.length !== 0
    ) {

        throw new Error(
            "Complete capability inventory produced unexpected gaps"
        );

    }

    return
        "Operational Capability Gap Intelligence PASS";

}
