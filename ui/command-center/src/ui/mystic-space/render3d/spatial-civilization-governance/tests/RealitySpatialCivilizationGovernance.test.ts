import {

test,

expect

}

from "vitest";


import {

RealitySpatialCivilizationGovernanceRuntime

}

from "../runtime/RealitySpatialCivilizationGovernanceRuntime";


test(

"spatial civilization governance reaches governed state",

()=>{


const state =

new RealitySpatialCivilizationGovernanceRuntime()

.govern(

1,

1,

1

);



expect(

state.governanceState

)

.toBe(

"GOVERNED"

);


}

);
