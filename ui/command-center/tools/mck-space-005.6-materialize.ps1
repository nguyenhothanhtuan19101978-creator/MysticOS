$root =
"src/core/agent/domain/runtime/spatial/experience/state"


New-Item `
-ItemType Directory `
-Force `
"$root/tests" |
Out-Null



@'
/**
 * MCK-SPACE-005.6
 *
 * Spatial Experience State Contract
 */


export type SpatialExperienceStateStatus =
    | "idle"
    | "active"
    | "focused";



export interface SpatialExperienceStateContract {


    stateId:
        string;



    activeEntityId:
        string;



    status:
        SpatialExperienceStateStatus;



    synchronized:
        boolean;

}
'@ |
Set-Content `
"$root/SpatialExperienceStateContract.ts" `
-Encoding UTF8





@'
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
'@ |
Set-Content `
"$root/SpatialExperienceStateProvider.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-005.6
 *
 * Spatial Experience State Provider Test
 */


import {
SpatialExperienceStateProvider
}
from "../SpatialExperienceStateProvider";



const provider =
new SpatialExperienceStateProvider({

    entityId:
        "constitution-core-node",


    focused:
        true

});



const state =
provider.provide();



if(
state.activeEntityId !==
"constitution-core-node"
){

throw new Error(
"Active entity synchronization failed"
);

}



if(
state.status !==
"focused"
){

throw new Error(
"Experience focus state failed"
);

}



if(
state.synchronized !== true
){

throw new Error(
"Experience state sync failed"
);

}



console.log(
"SpatialExperienceStateProviderTest PASS",
state
);
'@ |
Set-Content `
"$root/tests/SpatialExperienceStateProviderTest.ts" `
-Encoding UTF8



Write-Host "
MCK-SPACE-005.6 Materialization Complete
"