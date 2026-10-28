/**
 * Mystic Eye Awareness Priority Learning Test
 *
 * MXA-EYE-013.A.1
 */


import {
 AwarenessPriorityLearningEngine
}
from "./adaptive/AwarenessPriorityLearningEngine";



const engine =

new AwarenessPriorityLearningEngine();



const result =

engine.learn([


{

domain:
"SYSTEM_HEALTH",

frequency:
5

},


{

domain:
"MEMORY",

frequency:
1

}


]);



console.log(
"🎯 Mystic Eye Awareness Priority Learning"
);



console.log(

JSON.stringify(
result,
null,
2

)

);
