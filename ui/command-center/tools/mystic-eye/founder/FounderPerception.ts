/**
 * Founder Perception Interface Model
 *
 * MXA-EYE-006.A.4
 */

export interface FounderPerception {

    source:
        "MYSTIC_EYE";

    target:
        "FOUNDER";

    type:
        "PERCEPTION_SUMMARY";

    summary: {
        health: number;
        trend: string;
        attention: string;
        confidence: number;
    };

    authority:
        "FOUNDER_REVIEW";

}