$root =
"src/core/agent/domain/runtime/spatial/experience/runtime"


New-Item `
-ItemType Directory `
-Force `
"$root/tests" |
Out-Null



@'
/**
 * MCK-SPACE-005.9
 *
 * Spatial Experience Runtime Gateway Contract
 */


export type SpatialRuntimeGatewayState =
    | "connected"
    | "synchronized"
    | "unavailable";



export interface SpatialExperienceRuntimeGatewayContract {


    runtimeGatewayId:
        string;



    experienceId:
        string;



    activeEntityId:
        string;



    state:
        SpatialRuntimeGatewayState;



    ready:
        boolean;

}
'@ |
Set-Content `
"$root/SpatialExperienceRuntimeGatewayContract.ts" `
-Encoding UTF8





@'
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
'@ |
Set-Content `
"$root/SpatialExperienceRuntimeGatewayProvider.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-005.9
 *
 * Spatial Experience Runtime Gateway Test
 */


import {
SpatialExperienceRuntimeGatewayProvider
}
from "../SpatialExperienceRuntimeGatewayProvider";



const provider =
new SpatialExperienceRuntimeGatewayProvider({

    experienceId:
        "spatial-command-center-experience",


    entityId:
        "constitution-core-node"

});



const gateway =
provider.provide();



if(
gateway.runtimeGatewayId !==
"spatial-experience-runtime-gateway"
){

throw new Error(
"Runtime gateway identity failed"
);

}



if(
gateway.experienceId !==
"spatial-command-center-experience"
){

throw new Error(
"Experience propagation failed"
);

}



if(
gateway.state !==
"synchronized"
){

throw new Error(
"Runtime synchronization failed"
);

}



if(
gateway.ready !== true
){

throw new Error(
"Runtime readiness failed"
);

}



console.log(
"SpatialExperienceRuntimeGatewayProviderTest PASS",
gateway
);
'@ |
Set-Content `
"$root/tests/SpatialExperienceRuntimeGatewayProviderTest.ts" `
-Encoding UTF8



Write-Host "
MCK-SPACE-005.9 Materialization Complete
"