import {

test,

expect

}

from "vitest";


import {

RealitySpatialCivilizationDecisionRuntime

}

from "../runtime/RealitySpatialCivilizationDecisionRuntime";


test(

"spatial civilization reaches autonomous decision state",

()=>{


const state =

new RealitySpatialCivilizationDecisionRuntime()

.decide(

1,

1,

1

);



expect(

state.decisionState

)

.toBe(

"AUTONOMOUS_DECISION"

);


}

);
