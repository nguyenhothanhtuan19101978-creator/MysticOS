/**
 * Mystic Eye Temporal Pattern Analyzer
 *
 * MXA-EYE-018.A.2
 *
 * Responsibility:
 * Analyze temporal evidence sequences.
 *
 * No reasoning authority.
 */

import {
    TemporalEvidencePattern,
    TemporalEvidenceTimelineItem,
} from "./TemporalEvidencePattern";

export class TemporalPatternAnalyzer {

    analyze(
        timeline: readonly TemporalEvidenceTimelineItem[]
    ):
        TemporalEvidencePattern {

        const states =
            timeline.map(
                item =>
                    item.state
            );

        let trend:
            string =
                "UNKNOWN";

        if (
            states.length >= 3
        ) {

            const first =
                states[0];

            const last =
                states[
                    states.length - 1
                ];

            if (
                first !== last
            ) {

                trend =
                    "EVOLVING";

            }
            else {

                trend =
                    "STABLE";

            }

        }

        return {

            source:
                "MYSTIC_EYE",

            type:
                "TEMPORAL_EVIDENCE_PATTERN",

            timeline,

            pattern:
                {

                    observedCount:
                        timeline.length,

                    temporalTrend:
                        trend

                },

            authority:
                "PERCEPTION_ONLY"

        };

    }

}