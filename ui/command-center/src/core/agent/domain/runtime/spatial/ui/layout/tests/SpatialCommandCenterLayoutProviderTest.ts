/**
 * MCK-SPACE-006.4
 *
 * Spatial Command Center Layout Test
 */


import {
SpatialCommandCenterLayoutProvider
}
from "../SpatialCommandCenterLayoutProvider";



const provider =
new SpatialCommandCenterLayoutProvider({

    surfaceId:
        "founder-spatial-command-surface",


    sceneId:
        "founder-spatial-command-scene",


    cameraId:
        "founder-spatial-camera"

});



const layout =
provider.provide();



if(
layout.layoutId !==
"founder-spatial-command-center-layout"
){

throw new Error(
"Layout identity failed"
);

}



if(
layout.state !==
"ready"
){

throw new Error(
"Layout state failed"
);

}



if(
layout.immersive !== true
){

throw new Error(
"Immersive mode failed"
);

}



console.log(
"SpatialCommandCenterLayoutProviderTest PASS",
layout
);
