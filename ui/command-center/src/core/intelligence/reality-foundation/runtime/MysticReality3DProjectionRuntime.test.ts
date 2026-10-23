import {
    describe,
    it,
    expect
}
from "vitest";


import {
    createReality3DProjection
}
from "./MysticReality3DProjectionRuntime";


import {
    createInitialRealityState
}
from "../state/MysticRealityState";



describe(
"MysticReality3DProjectionRuntime",
()=>{


it(
"creates reality 3d projection from state",
()=>{


const state =
createInitialRealityState();



state.intelligence.activeModule =
"MysticEyes";



const projection =
createReality3DProjection(
    state
);



expect(
projection.intelligence
)
.toBe(
"MysticEyes"
);



expect(
projection.civilization
)
.toBe(
"MysticOS"
);



});


});