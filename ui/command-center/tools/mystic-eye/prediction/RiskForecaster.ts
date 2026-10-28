/**
 * Mystic Eye Risk Forecaster
 *
 * MXA-EYE-009.A.2
 */

import {
    RiskForecast,
} from "./RiskForecast";

import type {
    TrendPrediction,
} from "./TrendPrediction";

export class RiskForecaster {

    forecast(
        prediction: TrendPrediction
    ): RiskForecast {

        let level =
            "LOW";

        if (
            prediction.prediction.futureTrend
            ===
            "POSSIBLE_DEGRADATION"
        ) {

            level =
                "MEDIUM";

        }

        const result:
        RiskForecast = {

            source:
                "MYSTIC_EYE",

            type:
                "RISK_FORECAST",

            risk:
                {

                    area:
                        "SYSTEM_HEALTH",

                    level,

                    reason:
                        prediction.prediction.futureTrend
                        ??
                        "Unknown trend",

                    confidence:
                        prediction.prediction.confidence
                        ??
                        0

                },

            authority:
                "PERCEPTION_ONLY"

        };

        return result;

    }

}