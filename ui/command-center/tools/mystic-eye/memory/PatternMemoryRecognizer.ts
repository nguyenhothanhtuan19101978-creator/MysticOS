/**
 * Mystic Eye Pattern Memory Recognizer
 *
 * MXA-EYE-008.A.3
 */

import {
    MemoryPattern,
} from "./MemoryPattern";

import type {
    PerceptionHistory,
} from "./PerceptionHistory";

export class PatternMemoryRecognizer {

    analyze(
        history: readonly PerceptionHistory[]
    ): MemoryPattern {

        const categories:
            Record<string, number>
            = {};

        for (
            const item of history
        ) {

            const category =

                item.observation?.category
                ??
                item.observation?.status
                ??
                "UNKNOWN";

            categories[category] =

                (
                    categories[category]
                    ??
                    0
                )
                + 1;

        }

        const patterns =

            Object.keys(categories)
                .map(
                    key => ({

                        category:
                            key,

                        frequency:
                            categories[key],

                        signal:
                            categories[key] > 1
                                ?
                                "RECURRING_PATTERN"
                                :
                                "SINGLE_EVENT"

                    })
                );

        const result:
            MemoryPattern = {

            source:
                "MYSTIC_EYE",

            type:
                "MEMORY_PATTERN",

            pattern:
                {

                    totalRecords:
                        history.length,

                    patterns

                },

            authority:
                "PERCEPTION_ONLY"

        };

        return result;

    }

}