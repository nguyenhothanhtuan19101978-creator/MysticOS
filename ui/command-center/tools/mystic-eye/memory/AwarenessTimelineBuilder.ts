/**
 * Mystic Eye Awareness Timeline Builder
 *
 * MXA-EYE-008.A.2
 */

import {
    AwarenessTimeline,
} from "./AwarenessTimeline";

import type {
    PerceptionHistory,
} from "./PerceptionHistory";

export class AwarenessTimelineBuilder {

    build(
        history: readonly PerceptionHistory[]
    ): AwarenessTimeline {

        let trend =
            "STABLE";

        if (
            history.length >= 2
        ) {

            const first =
                history[0]
                    .observation
                    ?.health;

            const last =
                history[
                    history.length - 1
                ]
                    .observation
                    ?.health;

            if (
                first !== undefined &&
                last !== undefined
            ) {

                if (
                    last < first
                ) {

                    trend =
                        "DECLINING";

                }

                else if (
                    last > first
                ) {

                    trend =
                        "IMPROVING";

                }

            }

        }

        const result:
            AwarenessTimeline = {

            source:
                "MYSTIC_EYE",

            type:
                "AWARENESS_TIMELINE",

            timeline:
                {

                    period:
                        "RECENT",

                    events:
                        history.length,

                    trend

                },

            authority:
                "PERCEPTION_ONLY"

        };

        return result;

    }

}