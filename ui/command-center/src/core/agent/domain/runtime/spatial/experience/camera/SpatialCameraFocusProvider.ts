import type {
    SpatialCameraFocusContract
}
from "./SpatialCameraFocusContract";


export interface SpatialCameraFocusRequest {


    cameraId:
        string;


    targetEntity:
        string;

}



export class SpatialCameraFocusProvider {


    private readonly request:
        SpatialCameraFocusRequest;



    constructor(
        request:
            SpatialCameraFocusRequest
    ) {

        this.request =
            request;

    }



    provide():
        SpatialCameraFocusContract {


        return {

            focusId:
                "founder-camera-focus",


            cameraId:
                this.request.cameraId,


            targetEntity:
                this.request.targetEntity,


            state:
                "focused",


            transitionDuration:
                800

        };

    }

}
