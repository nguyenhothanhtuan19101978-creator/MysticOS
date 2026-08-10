$root =
"src/core/agent/domain/runtime/spatial/visualization/rendering"


New-Item `
-ItemType Directory `
-Force `
"$root/tests" |
Out-Null



@'
/**
 * MCK-SPACE-007.4
 *
 * Spatial Rendering Context Contract
 *
 * Rendering boundary for future
 * 3D engine integration.
 */


export interface SpatialViewport {


    width:
        number;


    height:
        number;

}



export interface SpatialRenderingContextContract {


    contextId:
        string;



    sceneId:
        string;



    cameraId:
        string;



    viewport:
        SpatialViewport;



    state:
        "ready"
        |
        "inactive";



    renderEnabled:
        boolean;

}
'@ |
Set-Content `
"$root/SpatialRenderingContextContract.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-007.4
 *
 * Spatial Rendering Context Provider
 */


import type {
SpatialRenderingContextContract
}
from "./SpatialRenderingContextContract";



export interface SpatialRenderingContextRequest {


    sceneId:
        string;



    cameraId:
        string;



    viewport:
    {
        width:number;
        height:number;
    };

}




export class SpatialRenderingContextProvider {



    private readonly request:
        SpatialRenderingContextRequest;



    constructor(
        request:
            SpatialRenderingContextRequest
    ){

        this.request =
            request;

    }



    provide():
        SpatialRenderingContextContract {


        return {


            contextId:
                "spatial-rendering-context",



            sceneId:
                this.request.sceneId,



            cameraId:
                this.request.cameraId,



            viewport:
                this.request.viewport,



            state:
                "ready",



            renderEnabled:
                true


        };

    }

}
'@ |
Set-Content `
"$root/SpatialRenderingContextProvider.ts" `
-Encoding UTF8





@'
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
'@ |
Set-Content `
"$root/tests/SpatialRenderingContextProviderTest.ts" `
-Encoding UTF8



Write-Host "
MCK-SPACE-007.4 Materialization Complete
"
