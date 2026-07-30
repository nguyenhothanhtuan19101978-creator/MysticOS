/**
 * Mystic Eye Runtime Test
 *
 * MXA-EYE-004.A.1
 */


import {
 MysticEyeRuntimeService
}
from "./runtime/MysticEyeRuntimeService";



const eye =

new MysticEyeRuntimeService();



const result =

eye.observe({

    runtime:
        "MysticOS",

    mode:
        "ACTIVE"



});



console.log(
"👁 Mystic Eye Runtime Observation"
);



console.log(

JSON.stringify(
result,
null,
2
)

);
