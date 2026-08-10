/**
 * MCK-SPACE-007.2
 *
 * Spatial Visual Entity Provider
 */


import type {
SpatialVisualEntityContract
}
from "./SpatialVisualEntityContract";



export interface SpatialVisualEntityRequest {


    entityId:
        string;



    position:
    {
        x:number;
        y:number;
        z:number;
    };

}




export class SpatialVisualEntityProvider {



    private readonly request:
        SpatialVisualEntityRequest;



    constructor(
        request:
            SpatialVisualEntityRequest
    ){

        this.request =
            request;

    }



    provide():
        SpatialVisualEntityContract {


        return {


            entityId:
                this.request.entityId,



            position:
                this.request.position,



            rotation:
            {
                x:0,
                y:0,
                z:0
            },



            scale:
            {
                x:1,
                y:1,
                z:1
            },



            state:
                "visible",



            interactive:
                true


        };

    }

}
