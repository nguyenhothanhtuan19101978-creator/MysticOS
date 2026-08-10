/**
 * MCK-SPACE-009.1
 *
 * Spatial Device Capability Provider Test
 */


import {
SpatialDeviceCapabilityProvider
}
from "../SpatialDeviceCapabilityProvider";



const provider =
new SpatialDeviceCapabilityProvider({

    deviceId:
        "founder-mobile-device",


    deviceClass:
        "mobile"

});



const capability =
provider.provide();



if(
capability.deviceClass !== "mobile"
){

throw new Error(
"Device class failed"
);

}



if(
!capability.inputCapabilities.includes("touch")
){

throw new Error(
"Touch capability failed"
);

}



if(
capability.maxRenderQuality !== "adaptive"
){

throw new Error(
"Adaptive quality failed"
);

}



console.log(
"SpatialDeviceCapabilityProviderTest PASS",
capability
);
