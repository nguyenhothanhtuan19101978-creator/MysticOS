/**
 * MCK-SPACE-006.2
 *
 * Spatial UI Surface Provider Test
 */


import {
SpatialUISurfaceProvider
}
from "../SpatialUISurfaceProvider";



const provider =
new SpatialUISurfaceProvider({

    experienceId:
        "spatial-command-center-experience",


    entityId:
        "constitution-core-node",


    active:
        true

});



const surface =
provider.provide();



if(
surface.surfaceId !==
"founder-spatial-command-surface"
){

throw new Error(
"Surface identity failed"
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
"SpatialUISurfaceProviderTest PASS",
surface
);
