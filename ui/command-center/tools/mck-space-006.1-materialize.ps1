$root =
"src/core/agent/domain/runtime/spatial/ui/surface"


New-Item `
-ItemType Directory `
-Force `
"$root/tests" |
Out-Null



@'
/**
 * MCK-SPACE-006.1
 *
 * Spatial UI Surface Contract
 *
 * Defines the UI materialization boundary
 * exposed from spatial runtime.
 */


export type SpatialUISurfaceState =
    | "ready"
    | "inactive"
    | "unavailable";



export interface SpatialUISurfaceContract {


    surfaceId:
        string;



    experienceId:
        string;



    activeEntityId:
        string;



    state:
        SpatialUISurfaceState;



    visible:
        boolean;

}
'@ |
Set-Content `
"$root/SpatialUISurfaceContract.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-006.1
 *
 * Spatial UI Surface Contract Test
 */


import type {
SpatialUISurfaceContract
}
from "../SpatialUISurfaceContract";



const surface:
SpatialUISurfaceContract = {


    surfaceId:
        "founder-spatial-command-surface",



    experienceId:
        "spatial-command-center-experience",



    activeEntityId:
        "constitution-core-node",



    state:
        "ready",



    visible:
        true

};




if(
surface.surfaceId !==
"founder-spatial-command-surface"
){

throw new Error(
"Spatial surface identity failed"
);

}



if(
surface.experienceId !==
"spatial-command-center-experience"
){

throw new Error(
"Experience binding failed"
);

}



if(
surface.state !==
"ready"
){

throw new Error(
"Surface state failed"
);

}



if(
surface.visible !== true
){

throw new Error(
"Surface visibility failed"
);

}



console.log(
"SpatialUISurfaceContractTest PASS",
surface
);
'@ |
Set-Content `
"$root/tests/SpatialUISurfaceContractTest.ts" `
-Encoding UTF8



Write-Host "
MCK-SPACE-006.1 Materialization Complete
"