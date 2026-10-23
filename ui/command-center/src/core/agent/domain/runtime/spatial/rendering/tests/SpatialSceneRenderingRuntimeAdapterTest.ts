/**
 * MCK-SPACE-004.2
 *
 * Spatial Scene Rendering Runtime Adapter Test
 */


import {
    SpatialSceneRenderingRuntimeAdapter
}
from "../adapter/SpatialSceneRenderingRuntimeAdapter";



const adapter =
    new SpatialSceneRenderingRuntimeAdapter({

        sceneId:
            "founder-spatial-command-scene",


        entities:
            25

    });



const runtime =
    adapter.materialize();



if (
    runtime.state !==
    "ready"
) {

    throw new Error(
        "Rendering runtime state failed"
    );

}



if (
    runtime.renderable !== true
) {

    throw new Error(
        "Rendering materialization failed"
    );

}



if (
    runtime.entityCount !==
    25
) {

    throw new Error(
        "Entity propagation failed"
    );

}



console.log(
    "SpatialSceneRenderingRuntimeAdapterTest PASS",
    runtime
);