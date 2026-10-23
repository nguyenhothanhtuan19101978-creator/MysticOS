/**
 * MCK-SPACE-004.6
 *
 * Spatial Rendering Composition Provider Test
 */


import {
    SpatialRenderingCompositionProvider
}
from "../SpatialRenderingCompositionProvider";


import {
    SpatialCameraProvider
}
from "../../camera/SpatialCameraProvider";


import {
    SpatialLightingProvider
}
from "../../lighting/SpatialLightingProvider";


import {
    SpatialMaterialProvider
}
from "../../material/SpatialMaterialProvider";



const camera =
    new SpatialCameraProvider({

        mode:
            "orbit",

        width:
            1920,

        height:
            1080

    })
    .provide();



const lighting =
    new SpatialLightingProvider({

        type:
            "directional",

        intensity:
            0.8

    })
    .provide();



const material =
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

    })
    .provide();



const provider =
    new SpatialRenderingCompositionProvider({

        scene:
        {

            sceneId:
                "founder-spatial-command-scene",


            entityCount:
                25

        },


        camera,


        lighting,


        material

    });



const composition =
    provider.provide();



if (
    composition.state !==
    "ready"
) {

    throw new Error(
        "Composition state failed"
    );

}



if (
    composition.scene.sceneId !==
    "founder-spatial-command-scene"
) {

    throw new Error(
        "Scene composition failed"
    );

}



if (
    composition.camera.cameraId !==
    "founder-spatial-camera"
) {

    throw new Error(
        "Camera composition failed"
    );

}



if (
    composition.lighting.lightingId !==
    "founder-spatial-lighting"
) {

    throw new Error(
        "Lighting composition failed"
    );

}



if (
    composition.material.materialId !==
    "founder-spatial-material"
) {

    throw new Error(
        "Material composition failed"
    );

}



console.log(
    "SpatialRenderingCompositionProviderTest PASS",
    composition
);