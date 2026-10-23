/**
 * MCK-SPACE-010.1
 *
 * Spatial Command Center Provider Test
 */


import {
SpatialCommandCenterProvider
}
from "../SpatialCommandCenterProvider";



const provider =
new SpatialCommandCenterProvider({

    deviceClass:
        "mobile"

});



const commandCenter =
provider.provide();



if(
commandCenter.commandCenterId !==
"founder-spatial-command-center"
){

throw new Error(
"Command center identity failed"
);

}



if(
commandCenter.deviceClass !==
"mobile"
){

throw new Error(
"Mobile support failed"
);

}



if(
commandCenter.activeZones.length !== 4
){

throw new Error(
"Zone composition failed"
);

}



console.log(
"SpatialCommandCenterProviderTest PASS",
commandCenter
);
