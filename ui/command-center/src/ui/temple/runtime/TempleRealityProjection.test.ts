import {
    describe,
    it,
    expect
}
from "vitest";


import {
    createTempleRealityProjection
}
from "./TempleRealityProjection";


import {
    createInitialRealityState
}
from "../../../core/intelligence/reality-foundation/state/MysticRealityState";



describe(
"TempleRealityProjection",
()=>{


it(
"creates temple reality projection",
()=>{


const state =
createInitialRealityState();



state.intelligence.activeModule =
"MysticEyes";



const projection =
createTempleRealityProjection(
    state
);



expect(
projection.templeIdentity
)
.toBe(
"MysticOS"
);



expect(
projection.intelligencePresence
)
.toBe(
"MysticEyes"
);



});


});