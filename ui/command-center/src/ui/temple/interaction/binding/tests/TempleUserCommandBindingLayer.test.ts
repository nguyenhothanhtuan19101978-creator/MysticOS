import {

describe,

expect,

it

}

from "vitest";



import {

templeUserCommandBindingLayer

}

from "../TempleUserCommandBindingLayer";




describe(

"MCK-UI-INTERACTION-001.7 Temple User Command Binding",

()=>{


it(

"resolves user command",

()=>{


const result =

templeUserCommandBindingLayer.resolve(

"OPEN_SURFACE"

);



expect(result?.target)

.toBe(

"temple-main"

);



});


});
