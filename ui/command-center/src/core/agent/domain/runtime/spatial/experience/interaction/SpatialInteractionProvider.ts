import type {
    SpatialInteractionContract,
    SpatialInteractionType
}
from "./SpatialInteractionContract";


export interface SpatialInteractionRequest {

    type:
        SpatialInteractionType;


    targetEntity:
        string;

}



export class SpatialInteractionProvider {


    private readonly request:
        SpatialInteractionRequest;



    constructor(
        request:
            SpatialInteractionRequest
    ) {

        this.request =
            request;

    }



    provide():
        SpatialInteractionContract {


        return {

            interactionId:
                "founder-spatial-interaction",


            type:
                this.request.type,


            targetEntity:
                this.request.targetEntity,


            state:
                "completed",


            confidence:
                0.99

        };

    }

}
