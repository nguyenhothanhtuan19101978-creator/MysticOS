/**
 * MCK-SPACE-010.5
 *
 * Founder Spatial Command Gateway Test
 */


import {
FounderSpatialCommandGatewayProvider
}
from "../FounderSpatialCommandGatewayProvider";



const provider =
new FounderSpatialCommandGatewayProvider({

    command:
        "inspect",


    targetEntityId:
        "constitution-core-node"

});



const gateway =
provider.provide();



if(
gateway.gatewayId !==
"founder-spatial-command-gateway"
){

throw new Error(
"Gateway identity failed"
);

}



if(
gateway.targetEntityId !==
"constitution-core-node"
){

throw new Error(
"Target mapping failed"
);

}



if(
gateway.executionState !==
"received"
){

throw new Error(
"Execution state failed"
);

}



console.log(
"FounderSpatialCommandGatewayProviderTest PASS",
gateway
);
