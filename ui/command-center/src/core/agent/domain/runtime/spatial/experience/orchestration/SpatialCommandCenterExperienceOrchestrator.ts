/**
 * MCK-SPACE-005.8
 *
 * Spatial Command Center Experience Orchestrator
 */


import type {
SpatialCommandCenterExperienceContract
}
from "./SpatialCommandCenterExperienceContract";



export interface SpatialExperienceOrchestrationRequest {


    entityId:
        string;



    focusActive:
        boolean;

}




export class SpatialCommandCenterExperienceOrchestrator {


    private readonly request:
        SpatialExperienceOrchestrationRequest;



    constructor(
        request:
            SpatialExperienceOrchestrationRequest
    ){

        this.request =
            request;

    }




    orchestrate():
        SpatialCommandCenterExperienceContract {


        return {


            experienceId:
                "spatial-command-center-experience",


            activeEntityId:
                this.request.entityId,


            status:
                this.request.focusActive
                ? "focused"
                : "active",


            synchronized:
                true

        };

    }

}
