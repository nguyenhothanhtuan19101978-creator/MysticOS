/**
 * Mystic Eye Priority Test
 *
 * MXA-EYE-007.A.1
 */


import {
 PerceptionPriorityEngine
}
from "./autonomous/PerceptionPriorityEngine";



const engine =

new PerceptionPriorityEngine();



const result =

engine.evaluate({

    health:
        65,


    anomaly:
        true



});



console.log(
"🎯 Mystic Eye Perception Priority"
);



console.log(

JSON.stringify(
result,
null,
2

)

);
