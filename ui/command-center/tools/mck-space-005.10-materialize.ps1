$root =
"src/core/agent/domain/runtime/spatial/experience/assembly"


New-Item `
-ItemType Directory `
-Force `
"$root/tests" |
Out-Null



@'
/**
 * MCK-SPACE-005.10
 *
 * Spatial Command Center Experience Assembly Contract
 */


export type SpatialExperienceAssemblyState =
    | "assembled"
    | "inactive";



export interface SpatialCommandCenterExperienceAssemblyContract {


    assemblyId:
        string;



    runtimeGatewayId:
        string;



    experienceId:
        string;



    activeEntityId:
        string;



    state:
        SpatialExperienceAssemblyState;



    ready:
        boolean;

}
'@ |
Set-Content `
"$root/SpatialCommandCenterExperienceAssemblyContract.ts" `
-Encoding UTF8





@'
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
'@ |
Set-Content `
"$root/SpatialCommandCenterExperienceAssemblyProvider.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-005.10
 *
 * Spatial Command Center Experience Assembly Test
 */


import {
SpatialCommandCenterExperienceAssemblyProvider
}
from "../SpatialCommandCenterExperienceAssemblyProvider";



const provider =
new SpatialCommandCenterExperienceAssemblyProvider({

    runtimeGatewayId:
        "spatial-experience-runtime-gateway",


    experienceId:
        "spatial-command-center-experience",


    entityId:
        "constitution-core-node"

});



const assembly =
provider.provide();



if(
assembly.assemblyId !==
"spatial-command-center-experience-assembly"
){

throw new Error(
"Assembly identity failed"
);

}



if(
assembly.state !==
"assembled"
){

throw new Error(
"Assembly state failed"
);

}



if(
assembly.ready !== true
){

throw new Error(
"Assembly readiness failed"
);

}



console.log(
"SpatialCommandCenterExperienceAssemblyProviderTest PASS",
assembly
);
'@ |
Set-Content `
"$root/tests/SpatialCommandCenterExperienceAssemblyProviderTest.ts" `
-Encoding UTF8



Write-Host "
MCK-SPACE-005.10 Materialization Complete
"