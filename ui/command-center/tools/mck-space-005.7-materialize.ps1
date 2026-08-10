$root =
"src/core/agent/domain/runtime/spatial/experience/gateway"


New-Item `
-ItemType Directory `
-Force `
"$root/tests" |
Out-Null



@'
/**
 * MCK-SPACE-005.7
 *
 * Spatial Founder Experience Gateway Contract
 */


export type FounderExperienceIntent =
    | "observe"
    | "focus"
    | "inspect";



export interface SpatialFounderExperienceGatewayContract {


    gatewayId:
        string;



    founderIntent:
        FounderExperienceIntent;



    entityId:
        string;



    experienceState:
        "synchronized"
        | "pending";

}
'@ |
Set-Content `
"$root/SpatialFounderExperienceGatewayContract.ts" `
-Encoding UTF8





@'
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
'@ |
Set-Content `
"$root/SpatialFounderExperienceGatewayProvider.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-005.7
 *
 * Spatial Founder Experience Gateway Test
 */


import {
SpatialFounderExperienceGatewayProvider
}
from "../SpatialFounderExperienceGatewayProvider";



const provider =
new SpatialFounderExperienceGatewayProvider({

    intent:
        "focus",


    entityId:
        "constitution-core-node"

});



const gateway =
provider.provide();



if(
gateway.gatewayId !==
"founder-spatial-experience-gateway"
){

throw new Error(
"Gateway identity failed"
);

}



if(
gateway.entityId !==
"constitution-core-node"
){

throw new Error(
"Entity propagation failed"
);

}



if(
gateway.experienceState !==
"synchronized"
){

throw new Error(
"Experience synchronization failed"
);

}



console.log(
"SpatialFounderExperienceGatewayProviderTest PASS",
gateway
);
'@ |
Set-Content `
"$root/tests/SpatialFounderExperienceGatewayProviderTest.ts" `
-Encoding UTF8



Write-Host "
MCK-SPACE-005.7 Materialization Complete
"