/**
 * Mystic Eye Attention Focus Test
 *
 * MXA-EYE-007.A.2
 */


import {
 AttentionFocusManager
}
from "./autonomous/AttentionFocusManager";



const manager =

new AttentionFocusManager();



const result =

manager.focus({

    priority:
        "HIGH",


    signal:
        {


            anomaly:
                true,


            health:
                65



        }



});



console.log(
"🔎 Mystic Eye Attention Focus"
);



console.log(

JSON.stringify(
result,
null,
2

)

);
