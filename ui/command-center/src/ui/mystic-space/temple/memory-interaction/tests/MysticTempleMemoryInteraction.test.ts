import {

test,

expect

}

from "vitest";


import {

MysticTempleMemoryInteractionRuntime

}

from "../runtime/MysticTempleMemoryInteractionRuntime";


test(

"temple connects with living memory",

()=>{


const state =

new MysticTempleMemoryInteractionRuntime()

.synchronize(

1,

1,

1

);



expect(

state.memoryState

)

.toBe(

"LIVING_MEMORY_CONNECTED"

);


}

);
