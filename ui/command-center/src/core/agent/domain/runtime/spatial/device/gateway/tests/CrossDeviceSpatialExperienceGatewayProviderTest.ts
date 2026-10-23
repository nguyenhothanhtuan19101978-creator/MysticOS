/**
 * MCK-SPACE-009.5
 *
 * Cross Device Spatial Experience Gateway Test
 */


import {
CrossDeviceSpatialExperienceGatewayProvider
}
from "../CrossDeviceSpatialExperienceGatewayProvider";



const provider =
new CrossDeviceSpatialExperienceGatewayProvider({

    deviceClass:
        "mobile"

});



const gateway =
provider.provide();



if(
gateway.gatewayId !==
"cross-device-spatial-experience-gateway"
){

throw new Error(
"Gateway identity failed"
);

}



if(
gateway.deviceClass !== "mobile"
){

throw new Error(
"Mobile device mapping failed"
);

}



if(
gateway.runtimeMode !== "adaptive"
){

throw new Error(
"Adaptive runtime failed"
);

}



console.log(
"CrossDeviceSpatialExperienceGatewayProviderTest PASS",
gateway
);
