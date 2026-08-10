/**
 * MCK-SPACE-007.4
 *
 * Spatial Rendering Context Provider Test
 */


import {
SpatialRenderingContextProvider
}
from "../SpatialRenderingContextProvider";



const provider =
new SpatialRenderingContextProvider({

    sceneId:
        "founder-spatial-command-scene",


    cameraId:
        "founder-spatial-camera",


    viewport:
    {
        width:1920,
        height:1080
    }

});



const context =
provider.provide();



if(
context.contextId !==
"spatial-rendering-context"
){

throw new Error(
"Context identity failed"
);

}



if(
context.sceneId !==
"founder-spatial-command-scene"
){

throw new Error(
"Scene binding failed"
);

}



if(
context.viewport.width !== 1920
){

throw new Error(
"Viewport mapping failed"
);

}



if(
context.renderEnabled !== true
){

throw new Error(
"Render enable failed"
);

}



console.log(
"SpatialRenderingContextProviderTest PASS",
context
);
