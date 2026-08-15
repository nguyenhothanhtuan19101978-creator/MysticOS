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
