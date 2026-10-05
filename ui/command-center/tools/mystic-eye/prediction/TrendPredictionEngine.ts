/**
 * Mystic Eye Trend Prediction Engine
 *
 * MXA-EYE-009.A.1
 */

import {
    TrendPrediction,
} from "./TrendPrediction";

interface TrendPredictionTimeline {
    readonly timeline?: {
        readonly trend?: string;
    };
}

export class TrendPredictionEngine {

    predict(
        timeline: TrendPredictionTimeline
    ): TrendPrediction {

        let futureTrend =
            "STABLE";

        if (
            timeline.timeline?.trend
            ===
            "DECLINING"
        ) {

            futureTrend =
                "POSSIBLE_DEGRADATION";

        }

        else if (
            timeline.timeline?.trend
            ===
            "IMPROVING"
        ) {

            futureTrend =
                "POSSIBLE_IMPROVEMENT";

        }

        const result:
        TrendPrediction = {

            source:
                "MYSTIC_EYE",

            type:
                "TREND_PREDICTION",

            prediction:
                {

                    currentTrend:
                        timeline.timeline?.trend
                        ??
                        "UNKNOWN",

                    futureTrend,

                    confidence:
                        0.7

                },

            authority:
                "PERCEPTION_ONLY"

        };

        return result;

    }

}