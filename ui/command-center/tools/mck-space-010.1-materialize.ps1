$root =
"src/core/agent/domain/runtime/spatial/experience/command-center"


New-Item `
-ItemType Directory `
-Force `
"$root/tests" |
Out-Null



@'
/**
 * MCK-SPACE-010.1
 *
 * Spatial Command Center Contract
 */


export type SpatialCommandCenterState =
    | "ready"
    | "inactive";



export interface SpatialCommandCenterContract {


    commandCenterId:
        string;



    sceneId:
        string;



    cameraId:
        string;



    deviceClass:
        "desktop"
        |
        "mobile"
        |
        "tablet"
        |
        "xr";



    activeZones:
        string[];



    state:
        SpatialCommandCenterState;

}
'@ |
Set-Content `
"$root/SpatialCommandCenterContract.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-010.1
 *
 * Spatial Command Center Provider
 */


import type {
SpatialCommandCenterContract
}
from "./SpatialCommandCenterContract";



export interface SpatialCommandCenterRequest {


    deviceClass:
        "desktop"
        |
        "mobile"
        |
        "tablet"
        |
        "xr";

}



export class SpatialCommandCenterProvider {


    private readonly request:
        SpatialCommandCenterRequest;



    constructor(
        request:
        SpatialCommandCenterRequest
    ){

        this.request =
            request;

    }



    provide():
        SpatialCommandCenterContract {


        return {


            commandCenterId:
                "founder-spatial-command-center",



            sceneId:
                "founder-spatial-command-scene",



            cameraId:
                "founder-spatial-camera",



            deviceClass:
                this.request.deviceClass,



            activeZones:
            [
                "constitution-zone",
                "intelligence-zone",
                "memory-zone",
                "runtime-zone"
            ],



            state:
                "ready"


        };

    }

}
'@ |
Set-Content `
"$root/SpatialCommandCenterProvider.ts" `
-Encoding UTF8





@'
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
'@ |
Set-Content `
"$root/tests/SpatialCommandCenterProviderTest.ts" `
-Encoding UTF8



Write-Host "
MCK-SPACE-010.1 Materialization Complete
"