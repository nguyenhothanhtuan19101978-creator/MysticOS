/**
 * MCK-SPACE-005.1
 *
 * Spatial Render Instance Provider Test
 */


import {
    SpatialRenderInstanceProvider
}
from "../SpatialRenderInstanceProvider";


import {
    SpatialRenderingCompositionProvider
}
from "../../composition/SpatialRenderingCompositionProvider";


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



const composition =
    new SpatialRenderingCompositionProvider({

        scene:
        {

            sceneId:
                "founder-spatial-command-scene",


            entityCount:
                25

        },


        camera:
            new SpatialCameraProvider({

                mode:
                    "orbit",

                width:
                    1920,

                height:
                    1080

            })
            .provide(),



        lighting:
            new SpatialLightingProvider({

                type:
                    "directional",

                intensity:
                    0.8

            })
            .provide(),



        material:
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
            .provide()


    })
    .provide();



const instance =
    new SpatialRenderInstanceProvider(
        composition
    )
    .provide();



if (
    instance.state !==
    "ready"
) {

    throw new Error(
        "Render instance state failed"
    );

}



if (
    instance.entityCount !==
    25
) {

    throw new Error(
        "Entity propagation failed"
    );

}



if (
    instance.rendererReady !==
    true
) {

    throw new Error(
        "Renderer readiness failed"
    );

}



console.log(
    "SpatialRenderInstanceProviderTest PASS",
    instance
);