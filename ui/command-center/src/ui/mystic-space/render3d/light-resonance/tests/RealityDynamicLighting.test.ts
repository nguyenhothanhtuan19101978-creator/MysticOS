import {
test,
expect
}
from "vitest";


import {
RealityDynamicLightingRuntime
}
from "../runtime/RealityDynamicLightingRuntime";


test(

"dynamic lighting resonance generates light state",

()=>{


const state =

new RealityDynamicLightingRuntime()
.generate(
1,
0.5
);



expect(
state.intensity
)
.toBeGreaterThan(0);


}

);

