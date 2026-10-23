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
