/**
 * Mystic Eye Event Bus Test
 *
 * MXA-EYE-006.A.1
 */


import {
 PerceptionEventBus
}
from "./events/PerceptionEventBus";



const bus =

new PerceptionEventBus();



const result =

bus.publish({

    source:
        "MYSTIC_EYE",


    type:
        "RUNTIME_HEALTH",


    timestamp:
        new Date().toISOString(),


    payload:
        {
            health:
                100
        },


    authority:
        "PERCEPTION_ONLY"



});



console.log(
"🌐 Mystic Eye Perception Event Published"
);



console.log(

JSON.stringify(
{

result,

history:
bus.history()

},

null,
2

)

);
