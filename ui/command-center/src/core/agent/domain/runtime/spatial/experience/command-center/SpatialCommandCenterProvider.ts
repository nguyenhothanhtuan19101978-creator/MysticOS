/**
 * MCK-SPACE-010.1
 *
 * Spatial Command Center Provider
 */


import type {
SpatialCommandCenterContract
}
from "./SpatialCommandCenterContract";



export interface SpatialCommandCenterRequest {


    deviceClass:
        "desktop"
        |
        "mobile"
        |
        "tablet"
        |
        "xr";

}



export class SpatialCommandCenterProvider {


    private readonly request:
        SpatialCommandCenterRequest;



    constructor(
        request:
        SpatialCommandCenterRequest
    ){

        this.request =
            request;

    }



    provide():
        SpatialCommandCenterContract {


        return {


            commandCenterId:
                "founder-spatial-command-center",



            sceneId:
                "founder-spatial-command-scene",



            cameraId:
                "founder-spatial-camera",



            deviceClass:
                this.request.deviceClass,



            activeZones:
            [
                "constitution-zone",
                "intelligence-zone",
                "memory-zone",
                "runtime-zone"
            ],



            state:
                "ready"


        };

    }

}
