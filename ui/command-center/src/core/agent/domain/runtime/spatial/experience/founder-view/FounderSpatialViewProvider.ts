/**
 * MCK-SPACE-010.2
 *
 * Founder Spatial View Provider
 */


import type {
FounderSpatialViewContract
}
from "./FounderSpatialViewContract";



export interface FounderSpatialViewRequest {


    focusMode:
        "overview"
        |
        "inspect";

}




export class FounderSpatialViewProvider {


    private readonly request:
        FounderSpatialViewRequest;



    constructor(
        request:
        FounderSpatialViewRequest
    ){

        this.request =
            request;

    }



    provide():
        FounderSpatialViewContract {


        return {


            viewId:
                "founder-spatial-view",



            founderId:
                "founder",



            commandCenterId:
                "founder-spatial-command-center",



            cameraId:
                "founder-spatial-camera",



            focusMode:
                this.request.focusMode,



            state:
                "active"


        };

    }

}
