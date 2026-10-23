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
