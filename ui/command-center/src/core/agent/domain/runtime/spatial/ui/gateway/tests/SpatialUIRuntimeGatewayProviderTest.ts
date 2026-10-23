/**
 * MCK-SPACE-006.5
 *
 * Spatial UI Runtime Gateway Test
 */


import {
SpatialUIRuntimeGatewayProvider
}
from "../SpatialUIRuntimeGatewayProvider";



const provider =
new SpatialUIRuntimeGatewayProvider({

    layoutId:
        "founder-spatial-command-center-layout",


    sceneId:
        "founder-spatial-command-scene",


    surfaceId:
        "founder-spatial-command-surface"

});



const gateway =
provider.provide();



if(
gateway.gatewayId !==
"spatial-ui-runtime-gateway"
){

throw new Error(
"Gateway identity failed"
);

}



if(
gateway.state !==
"connected"
){

throw new Error(
"Gateway connection failed"
);

}



if(
gateway.available !== true
){

throw new Error(
"Gateway availability failed"
);

}



console.log(
"SpatialUIRuntimeGatewayProviderTest PASS",
gateway
);
