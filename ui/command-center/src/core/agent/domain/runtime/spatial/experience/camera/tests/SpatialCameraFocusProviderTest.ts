/**
 * MCK-SPACE-005.4
 *
 * Spatial Camera Focus Provider Test
 */


import {
    SpatialCameraFocusProvider
}
from "../SpatialCameraFocusProvider";



const provider =
new SpatialCameraFocusProvider({

    cameraId:
        "founder-spatial-camera",


    entityId:
        "constitution-core-node",


    mode:
        "inspect"

});



const focus =
provider.provide();



if(
focus.cameraId !==
"founder-spatial-camera"
){

throw new Error(
"Camera identity failed"
);

}



if(
focus.targetEntityId !==
"constitution-core-node"
){

throw new Error(
"Camera target failed"
);

}



if(
focus.focusMode !==
"inspect"
){

throw new Error(
"Camera mode failed"
);

}



if(
focus.active !== true
){

throw new Error(
"Camera activation failed"
);

}



console.log(
"SpatialCameraFocusProviderTest PASS",
focus
);
