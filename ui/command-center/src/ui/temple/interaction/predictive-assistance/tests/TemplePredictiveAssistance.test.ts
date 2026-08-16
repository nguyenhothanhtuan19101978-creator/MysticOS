import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionPredictiveAssistanceLayer

}

from "../TempleInteractionPredictiveAssistanceLayer";



describe(

"MCK-UI-INTERACTION-005.6 Predictive Assistance",

()=>{


it(

"suggests continuation",

()=>{


const result =

templeInteractionPredictiveAssistanceLayer.suggest(

"temple",

true,

"OPEN"

);



expect(

result.suggestion

)

.toBe(

"CONTINUE_TASK"

);



});



});
