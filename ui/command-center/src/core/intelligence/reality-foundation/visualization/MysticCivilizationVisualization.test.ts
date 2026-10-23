import {
    describe,
    it,
    expect
}
from "vitest";


import {
    createCivilizationVisualization
}
from "./MysticCivilizationVisualization";


import {
    createInitialRealityState
}
from "../state/MysticRealityState";



describe(
"MysticCivilizationVisualization",
()=>{


it(
"creates 3D visualization model from reality state",
()=>{


const state =
createInitialRealityState();



state.intelligence.activeModule =
"MysticEyes";


const view =
createCivilizationVisualization(
    state
);



expect(
view.title
)
.toBe(
"MysticOS"
);



expect(
view.activeIntelligence
)
.toBe(
"MysticEyes"
);



});


});