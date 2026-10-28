import {
RealityEnvironmentRuntimeIntegration
}
from "../../../src/core/spatial/reality/integration/RealityEnvironmentRuntimeIntegration";



const integration =
new RealityEnvironmentRuntimeIntegration();



const state =
integration.initialize();



if(
    !state.connected
){

    throw new Error(
        "Reality runtime integration failed"
    );

}



console.log(
"MCK-SPATIAL-RENDER-019.4 PASS"
);

