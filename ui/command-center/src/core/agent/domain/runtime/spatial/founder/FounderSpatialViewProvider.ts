/**
 * MCK-SPACE-003.4
 *
 * Founder Spatial View Provider
 */


import type {
    FounderSpatialViewContract
} from "./FounderSpatialViewContract";



export interface FounderSpatialViewRequest {


    viewId:
        string;



    workspaceId:
        string;



    observationScope:
        string;



    entityCount:
        number;

}



export class FounderSpatialViewProvider {


    private readonly request:
        FounderSpatialViewRequest;



    constructor(
        request:
            FounderSpatialViewRequest
    ) {

        this.request =
            request;

    }



    provide():
        FounderSpatialViewContract {


        return {


            viewId:
                this.request.viewId,


            state:
                "active",


            workspaceId:
                this.request.workspaceId,


            observationScope:
                this.request.observationScope,


            entityCount:
                this.request.entityCount

        };

    }

}
