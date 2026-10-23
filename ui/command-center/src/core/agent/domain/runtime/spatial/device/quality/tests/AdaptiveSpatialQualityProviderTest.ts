/**
 * MCK-SPACE-009.4
 *
 * Adaptive Spatial Rendering Quality Test
 */


import {
AdaptiveSpatialQualityProvider
}
from "../AdaptiveSpatialQualityProvider";



const provider =
new AdaptiveSpatialQualityProvider({

    deviceClass:
        "mobile"

});



const quality =
provider.provide();



if(
quality.deviceClass !== "mobile"
){

throw new Error(
"Device class failed"
);

}



if(
quality.renderQuality !== "adaptive"
){

throw new Error(
"Adaptive quality failed"
);

}



if(
quality.adaptive !== true
){

throw new Error(
"Adaptive flag failed"
);

}



console.log(
"AdaptiveSpatialQualityProviderTest PASS",
quality
);
