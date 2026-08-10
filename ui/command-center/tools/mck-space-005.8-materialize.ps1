$root =
"src/core/agent/domain/runtime/spatial/experience/orchestration"


New-Item `
-ItemType Directory `
-Force `
"$root/tests" |
Out-Null



@'
/**
 * MCK-SPACE-005.8
 *
 * Spatial Command Center Experience State Contract
 */


export type SpatialCommandCenterExperienceStatus =
    | "initializing"
    | "active"
    | "focused";



export interface SpatialCommandCenterExperienceContract {


    experienceId:
        string;



    activeEntityId:
        string;



    status:
        SpatialCommandCenterExperienceStatus;



    synchronized:
        boolean;

}
'@ |
Set-Content `
"$root/SpatialCommandCenterExperienceContract.ts" `
-Encoding UTF8





@'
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
'@ |
Set-Content `
"$root/SpatialCommandCenterExperienceOrchestrator.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-005.8
 *
 * Spatial Command Center Experience Orchestration Test
 */


import {
SpatialCommandCenterExperienceOrchestrator
}
from "../SpatialCommandCenterExperienceOrchestrator";



const orchestrator =
new SpatialCommandCenterExperienceOrchestrator({

    entityId:
        "constitution-core-node",


    focusActive:
        true

});



const experience =
orchestrator.orchestrate();



if(
experience.experienceId !==
"spatial-command-center-experience"
){

throw new Error(
"Experience identity failed"
);

}



if(
experience.activeEntityId !==
"constitution-core-node"
){

throw new Error(
"Entity orchestration failed"
);

}



if(
experience.status !==
"focused"
){

throw new Error(
"Experience state failed"
);

}



if(
experience.synchronized !== true
){

throw new Error(
"Synchronization failed"
);

}



console.log(
"SpatialCommandCenterExperienceOrchestrationTest PASS",
experience
);
'@ |
Set-Content `
"$root/tests/SpatialCommandCenterExperienceOrchestrationTest.ts" `
-Encoding UTF8



Write-Host "
MCK-SPACE-005.8 Materialization Complete
"