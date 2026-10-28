/**
 * Mystic Eye Observation Meaning
 *
 * MXA-EYE-011.A.2
 */

export interface ObservationMeaning {
    source: "MYSTIC_EYE";
    type: "OBSERVATION_MEANING";
    meaning: {
        signal: string;
        impact: string;
        attention: string;
    };
    authority: "PERCEPTION_ONLY";
}