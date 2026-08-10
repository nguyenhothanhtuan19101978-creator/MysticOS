$root =
"src/core/agent/domain/runtime/spatial/ui/layout"


New-Item `
-ItemType Directory `
-Force `
"$root/tests" |
Out-Null



@'
/**
 * MCK-SPACE-006.4
 *
 * Spatial Command Center Layout Contract
 *
 * Composition boundary between
 * spatial runtime and UI layout.
 */


export type SpatialLayoutState =
    | "ready"
    | "inactive";



export interface SpatialCommandCenterLayoutContract {


    layoutId:
        string;



    surfaceId:
        string;



    sceneId:
        string;



    cameraId:
        string;



    state:
        SpatialLayoutState;



    immersive:
        boolean;

}
'@ |
Set-Content `
"$root/SpatialCommandCenterLayoutContract.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-006.4
 *
 * Spatial Command Center Layout Provider
 */


import type {
SpatialCommandCenterLayoutContract
}
from "./SpatialCommandCenterLayoutContract";



export interface SpatialCommandCenterLayoutRequest {


    surfaceId:
        string;



    sceneId:
        string;



    cameraId:
        string;

}




export class SpatialCommandCenterLayoutProvider {



    private readonly request:
        SpatialCommandCenterLayoutRequest;



    constructor(
        request:
            SpatialCommandCenterLayoutRequest
    ){

        this.request =
            request;

    }




    provide():
        SpatialCommandCenterLayoutContract {


        return {


            layoutId:
                "founder-spatial-command-center-layout",



            surfaceId:
                this.request.surfaceId,



            sceneId:
                this.request.sceneId,



            cameraId:
                this.request.cameraId,



            state:
                "ready",



            immersive:
                true


        };

    }

}
'@ |
Set-Content `
"$root/SpatialCommandCenterLayoutProvider.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-006.4
 *
 * Spatial Command Center Layout Test
 */


import {
SpatialCommandCenterLayoutProvider
}
from "../SpatialCommandCenterLayoutProvider";



const provider =
new SpatialCommandCenterLayoutProvider({

    surfaceId:
        "founder-spatial-command-surface",


    sceneId:
        "founder-spatial-command-scene",


    cameraId:
        "founder-spatial-camera"

});



const layout =
provider.provide();



if(
layout.layoutId !==
"founder-spatial-command-center-layout"
){

throw new Error(
"Layout identity failed"
);

}



if(
layout.state !==
"ready"
){

throw new Error(
"Layout state failed"
);

}



if(
layout.immersive !== true
){

throw new Error(
"Immersive mode failed"
);

}



console.log(
"SpatialCommandCenterLayoutProviderTest PASS",
layout
);
'@ |
Set-Content `
"$root/tests/SpatialCommandCenterLayoutProviderTest.ts" `
-Encoding UTF8



Write-Host "
MCK-SPACE-006.4 Materialization Complete
"