import {

test,

expect

}

from "vitest";


import {

MysticTempleEnvironmentResponseRuntime

}

from "../runtime/MysticTempleEnvironmentResponseRuntime";


test(

"temple adapts to living environment",

()=>{


const state =

new MysticTempleEnvironmentResponseRuntime()

.adapt(

1,

1,

1

);



expect(

state.responseState

)

.toBe(

"LIVING_ENVIRONMENT"

);


}

);
