import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionSurfaceController

}

from "../TempleInteractionSurfaceController";



describe(

"MCK-UI-INTERACTION-004.3 Surface Controller",

()=>{


it(

"mounts temple surface",

()=>{


const result =

templeInteractionSurfaceController.mount(

"temple-main"

);



expect(

result.lifecycle

)

.toBe(

"MOUNTED"

);



});





it(

"moves surface to active",

()=>{


templeInteractionSurfaceController.transition(

"temple-main",

"ACTIVE"

);



const result =

templeInteractionSurfaceController.get(

"temple-main"

);



expect(

result?.lifecycle

)

.toBe(

"ACTIVE"

);



});



});
