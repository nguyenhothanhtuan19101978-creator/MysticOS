/**
 * MCK-SPACE-004.1
 *
 * Spatial Rendering Provider Test
 */


import {
    SpatialRenderingProvider
}
from "../SpatialRenderingProvider";



const provider =
    new SpatialRenderingProvider({

        sceneId:
            "founder-spatial-command-scene",


        renderMode:
            "3d",


        visibleEntities:
            25

    });



const rendering =
    provider.provide();



if (
    rendering.renderMode !==
    "3d"
) {

    throw new Error(
        "Spatial render mode failed"
    );

}



if (
    rendering.cameraMode !==
    "orbit"
) {

    throw new Error(
        "Spatial camera contract failed"
    );

}



if (
    rendering.lightingMode !==
    "dynamic"
) {

    throw new Error(
        "Spatial lighting contract failed"
    );

}



console.log(
    "SpatialRenderingProviderTest PASS",
    rendering
);
