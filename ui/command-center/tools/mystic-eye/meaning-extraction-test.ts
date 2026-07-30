/**
 * Mystic Eye Meaning Extraction Test
 *
 * MXA-EYE-011.A.2
 */


import {
 MeaningExtractor
}
from "./cognitive/MeaningExtractor";



const extractor =

new MeaningExtractor();



const result =

extractor.extract({

    domain:
        "SYSTEM_HEALTH",


    state:
        "DEGRADING",


    importance:
        "HIGH"



});



console.log(
"🔍 Mystic Eye Observation Meaning Extraction"
);



console.log(

JSON.stringify(
result,
null,
2

)

);
