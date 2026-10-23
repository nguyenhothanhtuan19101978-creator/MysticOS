import {

describe,

expect,

it

}

from "vitest";



import {

templeCommandExperienceLayer

}

from "../TempleCommandExperienceLayer";



describe(

"MCK-UI-INTERACTION-002.2 Command Experience",

()=>{


it(

"activates experience state",

()=>{


const state =

templeCommandExperienceLayer.dispatch(

"temple-main",

"FOCUS"

);



expect(

state.active

)

.toBe(true);



});


});
