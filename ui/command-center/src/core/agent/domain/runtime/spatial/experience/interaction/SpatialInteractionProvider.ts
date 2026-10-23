/**
 * MCK-SPACE-005.5
 *
 * Spatial Interaction Provider
 */


import type {
    SpatialInteractionContract
}
from "./SpatialInteractionContract";



export interface SpatialInteractionRequest {


    entityId:
        string;



    type:
        "select"
        | "focus"
        | "inspect";

}




export class SpatialInteractionProvider {



    private readonly request:
        SpatialInteractionRequest;



    constructor(
        request:
            SpatialInteractionRequest
    ){

        this.request =
            request;

    }





    provide():
        SpatialInteractionContract {


        return {


            interactionId:
                "spatial-interaction-runtime",


            entityId:
                this.request.entityId,


            interactionType:
                this.request.type,


            source:
                "founder-command-center",


            processed:
                true

        };

    }

}
