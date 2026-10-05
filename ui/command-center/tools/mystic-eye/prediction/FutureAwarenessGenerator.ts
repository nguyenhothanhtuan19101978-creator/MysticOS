/**
 * Mystic Eye Future Awareness Generator
 *
 * MXA-EYE-009.A.3
 */

import {
    FutureAwarenessSignal,
} from "./FutureAwarenessSignal";

import type {
    TrendPrediction,
} from "./TrendPrediction";

import type {
    RiskForecast,
} from "./RiskForecast";

export class FutureAwarenessGenerator {

    generate(
        prediction: TrendPrediction,
        risk: RiskForecast
    ): FutureAwarenessSignal {

        const result:
        FutureAwarenessSignal = {

            source:
                "MYSTIC_EYE",

            target:
                "FOUNDER",

            type:
                "FUTURE_AWARENESS_SIGNAL",

            signal:
                {

                    area:
                        risk.risk.area
                        ??
                        "UNKNOWN",

                    future:
                        prediction.prediction.futureTrend
                        ??
                        "UNKNOWN",

                    risk:
                        risk.risk.level
                        ??
                        "LOW",

                    confidence:
                        risk.risk.confidence
                        ??
                        0

                },

            authority:
                "FOUNDER_REVIEW"

        };

        return result;

    }

}