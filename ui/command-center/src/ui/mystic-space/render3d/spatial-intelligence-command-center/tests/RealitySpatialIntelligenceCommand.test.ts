import {

test,

expect

}

from "vitest";


import {

RealitySpatialIntelligenceCommandRuntime

}

from "../runtime/RealitySpatialIntelligenceCommandRuntime";


test(

"spatial intelligence integrates into command center",

()=>{


const state =

new RealitySpatialIntelligenceCommandRuntime()

.integrate(

1,

1,

1

);



expect(

state.commandMode

)

.toBe(

"ACTIVE_COMMAND"

);


}

);
