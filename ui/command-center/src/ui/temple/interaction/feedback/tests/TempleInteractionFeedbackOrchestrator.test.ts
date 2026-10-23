import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionFeedbackOrchestrator

}

from "../TempleInteractionFeedbackOrchestrator";



describe(

"MCK-UI-INTERACTION-004.1 Feedback Orchestrator",

()=>{


it(

"creates active feedback intent",

()=>{


const result =

templeInteractionFeedbackOrchestrator.create(

"temple-main",

"ACTIVE",

"OPEN command"

);



expect(

result.intensity

)

.toBe(

1

);



expect(

result.state

)

.toBe(

"ACTIVE"

);



});



});
