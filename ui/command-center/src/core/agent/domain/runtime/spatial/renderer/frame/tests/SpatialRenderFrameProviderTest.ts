/**
 * MCK-SPACE-008.3
 *
 * Spatial Render Frame Provider Test
 */


import {
SpatialRenderFrameProvider
}
from "../SpatialRenderFrameProvider";



const provider =
new SpatialRenderFrameProvider({

    sceneId:
        "founder-spatial-command-scene",


    cameraId:
        "founder-spatial-camera",


    contextId:
        "spatial-rendering-context",


    nodeCount:
        25

});



const frame =
provider.provide();



if(
frame.frameId !==
"spatial-render-frame"
){

throw new Error(
"Frame identity failed"
);

}



if(
frame.nodeCount !== 25
){

throw new Error(
"Frame node count failed"
);

}



if(
frame.state !== "prepared"
){

throw new Error(
"Frame preparation failed"
);

}



console.log(
"SpatialRenderFrameProviderTest PASS",
frame
);
