/**
 * Mystic Eye Adaptive Observation Policy Test
 *
 * MXA-EYE-010.A.1
 */


import {
 AdaptiveObservationEngine
}
from "./adaptive/AdaptiveObservationEngine";



const engine =

new AdaptiveObservationEngine();



const result =

engine.generate({

    risk:
    {

        level:
            "MEDIUM",


        area:
            "SYSTEM_HEALTH"

    }

});



console.log(
"🎯 Mystic Eye Adaptive Observation Policy"
);



console.log(

JSON.stringify(
result,
null,
2

)

);
