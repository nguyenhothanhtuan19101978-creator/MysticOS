/**
 * MCK-SPACE-010.5
 *
 * Founder Spatial Command Gateway Provider
 */


import type {
FounderSpatialCommandGatewayContract
}
from "./FounderSpatialCommandGatewayContract";



export interface FounderSpatialCommandRequest {


    command:
        string;



    targetEntityId:
        string;

}




export class FounderSpatialCommandGatewayProvider {


    private readonly request:
        FounderSpatialCommandRequest;



    constructor(
        request:
        FounderSpatialCommandRequest
    ){

        this.request =
            request;

    }



    provide():
        FounderSpatialCommandGatewayContract {


        return {


            gatewayId:
                "founder-spatial-command-gateway",



            founderId:
                "founder",



            command:
                this.request.command,



            targetEntityId:
                this.request.targetEntityId,



            executionState:
                "received",



            state:
                "ready"


        };

    }

}
