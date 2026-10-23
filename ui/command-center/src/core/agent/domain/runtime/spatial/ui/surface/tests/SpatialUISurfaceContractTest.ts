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
