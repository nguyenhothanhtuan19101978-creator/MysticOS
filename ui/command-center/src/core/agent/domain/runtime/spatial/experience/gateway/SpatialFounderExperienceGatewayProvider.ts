/**
 * MCK-SPACE-005.7
 *
 * Spatial Founder Experience Gateway Provider
 */


import type {
SpatialFounderExperienceGatewayContract
}
from "./SpatialFounderExperienceGatewayContract";



export interface FounderExperienceGatewayRequest {


    intent:
        "observe"
        | "focus"
        | "inspect";



    entityId:
        string;

}




export class SpatialFounderExperienceGatewayProvider {


    private readonly request:
        FounderExperienceGatewayRequest;



    constructor(
        request:
            FounderExperienceGatewayRequest
    ){

        this.request =
            request;

    }




    provide():
        SpatialFounderExperienceGatewayContract {


        return {


            gatewayId:
                "founder-spatial-experience-gateway",


            founderIntent:
                this.request.intent,


            entityId:
                this.request.entityId,


            experienceState:
                "synchronized"

        };

    }

}
