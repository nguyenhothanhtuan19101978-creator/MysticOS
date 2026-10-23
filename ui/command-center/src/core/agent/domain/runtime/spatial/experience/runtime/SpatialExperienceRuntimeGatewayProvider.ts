/**
 * MCK-SPACE-005.9
 *
 * Spatial Experience Runtime Gateway Provider
 */


import type {
SpatialExperienceRuntimeGatewayContract
}
from "./SpatialExperienceRuntimeGatewayContract";



export interface SpatialExperienceRuntimeGatewayRequest {


    experienceId:
        string;



    entityId:
        string;

}




export class SpatialExperienceRuntimeGatewayProvider {



    private readonly request:
        SpatialExperienceRuntimeGatewayRequest;



    constructor(
        request:
            SpatialExperienceRuntimeGatewayRequest
    ){

        this.request =
            request;

    }




    provide():
        SpatialExperienceRuntimeGatewayContract {


        return {


            runtimeGatewayId:
                "spatial-experience-runtime-gateway",


            experienceId:
                this.request.experienceId,


            activeEntityId:
                this.request.entityId,


            state:
                "synchronized",


            ready:
                true

        };

    }

}
