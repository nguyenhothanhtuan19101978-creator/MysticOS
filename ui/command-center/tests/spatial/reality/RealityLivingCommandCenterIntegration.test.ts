import {
RealityLivingCommandCenterProvider
}
from "../../../src/core/spatial/reality/living/command/RealityLivingCommandCenterProvider";


const provider =
new RealityLivingCommandCenterProvider();



const state =
provider.provide();



if(
state.intelligenceStatus !== "ACTIVE"
){

throw new Error(
"Command Center integration failed"
);

}


console.log(
"MCK-SPATIAL-RENDER-020.5 PASS"
);

