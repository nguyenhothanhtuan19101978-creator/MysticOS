/**
 * MCK-SPACE-004.4
 *
 * Spatial Lighting Provider Test
 */


import {
    SpatialLightingProvider
}
from "../SpatialLightingProvider";



const provider =
    new SpatialLightingProvider({

        type:
            "directional",


        intensity:
            0.8

    });



const lighting =
    provider.provide();



if (
    lighting.type !==
    "directional"
) {

    throw new Error(
        "Lighting type failed"
    );

}



if (
    lighting.intensity !==
    0.8
) {

    throw new Error(
        "Lighting intensity failed"
    );

}



if (
    lighting.enabled !==
    true
) {

    throw new Error(
        "Lighting activation failed"
    );

}



console.log(
    "SpatialLightingProviderTest PASS",
    lighting
);