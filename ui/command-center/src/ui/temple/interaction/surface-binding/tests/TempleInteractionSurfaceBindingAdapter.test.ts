import {

describe,

expect,

it

}

from "vitest";


import {

templeInteractionSurfaceBindingAdapter

}

from "../TempleInteractionSurfaceBindingAdapter";



describe(

"MCK-UI-INTERACTION-005.1 Surface Binding Adapter",

()=>{


it(

"binds temple surface",

()=>{


const result =

templeInteractionSurfaceBindingAdapter.bind(

"TEMPLE",

"temple-shell"

);



expect(

result.enabled

)

.toBe(

true

);



expect(

result.bindingKey

)

.toBe(

"temple-shell"

);



});





it(

"resolves founder surface",

()=>{


templeInteractionSurfaceBindingAdapter.bind(

"FOUNDER",

"founder-zone"

);



const result =

templeInteractionSurfaceBindingAdapter.resolve(

"FOUNDER"

);



expect(

result?.bindingKey

)

.toBe(

"founder-zone"

);



});



});
