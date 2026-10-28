/**
 * Mystic Eye Awareness Signal Test
 *
 * MXA-EYE-019.A.3
 */

import {
    AwarenessSignalGenerator
}
from "./awareness/AwarenessSignalGenerator";



const generator =
    new AwarenessSignalGenerator();



const evidencePattern =
    {

        source:
            "MYSTIC_EYE",

        type:
            "EVIDENCE_PATTERN",

        pattern:
            {

                observedCount:
                    3,

                statusTrend:
                    "CHANGING"

            },

        authority:
            "PERCEPTION_ONLY"


    };



const temporalPattern =
    {

        source:
            "MYSTIC_EYE",

        type:
            "TEMPORAL_EVIDENCE_PATTERN",

        pattern:
            {

                observedCount:
                    3,

                temporalTrend:
                    "EVOLVING"

            },

        authority:
            "PERCEPTION_ONLY"


    };



const signal =
    generator.generate(
        evidencePattern,
        temporalPattern
    );



console.log(
    "👁️ Mystic Eye Awareness Signal"
);


console.log(
    JSON.stringify(
        signal,
        null,
        2
    )
);
