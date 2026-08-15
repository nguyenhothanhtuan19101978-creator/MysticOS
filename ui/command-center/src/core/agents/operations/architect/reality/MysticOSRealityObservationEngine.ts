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
