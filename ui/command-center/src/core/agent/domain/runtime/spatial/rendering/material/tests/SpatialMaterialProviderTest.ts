/**
 * MCK-SPACE-004.5
 *
 * Spatial Material Provider Test
 */


import {
    SpatialMaterialProvider
}
from "../SpatialMaterialProvider";



const provider =
    new SpatialMaterialProvider({

        type:
            "metallic",


        color:
        {

            r:
                0.8,


            g:
                0.8,


            b:
                0.85

        },


        roughness:
            0.2,


        metallic:
            0.95

    });



const material =
    provider.provide();



if (
    material.type !==
    "metallic"
) {

    throw new Error(
        "Material type failed"
    );

}



if (
    material.metallic !==
    0.95
) {

    throw new Error(
        "Metallic value failed"
    );

}



if (
    material.transparent !==
    false
) {

    throw new Error(
        "Transparency state failed"
    );

}



console.log(
    "SpatialMaterialProviderTest PASS",
    material
);