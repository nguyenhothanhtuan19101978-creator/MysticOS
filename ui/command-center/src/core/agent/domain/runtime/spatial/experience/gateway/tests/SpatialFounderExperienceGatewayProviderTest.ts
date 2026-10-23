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
