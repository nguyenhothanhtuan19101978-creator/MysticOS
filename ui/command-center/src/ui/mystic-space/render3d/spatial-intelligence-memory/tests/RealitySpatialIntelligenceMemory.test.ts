import {

test,

expect

}

from "vitest";


import {

RealitySpatialIntelligenceMemoryRuntime

}

from "../runtime/RealitySpatialIntelligenceMemoryRuntime";



test(

"spatial intelligence memory preserves continuity",

()=>{


const state =

new RealitySpatialIntelligenceMemoryRuntime()

.bind(

1,

1,

[1,1]

);



expect(

state.persistenceMode

)

.toBe(

"ACTIVE"

);


expect(

state.continuityScore

)

.toBe(1);


}

);

