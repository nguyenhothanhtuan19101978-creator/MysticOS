/**
 * Mystic Eye Early Warning Test
 *
 * MXA-EYE-007.A.3
 */


import {
 EarlyWarningDetector
}
from "./autonomous/EarlyWarningDetector";



const detector =

new EarlyWarningDetector();



const result =

detector.detect({

    health:
        55



});



console.log(
"🚨 Mystic Eye Early Warning"
);



console.log(

JSON.stringify(
result,
null,
2

)

);
