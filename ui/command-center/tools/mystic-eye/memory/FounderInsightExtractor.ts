/**
 * Mystic Eye Founder Insight Extractor
 *
 * MXA-EYE-008.A.4
 */

import {
    FounderMemoryInsight,
} from "./FounderMemoryInsight";

import type {
    MemoryPattern,
} from "./MemoryPattern";

export class FounderInsightExtractor {

    extract(
        pattern: MemoryPattern
    ): FounderMemoryInsight {

        const firstPattern =
            pattern.pattern
                .patterns?.[0];

        const result:
            FounderMemoryInsight = {

            source:
                "MYSTIC_EYE",

            target:
                "FOUNDER",

            type:
                "MEMORY_INSIGHT",

            insight:
                {

                    area:
                        firstPattern?.category
                        ??
                        "GENERAL",

                    pattern:
                        firstPattern?.signal
                        ??
                        "NO_PATTERN",

                    frequency:
                        firstPattern?.frequency
                        ??
                        0,

                    message:
                        firstPattern

                            ?

                            `Repeated ${firstPattern.category} pattern detected`

                            :

                            "No recurring pattern detected"

                },

            authority:
                "FOUNDER_REVIEW"

        };

        return result;

    }

}