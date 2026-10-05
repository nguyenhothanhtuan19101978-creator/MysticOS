 /**
 * Mystic Eye Adaptive Observation Policy
 *
 * MXA-EYE-010.A.1
 */

export interface AdaptiveObservationPolicy {
    source: "MYSTIC_EYE";

    type: "ADAPTIVE_OBSERVATION_POLICY";

    policy: {
        readonly interval: number;
        readonly focus: string;
        readonly reason: string;
    };

    authority: "PERCEPTION_ONLY";
}