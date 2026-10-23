import {

test,

expect

}

from "vitest";


import {

MysticTempleShellRuntime

}

from "../runtime/MysticTempleShellRuntime";


test(

"temple shell reaches manifested state",

()=>{


const state =

new MysticTempleShellRuntime()

.manifest(

1,

1

);



expect(

state.shellState

)

.toBe(

"MANIFESTED_SHELL"

);


}

);
