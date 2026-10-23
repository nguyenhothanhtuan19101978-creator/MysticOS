/**
 * MCK-SPACE-004.4
 *
 * Spatial Lighting Provider
 */


import type {
    SpatialLightingContract
}
from "./SpatialLightingContract";



export interface SpatialLightingRequest {


    type:
        "ambient"
        | "directional"
        | "point";



    intensity:
        number;

}



export class SpatialLightingProvider {


    private readonly request:
        SpatialLightingRequest;



    constructor(
        request:
            SpatialLightingRequest
    ) {

        this.request =
            request;

    }



    provide():
        SpatialLightingContract {


        return {


            lightingId:
                "founder-spatial-lighting",



            type:
                this.request.type,



            intensity:
                this.request.intensity,



            color:
            {

                r:
                    1,


                g:
                    1,


                b:
                    1

            },



            enabled:
                true

        };

    }

}