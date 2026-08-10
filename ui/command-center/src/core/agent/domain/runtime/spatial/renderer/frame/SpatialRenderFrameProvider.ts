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
