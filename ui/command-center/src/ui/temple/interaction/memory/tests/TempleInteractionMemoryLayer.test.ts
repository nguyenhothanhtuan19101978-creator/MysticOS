import {

describe,

expect,

it

}

from "vitest";



import {

templeInteractionMemoryLayer

}

from "../TempleInteractionMemoryLayer";



describe(

"MCK-UI-INTERACTION-001.8 Temple Interaction Memory",

()=>{


it(

"stores interaction record",

()=>{


templeInteractionMemoryLayer.record({

surfaceId:

"temple-main",


action:

"OPEN",


timestamp:

Date.now()

});



const latest =

templeInteractionMemoryLayer.latest();



expect(

latest?.surfaceId

)

.toBe(

"temple-main"

);



});


});
