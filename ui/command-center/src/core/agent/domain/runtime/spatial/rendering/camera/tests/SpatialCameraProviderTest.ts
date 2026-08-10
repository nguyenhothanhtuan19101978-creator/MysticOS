/**
 * MCK-SPACE-004.3
 *
 * Spatial Camera Provider Test
 */


import {
    SpatialCameraProvider
}
from "../SpatialCameraProvider";



const provider =
    new SpatialCameraProvider({

        mode:
            "orbit",


        width:
            1920,


        height:
            1080

    });



const camera =
    provider.provide();



if (
    camera.mode !==
    "orbit"
) {

    throw new Error(
        "Camera mode failed"
    );

}



if (
    camera.viewport.width !==
    1920
) {

    throw new Error(
        "Viewport width failed"
    );

}



if (
    camera.position.z !==
    10
) {

    throw new Error(
        "Camera position failed"
    );

}



console.log(
    "SpatialCameraProviderTest PASS",
    camera
);