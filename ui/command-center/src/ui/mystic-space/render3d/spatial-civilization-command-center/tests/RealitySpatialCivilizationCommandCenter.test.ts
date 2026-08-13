import {

test,

expect

}

from "vitest";


import {

RealitySpatialCivilizationCommandCenterRuntime

}

from "../runtime/RealitySpatialCivilizationCommandCenterRuntime";


test(

"civilization command center reaches active state",

()=>{


const state =

new RealitySpatialCivilizationCommandCenterRuntime()

.integrate(

1,

1,

1

);



expect(

state.commandCenterState

)

.toBe(

"CIVILIZATION_COMMAND_ACTIVE"

);


}

);
