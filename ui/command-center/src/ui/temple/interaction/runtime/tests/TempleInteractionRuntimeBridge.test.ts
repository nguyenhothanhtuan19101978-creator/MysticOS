import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionRuntimeBridge

}

from "../TempleInteractionRuntimeBridge";



describe(

"MCK-UI-INTERACTION-002.6 Runtime Bridge",

()=>{


it(

"accepts interaction runtime event",

()=>{


const result =

templeInteractionRuntimeBridge.dispatch({

surfaceId:

"temple-main",

event:

"INTERACTION_STARTED"

});



expect(

result.accepted

)

.toBe(true);



});



});
