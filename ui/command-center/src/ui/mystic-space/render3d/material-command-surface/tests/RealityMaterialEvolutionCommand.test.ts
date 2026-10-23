import {
test,
expect
}
from "vitest";


import {
RealityMaterialEvolutionCommandRuntime
}
from "../runtime/RealityMaterialEvolutionCommandRuntime";


test(

"material evolution command generates evolution state",

()=>{


const state =

new RealityMaterialEvolutionCommandRuntime()
.generate(
1,
1
);



expect(
state.evolutionCommand
)
.toBe(
"EVOLVE"
);


}

);

