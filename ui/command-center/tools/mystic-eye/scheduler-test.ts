/**
 * Mystic Eye Scheduler Test
 *
 * MXA-EYE-004.A.2
 */


import {
 LivePerceptionScheduler
}
from "./runtime/LivePerceptionScheduler";



const scheduler =

new LivePerceptionScheduler();



const result =

scheduler.schedule(5000);



console.log(
"⏱ Mystic Eye Perception Schedule"
);



console.log(

JSON.stringify(
result,
null,
2
)

);
