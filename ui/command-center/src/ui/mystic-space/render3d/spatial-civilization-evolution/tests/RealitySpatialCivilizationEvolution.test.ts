import {

test,

expect

}

from "vitest";


import {

RealitySpatialCivilizationEvolutionRuntime

}

from "../runtime/RealitySpatialCivilizationEvolutionRuntime";


test(

"spatial civilization reaches autonomous evolution state",

()=>{


const state =

new RealitySpatialCivilizationEvolutionRuntime()

.evolve(

1,

1,

1

);



expect(

state.evolutionState

)

.toBe(

"AUTONOMOUS_EVOLUTION"

);


}

);
