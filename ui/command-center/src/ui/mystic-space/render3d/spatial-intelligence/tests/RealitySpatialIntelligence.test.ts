import {

test,

expect

}

from "vitest";


import {

RealitySpatialIntelligenceRuntime

}

from "../runtime/RealitySpatialIntelligenceRuntime";



test(

"spatial intelligence reaches adaptive state",

()=>{


const state =

new RealitySpatialIntelligenceRuntime()
.evaluate(

1,

1,

1

);



expect(

state.decisionMode

)
.toBe(

"ADAPT"

);



}

);
