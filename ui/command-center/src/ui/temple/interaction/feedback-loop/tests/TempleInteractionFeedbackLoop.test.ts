import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionRealUserFeedbackLoop

}

from "../TempleInteractionRealUserFeedbackLoop";



describe(

"MCK-UI-INTERACTION-005.3 Feedback Loop",

()=>{


it(

"creates user feedback response",

()=>{


templeInteractionRealUserFeedbackLoop.receive(

"temple",

"OPEN"

);



const result =

templeInteractionRealUserFeedbackLoop.respond(

"temple",

"TEMPLE OPENED"

);



expect(

result.state

)

.toBe(

"RESPONDED"

);



});



});
