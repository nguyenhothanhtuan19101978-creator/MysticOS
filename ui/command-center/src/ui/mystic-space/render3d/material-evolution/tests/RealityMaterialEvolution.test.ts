import {
test,
expect
}
from "vitest";


import {
RealityMaterialEvolutionEngine
}
from "../engines/RealityMaterialEvolutionEngine";


test(
"material evolution generates living phase",
()=>{

const state =
new RealityMaterialEvolutionEngine()
.generate();


expect(
state.materialPhase
)
.toBe("living");


}

);