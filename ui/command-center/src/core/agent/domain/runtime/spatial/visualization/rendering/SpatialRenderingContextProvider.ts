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
