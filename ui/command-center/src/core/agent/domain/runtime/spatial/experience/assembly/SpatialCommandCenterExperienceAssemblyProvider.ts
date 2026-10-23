/**
 * MCK-SPACE-005.10
 *
 * Spatial Command Center Experience Assembly Provider
 */


import type {
SpatialCommandCenterExperienceAssemblyContract
}
from "./SpatialCommandCenterExperienceAssemblyContract";



export interface SpatialExperienceAssemblyRequest {


    runtimeGatewayId:
        string;



    experienceId:
        string;



    entityId:
        string;

}




export class SpatialCommandCenterExperienceAssemblyProvider {



    private readonly request:
        SpatialExperienceAssemblyRequest;



    constructor(
        request:
            SpatialExperienceAssemblyRequest
    ){

        this.request =
            request;

    }




    provide():
        SpatialCommandCenterExperienceAssemblyContract {


        return {


            assemblyId:
                "spatial-command-center-experience-assembly",


            runtimeGatewayId:
                this.request.runtimeGatewayId,


            experienceId:
                this.request.experienceId,


            activeEntityId:
                this.request.entityId,


            state:
                "assembled",


            ready:
                true

        };

    }

}
