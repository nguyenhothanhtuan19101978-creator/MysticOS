import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionStateMachine

}

from "../TempleInteractionStateMachine";



describe(

"MCK-UI-INTERACTION-003.5 State Machine",

()=>{


it(

"moves temple from idle to active",

()=>{


templeInteractionStateMachine.reset();



templeInteractionStateMachine.transition(

"ENTER"

);



const result =

templeInteractionStateMachine.transition(

"OPEN"

);



expect(

result.current

)

.toBe(

"ACTIVE"

);



});




it(

"supports selection state",

()=>{


const result =

templeInteractionStateMachine.transition(

"SELECT"

);



expect(

result.current

)

.toBe(

"SELECTED"

);



});


});
