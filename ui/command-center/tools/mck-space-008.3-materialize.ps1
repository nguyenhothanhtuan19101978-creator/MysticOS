$root =
"src/core/agent/domain/runtime/spatial/renderer/frame"


New-Item `
-ItemType Directory `
-Force `
"$root/tests" |
Out-Null



@'
/**
 * MCK-SPACE-008.3
 *
 * Spatial Render Frame Contract
 */


export interface SpatialRenderFrameContract {


    frameId:
        string;



    sceneId:
        string;



    cameraId:
        string;



    contextId:
        string;



    nodeCount:
        number;



    state:
        "prepared"
        |
        "empty";

}
'@ |
Set-Content `
"$root/SpatialRenderFrameContract.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-008.3
 *
 * Spatial Render Frame Provider
 */


import type {
SpatialRenderFrameContract
}
from "./SpatialRenderFrameContract";



export interface SpatialRenderFrameRequest {


    sceneId:
        string;



    cameraId:
        string;



    contextId:
        string;



    nodeCount:
        number;

}




export class SpatialRenderFrameProvider {



    private readonly request:
        SpatialRenderFrameRequest;



    constructor(
        request:
            SpatialRenderFrameRequest
    ){

        this.request =
            request;

    }




    provide():
        SpatialRenderFrameContract {


        return {


            frameId:
                "spatial-render-frame",



            sceneId:
                this.request.sceneId,



            cameraId:
                this.request.cameraId,



            contextId:
                this.request.contextId,



            nodeCount:
                this.request.nodeCount,



            state:
                "prepared"


        };

    }

}
'@ |
Set-Content `
"$root/SpatialRenderFrameProvider.ts" `
-Encoding UTF8





@'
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
'@ |
Set-Content `
"$root/tests/SpatialRenderFrameProviderTest.ts" `
-Encoding UTF8



Write-Host "
MCK-SPACE-008.3 Materialization Complete
"