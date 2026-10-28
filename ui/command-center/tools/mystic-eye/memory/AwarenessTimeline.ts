/**
 * Mystic Eye Awareness Timeline
 *
 * MXA-EYE-008.A.2
 */

export interface AwarenessTimelineEvent {
    readonly timestamp: string;
    readonly pattern: unknown;
}

export interface AwarenessTimelineSummary {
    readonly period: string;
    readonly events: number;
    readonly trend: string;
}

export interface AwarenessTimeline {

    source:
        "MYSTIC_EYE";

    type:
        "AWARENESS_TIMELINE";

    timeline:
        AwarenessTimelineEvent[]
        | AwarenessTimelineSummary;

    authority:
        "PERCEPTION_ONLY";

}