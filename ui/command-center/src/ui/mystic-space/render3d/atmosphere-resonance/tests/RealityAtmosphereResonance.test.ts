import {
test,
expect
}
from "vitest";


import {
RealityAtmosphereResonanceRuntime
}
from "../runtime/RealityAtmosphereResonanceRuntime";


test(

"atmosphere resonance generates environment state",

()=>{


const state =

new RealityAtmosphereResonanceRuntime()
.generate(
1,
1
);


expect(
state.resonance
)
.toBe(1);


}

);

