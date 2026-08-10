/**
 * MCK-SPACE-005.4
 *
 * Spatial Camera Focus Provider
 */


import type {
    SpatialCameraFocusContract
}
from "./SpatialCameraFocusContract";



export interface SpatialCameraFocusRequest {


    cameraId:
        string;



    entityId:
        string;



    mode:
        "orbit"
        | "follow"
        | "inspect";

}





export class SpatialCameraFocusProvider {



    private readonly request:
        SpatialCameraFocusRequest;



    constructor(
        request:
            SpatialCameraFocusRequest
    ){

        this.request =
            request;

    }





    provide():
        SpatialCameraFocusContract {


        return {


            cameraId:
                this.request.cameraId,


            targetEntityId:
                this.request.entityId,


            focusMode:
                this.request.mode,


            transition:
                "smooth",


            active:
                true

        };

    }

}
