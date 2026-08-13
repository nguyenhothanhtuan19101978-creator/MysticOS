import {

test,

expect

}

from "vitest";


import {

RealitySpatialCivilizationMemoryRuntime

}

from "../runtime/RealitySpatialCivilizationMemoryRuntime";


test(

"civilization memory reaches living memory state",

()=>{


const state =

new RealitySpatialCivilizationMemoryRuntime()

.synchronize(

1,

1,

1

);



expect(

state.memoryState

)

.toBe(

"LIVING_MEMORY"

);


}

);
