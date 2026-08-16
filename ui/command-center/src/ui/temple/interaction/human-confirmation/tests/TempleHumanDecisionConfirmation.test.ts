import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionHumanDecisionConfirmationLayer

}

from "../TempleInteractionHumanDecisionConfirmationLayer";



describe(

"MCK-UI-INTERACTION-005.7 Human Decision Confirmation",

()=>{


it(

"confirms user decision",

()=>{


templeInteractionHumanDecisionConfirmationLayer.create(

"req-001",

"temple",

"CONTINUE_TASK"

);



const result =

templeInteractionHumanDecisionConfirmationLayer.confirm(

"req-001"

);



expect(

result?.state

)

.toBe(

"CONFIRMED"

);



});



});
