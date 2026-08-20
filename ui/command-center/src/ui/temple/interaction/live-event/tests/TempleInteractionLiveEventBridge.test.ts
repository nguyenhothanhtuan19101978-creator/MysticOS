import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionLiveEventBridge

}

from "../TempleInteractionLiveEventBridge";



describe(

"MCK-UI-INTERACTION-005.2 Live Event Bridge",

()=>{


it(

"emits live interaction event",

()=>{


const event =

templeInteractionLiveEventBridge.emit(

"temple-main",

"CLICK"

);



expect(

event.surfaceId

)

.toBe(

"temple-main"

);



expect(

event.type

)

.toBe(

"CLICK"

);



});



});
