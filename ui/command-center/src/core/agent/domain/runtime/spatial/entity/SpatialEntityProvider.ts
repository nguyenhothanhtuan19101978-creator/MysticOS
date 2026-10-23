/**
 * MCK-SPACE-003.2
 *
 * Spatial Entity Provider
 */


import type {
    SpatialEntityContract
} from "./SpatialEntityContract";



export interface SpatialEntityRequest {


    entityId:
        string;



    name:
        string;



    intelligenceReference:
        string;



    position:
    {

        x:
            number;


        y:
            number;


        z:
            number;

    };

}



export class SpatialEntityProvider {


    private readonly request:
        SpatialEntityRequest;



    constructor(
        request:
            SpatialEntityRequest
    ) {

        this.request =
            request;

    }



    provide():
        SpatialEntityContract {


        return {


            entityId:
                this.request.entityId,


            name:
                this.request.name,


            state:
                "visible",


            position:
                this.request.position,


            intelligenceReference:
                this.request.intelligenceReference


        };

    }

}
