import {

test,

expect

}

from "vitest";


import {

MysticTempleAtmosphereRuntime

}

from "../runtime/MysticTempleAtmosphereRuntime";


test(

"temple atmosphere reaches living state",

()=>{


const state =

new MysticTempleAtmosphereRuntime()

.resonate(

1,

1,

1

);



expect(

state.atmosphereState

)

.toBe(

"LIVING_ATMOSPHERE"

);


}

);
