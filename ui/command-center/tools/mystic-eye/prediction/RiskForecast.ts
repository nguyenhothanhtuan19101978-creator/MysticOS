/**
 * Mystic Eye Risk Forecast
 *
 * MXA-EYE-009.A.2
 */

export interface RiskForecast {

    source:
        "MYSTIC_EYE";

    type:
        "RISK_FORECAST";

    risk: {
        area: string;
        level: string;
        reason: string;
        confidence: number;
    };

    authority:
        "PERCEPTION_ONLY";

}