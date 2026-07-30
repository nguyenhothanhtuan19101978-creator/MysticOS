/**
 * Mystic Eye Build Evidence Test
 *
 * MXA-EYE-016.A.3
 */

import { BuildEvidenceCollector }
from "./build/BuildEvidenceCollector";


const collector =
    new BuildEvidenceCollector();


const evidence =
    collector.collect(
        "PASS"
    );


console.log(
    "👁️ Mystic Eye Build Evidence"
);


console.log(
    JSON.stringify(
        evidence,
        null,
        2
    )
);
