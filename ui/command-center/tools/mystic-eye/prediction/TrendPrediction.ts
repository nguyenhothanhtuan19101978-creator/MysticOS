/**
 * Mystic Eye Trend Prediction
 *
 * MXA-EYE-009.A.1
 */

export interface TrendPrediction {

    source:
        "MYSTIC_EYE";

    type:
        "TREND_PREDICTION";

    prediction: {
        currentTrend: string;
        futureTrend: string;
        confidence: number;
    };

    authority:
        "PERCEPTION_ONLY";

}