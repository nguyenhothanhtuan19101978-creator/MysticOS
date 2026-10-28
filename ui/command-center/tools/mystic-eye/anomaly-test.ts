/**
 * Mystic Eye Anomaly Test
 *
 * MXA-EYE-005.A.1
 */


import {
 PerceptionAnomalyDetector
}
from "./intelligence/PerceptionAnomalyDetector";



const detector =

new PerceptionAnomalyDetector();



const result =

detector.analyze({

    runtime:
        "ACTIVE",

    platform:
        "win32"

});



console.log(
"🔍 Mystic Eye Anomaly Detection"
);



console.log(

JSON.stringify(
result,
null,
2
)

);
