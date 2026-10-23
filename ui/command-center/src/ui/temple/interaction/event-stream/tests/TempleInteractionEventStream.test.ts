import type { TempleInteractionEvent } from "../TempleInteractionEventStreamContract";
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionEventStream

}

from "../TempleInteractionEventStream";



describe(

"MCK-UI-INTERACTION-003.7 Event Stream",

()=>{


it(

"emits interaction event",

()=>{


let received: TempleInteractionEvent | undefined;



templeInteractionEventStream.subscribe(

event=>{

received=event;

}

);



templeInteractionEventStream.emit(

"temple-main",

"OPEN"

);



expect(

received.type

)

.toBe(

"OPEN"

);



});



});
