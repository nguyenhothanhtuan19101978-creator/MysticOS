import {

describe,

expect,

it

}

from "vitest";


import {

templeGestureCommandLayer

}

from "../TempleGestureCommandLayer";



describe(

"MCK-UI-INTERACTION-003.3 Gesture Command Layer",

()=>{


it(

"maps click to open command",

()=>{


const result =

templeGestureCommandLayer.translate(

"temple-main",

"CLICK"

);



expect(

result.command

)

.toBe(

"OPEN"

);



});



it(

"maps mouse enter to focus",

()=>{


const result =

templeGestureCommandLayer.translate(

"temple-main",

"MOUSE_ENTER"

);



expect(

result.command

)

.toBe(

"FOCUS"

);



});



});
