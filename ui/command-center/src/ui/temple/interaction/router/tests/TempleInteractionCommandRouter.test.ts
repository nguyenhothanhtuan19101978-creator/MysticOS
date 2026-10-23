import type { TempleInteractionCommand } from "../TempleInteractionCommandRouterContract";
import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionCommandRouter

}

from "../TempleInteractionCommandRouter";



describe(

"MCK-UI-INTERACTION-003.9 Command Router",

()=>{


it(

"routes command to target handler",

()=>{


let received: TempleInteractionCommand | undefined;



templeInteractionCommandRouter.register(

"TEMPLE",

command=>{

received=command;

}

);



templeInteractionCommandRouter.route({

source:

"user",


target:

"TEMPLE",


type:

"OPEN"

});



expect(

received.type

)

.toBe(

"OPEN"

);



});



});
