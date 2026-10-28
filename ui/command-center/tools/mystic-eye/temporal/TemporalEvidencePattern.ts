/**
 * Mystic Eye Temporal Evidence Pattern
 *
 * MXA-EYE-018.A.1
 *
 * Responsibility:
 * Define time-based evidence observations.
 *
 * No reasoning authority.
 */

export interface TemporalEvidenceTimelineItem {
    readonly state: string;
}

export interface TemporalEvidencePattern {

    source:
        "MYSTIC_EYE";

    type:
        "TEMPORAL_EVIDENCE_PATTERN";

    timeline:
        readonly TemporalEvidenceTimelineItem[];

    pattern: {
        readonly observedCount: number;
        readonly temporalTrend: string;
    };

    authority:
        "PERCEPTION_ONLY";

}