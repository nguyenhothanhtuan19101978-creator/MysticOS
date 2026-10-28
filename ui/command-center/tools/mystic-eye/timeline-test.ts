/**
 * Mystic Eye Awareness Timeline Test
 *
 * MXA-EYE-008.A.2
 */


import {
 AwarenessTimelineBuilder
}
from "./memory/AwarenessTimelineBuilder";



const builder =

new AwarenessTimelineBuilder();



const result =

builder.build([


    {

        observation:
        {

            health:
                100

        }

    },


    {

        observation:
        {

            health:
                70

        }

    }



]);



console.log(
"📈 Mystic Eye Awareness Timeline"
);



console.log(

JSON.stringify(
result,
null,
2

)

);
