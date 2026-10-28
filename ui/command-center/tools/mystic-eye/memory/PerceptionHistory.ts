/**
 * Mystic Eye Perception History
 *
 * MXA-EYE-008.A.1
 */

export interface PerceptionObservation {
    readonly health?: number;
    readonly category?: string;
    readonly status?: string;
    readonly [key: string]: unknown;
}

export interface PerceptionHistory {

    source:
        "MYSTIC_EYE";

    timestamp:
        string;

    observation:
        PerceptionObservation;

    authority:
        "PERCEPTION_ONLY";

}