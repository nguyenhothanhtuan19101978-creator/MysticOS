import {
    SpatialFounderViewCompositionProvider
}
from "../SpatialFounderViewCompositionProvider";


const provider =
new SpatialFounderViewCompositionProvider({

    sceneId:
        "founder-spatial-command-scene",


    cameraId:
        "founder-spatial-camera",


    materialProfile:
        "mystic-spatial-material-v1",


    surface:
    {

        surfaceId:
            "founder-spatial-rendering-surface",


        gatewayId:
            "spatial-renderer-gateway",


        sceneId:
            "founder-spatial-command-scene",


        state:
            "ready",


        renderable:
            true,


        entityCount:
            25

    }

});



const composition =
    provider.provide();



if (
    composition.compositionId !==
        "founder-spatial-view-composition"
) {

    throw new Error(
        "Spatial composition identity failed"
    );

}



if (
    composition.state !==
        "ready"
) {

    throw new Error(
        "Spatial composition state failed"
    );

}



if (
    composition.cameraId !==
        "founder-spatial-camera"
) {

    throw new Error(
        "Spatial camera binding failed"
    );

}



if (
    composition.entityCount !==
        25
) {

    throw new Error(
        "Spatial entity composition failed"
    );

}



console.log(
    "SpatialFounderViewCompositionProviderTest PASS",
    composition
);
