/**
 * MCK-SPACE-004.5
 *
 * Spatial Material Provider
 */


import type {
    SpatialMaterialContract
}
from "./SpatialMaterialContract";



export interface SpatialMaterialRequest {


    type:
        "solid"
        | "metallic"
        | "transparent";



    color:
    {

        r:
            number;


        g:
            number;


        b:
            number;

    };


    roughness:
        number;



    metallic:
        number;

}



export class SpatialMaterialProvider {


    private readonly request:
        SpatialMaterialRequest;



    constructor(
        request:
            SpatialMaterialRequest
    ) {

        this.request =
            request;

    }



    provide():
        SpatialMaterialContract {


        return {


            materialId:
                "founder-spatial-material",



            type:
                this.request.type,



            color:
                this.request.color,



            roughness:
                this.request.roughness,



            metallic:
                this.request.metallic,



            opacity:
                1,



            transparent:
                false

        };

    }

}