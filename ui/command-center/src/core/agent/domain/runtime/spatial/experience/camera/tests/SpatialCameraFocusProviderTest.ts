import {
    SpatialCameraFocusProvider
}
from "../SpatialCameraFocusProvider";


const provider =
new SpatialCameraFocusProvider({

    cameraId:
        "founder-spatial-camera",


    targetEntity:
        "constitution-core-node"

});


const focus =
    provider.provide();



if (
    focus.focusId !==
        "founder-camera-focus"
) {

    throw new Error(
        "Camera focus identity failed"
    );

}



if (
    focus.cameraId !==
        "founder-spatial-camera"
) {

    throw new Error(
        "Camera binding failed"
    );

}



if (
    focus.targetEntity !==
        "constitution-core-node"
) {

    throw new Error(
        "Camera target propagation failed"
    );

}



if (
    focus.state !==
        "focused"
) {

    throw new Error(
        "Camera focus state failed"
    );

}



console.log(
    "SpatialCameraFocusProviderTest PASS",
    focus
);
