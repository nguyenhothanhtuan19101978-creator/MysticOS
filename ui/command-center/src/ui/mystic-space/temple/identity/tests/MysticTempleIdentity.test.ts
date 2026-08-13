import {

test,

expect

}

from "vitest";


import {

MysticTempleIdentityRuntime

}

from "../runtime/MysticTempleIdentityRuntime";


test(

"mystic temple reaches living identity",

()=>{


const state =

new MysticTempleIdentityRuntime()

.manifest(

1,

1

);



expect(

state.identityState

)

.toBe(

"LIVING_TEMPLE"

);


}

);
