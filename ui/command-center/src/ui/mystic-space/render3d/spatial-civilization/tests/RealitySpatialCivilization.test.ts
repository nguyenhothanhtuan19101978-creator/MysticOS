import {

test,

expect

}

from "vitest";


import {

RealitySpatialCivilizationRuntime

}

from "../runtime/RealitySpatialCivilizationRuntime";


test(

"spatial civilization reaches autonomous state",

()=>{


const state =

new RealitySpatialCivilizationRuntime()

.evolve(

1,

1,

1

);



expect(

state.civilizationState

)

.toBe(

"AUTONOMOUS_CIVILIZATION"

);


}

);
