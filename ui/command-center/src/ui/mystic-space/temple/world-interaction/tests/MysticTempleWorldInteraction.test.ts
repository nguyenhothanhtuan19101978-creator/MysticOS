import {

test,

expect

}

from "vitest";


import {

MysticTempleWorldInteractionRuntime

}

from "../runtime/MysticTempleWorldInteractionRuntime";


test(

"temple connects with living world",

()=>{


const state =

new MysticTempleWorldInteractionRuntime()

.respond(

1,

1,

1

);



expect(

state.interactionState

)

.toBe(

"WORLD_CONNECTED"

);


}

);
