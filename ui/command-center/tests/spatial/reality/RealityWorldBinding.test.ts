import {
RealityEnvironmentWorldBinding
}
from "../../../src/core/spatial/reality/world/RealityEnvironmentWorldBinding";



const binding =
new RealityEnvironmentWorldBinding();



const context =
binding.bind();



if(
    context.bindingStatus !== "BOUND"
){

    throw new Error(
        "Reality world binding failed"
    );

}



console.log(
"MCK-SPATIAL-RENDER-019.5 PASS"
);

