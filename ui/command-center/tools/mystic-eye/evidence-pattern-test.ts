/**
 * Mystic Eye Evidence Pattern Test
 *
 * MXA-EYE-017.A.3
 */

import {
    EvidencePatternRecognizer
}
from "./intelligence/EvidencePatternRecognizer";


const recognizer =
    new EvidencePatternRecognizer();



const history =
    [

        {
            status:
                "PASS"
        },


        {
            status:
                "PASS"
        },


        {
            status:
                "FAIL"
        }

    ];



const pattern =
    recognizer.recognize(
        history
    );



console.log(
    "👁️ Mystic Eye Evidence Pattern"
);


console.log(
    JSON.stringify(
        pattern,
        null,
        2
    )
);
