import {
RealityIntelligenceSurfaceAdapter
}
from "../../../src/core/spatial/reality/ui/RealityIntelligenceSurfaceAdapter";



const adapter =
new RealityIntelligenceSurfaceAdapter();



const state =
adapter.getState();



if(!state.evidenceAvailable){

    throw new Error(
        "Surface evidence missing"
    );

}



console.log(
"MCK-SPATIAL-RENDER-019.3 PASS"
);
