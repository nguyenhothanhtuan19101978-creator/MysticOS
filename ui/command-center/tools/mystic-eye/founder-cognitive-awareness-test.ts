/**
 * Mystic Eye Founder Cognitive Awareness Test
 *
 * MXA-EYE-011.A.4
 */


import {
 FounderCognitiveAwarenessGenerator
}
from "./cognitive/FounderCognitiveAwarenessGenerator";



const generator =

new FounderCognitiveAwarenessGenerator();



const result =

generator.generate({

    graph:
    {

        nodes:
        [

            "SYSTEM_HEALTH_DEGRADATION",

            "PERFORMANCE_RISK"

        ],

        relation:
            "CAUSE_AWARENESS"

    }


});



console.log(
"👑 Mystic Eye Founder Cognitive Awareness"
);



console.log(

JSON.stringify(
result,
null,
2

)

);
