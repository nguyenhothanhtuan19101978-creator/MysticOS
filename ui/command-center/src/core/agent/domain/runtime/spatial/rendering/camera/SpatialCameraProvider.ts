/**
 * MCK-SPACE-004.3
 *
 * Spatial Camera Provider
 */


import type {
    SpatialCameraContract
}
from "./SpatialCameraContract";



export interface SpatialCameraRequest {


    mode:
        "fixed"
        | "orbit"
        | "immersive";



    width:
        number;



    height:
        number;

}



export class SpatialCameraProvider {


    private readonly request:
        SpatialCameraRequest;



    constructor(
        request:
            SpatialCameraRequest
    ) {

        this.request =
            request;

    }



    provide():
        SpatialCameraContract {


        return {


            cameraId:
                "founder-spatial-camera",



            mode:
                this.request.mode,



            viewport:
            {

                width:
                    this.request.width,


                height:
                    this.request.height

            },



            position:
            {

                x:
                    0,


                y:
                    5,


                z:
                    10

            }

        };

    }

}