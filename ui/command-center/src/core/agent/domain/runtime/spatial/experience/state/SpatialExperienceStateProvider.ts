/**
 * MCK-SPACE-005.6
 *
 * Spatial Experience State Provider
 */


import type {
SpatialExperienceStateContract
}
from "./SpatialExperienceStateContract";



export interface SpatialExperienceStateRequest {


    entityId:
        string;



    focused:
        boolean;

}




export class SpatialExperienceStateProvider {



    private readonly request:
        SpatialExperienceStateRequest;



    constructor(
        request:
            SpatialExperienceStateRequest
    ){

        this.request =
            request;

    }




    provide():
        SpatialExperienceStateContract {


        return {


            stateId:
                "spatial-experience-state",


            activeEntityId:
                this.request.entityId,


            status:
                this.request.focused
                ? "focused"
                : "active",


            synchronized:
                true

        };

    }

}
