import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionStateSynchronization

}

from "../TempleInteractionStateSynchronization";



describe(

"MCK-UI-INTERACTION-002.8 State Synchronization",

()=>{


it(

"syncs active state",

()=>{


const result =

templeInteractionStateSynchronization.update(

"temple-main",

"ACTIVE"

);



expect(

result.state

)

.toBe(

"ACTIVE"

);



expect(

result.surfaceId

)

.toBe(

"temple-main"

);



});


});
