/**
 * MCK-SPACE-006.4
 *
 * Spatial Command Center Layout Provider
 */


import type {
SpatialCommandCenterLayoutContract
}
from "./SpatialCommandCenterLayoutContract";



export interface SpatialCommandCenterLayoutRequest {


    surfaceId:
        string;



    sceneId:
        string;



    cameraId:
        string;

}




export class SpatialCommandCenterLayoutProvider {



    private readonly request:
        SpatialCommandCenterLayoutRequest;



    constructor(
        request:
            SpatialCommandCenterLayoutRequest
    ){

        this.request =
            request;

    }




    provide():
        SpatialCommandCenterLayoutContract {


        return {


            layoutId:
                "founder-spatial-command-center-layout",



            surfaceId:
                this.request.surfaceId,



            sceneId:
                this.request.sceneId,



            cameraId:
                this.request.cameraId,



            state:
                "ready",



            immersive:
                true


        };

    }

}
