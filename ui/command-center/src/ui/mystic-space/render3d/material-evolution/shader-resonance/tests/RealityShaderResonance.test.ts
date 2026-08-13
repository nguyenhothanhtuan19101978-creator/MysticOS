import {
test,
expect
}
from "vitest";


import {
RealityShaderResonanceRuntime
}
from "../runtime/RealityShaderResonanceRuntime";


test(
"shader resonance binding generates material state",
()=>{


const state =
new RealityShaderResonanceRuntime()
.bind(
0.8,
0.5,
2
);


expect(
state.emissiveIntensity
)
.toBe(0.8);


}

);
