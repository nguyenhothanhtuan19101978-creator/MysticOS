import type {
    SpatialEntitySelectionContract
}
from "./SpatialEntitySelectionContract";


export interface SpatialEntitySelectionRequest {

    entityId:
        string;


    entityType:
        string;

}



export class SpatialEntitySelectionProvider {


    private readonly request:
        SpatialEntitySelectionRequest;



    constructor(
        request:
            SpatialEntitySelectionRequest
    ) {

        this.request =
            request;

    }



    provide():
        SpatialEntitySelectionContract {


        return {

            selectionId:
                "founder-spatial-selection",


            entityId:
                this.request.entityId,


            entityType:
                this.request.entityType,


            state:
                "focused",


            focusEnabled:
                true

        };

    }

}
