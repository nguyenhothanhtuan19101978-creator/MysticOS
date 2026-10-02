import {
RealityAdaptiveContextEngine
}
from "../../../src/core/spatial/reality/living/context/RealityAdaptiveContextEngine";



const engine =
new RealityAdaptiveContextEngine();



const context =
engine.analyze(
    "mysticos-world",
    3
);



if(
context.adaptiveLevel <= 0
){

    throw new Error(
        "Adaptive context failed"
    );

}



console.log(
"MCK-SPATIAL-RENDER-020.2 PASS"
);

