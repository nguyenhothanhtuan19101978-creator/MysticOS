import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionVisualStateBinding

}

from "../TempleInteractionVisualStateBinding";



describe(

"MCK-UI-INTERACTION-004.2 Visual State Binding",

()=>{


it(

"maps active interaction to temple shell active",

()=>{


const result =

templeInteractionVisualStateBinding.bind(

"ACTIVE"

);



expect(

result.shellState

)

.toBe(

"ACTIVE"

);



});





it(

"maps selected interaction to active shell",

()=>{


const result =

templeInteractionVisualStateBinding.bind(

"SELECTED"

);



expect(

result.shellState

)

.toBe(

"ACTIVE"

);



});



});
