/**
 * Founder Perception Interface
 *
 * MXA-EYE-006.A.4
 */

import {
    FounderPerception,
} from "./FounderPerception";

interface FounderAwarenessInput {
    readonly health?: number;
    readonly trend?: string;
    readonly focus?: string;
    readonly confidence?: number;
}

export class FounderPerceptionInterface {

    generate(
        awareness: FounderAwarenessInput
    ): FounderPerception {

        const result:
        FounderPerception = {

            source:
                "MYSTIC_EYE",

            target:
                "FOUNDER",

            type:
                "PERCEPTION_SUMMARY",

            summary:
                {

                    health:
                        awareness.health ?? 0,

                    trend:
                        awareness.trend ?? "UNKNOWN",

                    attention:
                        awareness.focus ?? "SYSTEM_HEALTH",

                    confidence:
                        awareness.confidence ?? 0

                },

            authority:
                "FOUNDER_REVIEW"

        };

        return result;

    }

}