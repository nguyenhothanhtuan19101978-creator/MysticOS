import {

describe,

expect,

it

}

from "vitest";


import {

templeSurfaceInteractionAdapter

}

from "../TempleSurfaceInteractionAdapter";



describe(

"MCK-UI-INTERACTION-002.4 Surface Adapter",

()=>{


it(

"returns active feedback on click",

()=>{


const result =

templeSurfaceInteractionAdapter.click(

"temple-main"

);



expect(

result.state

)

.toBe(

"ACTIVE"

);



});


});
