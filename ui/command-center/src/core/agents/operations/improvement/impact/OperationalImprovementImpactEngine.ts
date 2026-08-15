import type {
    OperationalImprovementImpact
} from "./OperationalImprovementImpact";

export class OperationalImprovementImpactEngine {

    predict(
        recommendationId:string,
        currentCapabilities:string[]
    ):OperationalImprovementImpact {

        const hasCorrelation =
            currentCapabilities.includes(
                "CROSS_WORKSHEET_CORRELATION"
            );

        const hasAnomalyDetection =
            currentCapabilities.includes(
                "ANOMALY_DETECTION"
            );

        let expectedBenefit = 70;
        let expectedRisk = 30;
        let implementationCost = 50;
        let confidence = 75;

        if (
            recommendationId.includes(
                "cross-worksheet"
            )
        ) {

            expectedBenefit = 88;
            expectedRisk = 22;
            implementationCost = 45;
            confidence = 91;

        }

        if (
            hasCorrelation
        ) {

            expectedBenefit = 20;
            confidence = 95;

        }

        if (
            hasAnomalyDetection &&
            recommendationId.includes(
                "anomaly"
            )
        ) {

            expectedBenefit = 20;
            confidence = 95;

        }

        let impactLevel:
            | "CRITICAL"
            | "HIGH"
            | "MEDIUM"
            | "LOW";

        if (
            expectedBenefit >= 90
        ) {

            impactLevel = "CRITICAL";

        } else if (
            expectedBenefit >= 75
        ) {

            impactLevel = "HIGH";

        } else if (
            expectedBenefit >= 50
        ) {

            impactLevel = "MEDIUM";

        } else {

            impactLevel = "LOW";

        }

        return {

            recommendationId,

            expectedBenefit,

            expectedRisk,

            implementationCost,

            confidence,

            impactLevel

        };

    }

}
