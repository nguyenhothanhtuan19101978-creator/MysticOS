/**
 * Mystic Eye Runtime Evidence Bridge Test
 *
 * MXA-EYE-015.A.2
 */

import { RuntimeSignalCollector } from "./runtime/RuntimeSignalCollector";
import { RuntimeEvidenceBridge } from "./bridge/RuntimeEvidenceBridge";


const collector =
    new RuntimeSignalCollector();


const bridge =
    new RuntimeEvidenceBridge();


const signal =
    collector.collect();


const evidence =
    bridge.capture(signal);


console.log(
    "👁️ Mystic Eye Runtime Evidence Bridge"
);


console.log(
    JSON.stringify(
        evidence,
        null,
        2
    )
);
