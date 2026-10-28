$root =
"src/core/agent/domain/runtime/spatial/experience/camera"


New-Item `
-ItemType Directory `
-Force `
"$root/tests" |
Out-Null



@'
/**
 * MCK-SPACE-005.4
 *
 * Spatial Camera Focus Contract
 *
 * Defines camera focus intent
 * inside spatial experience layer.
 */


export type SpatialCameraFocusMode =
    | "orbit"
    | "follow"
    | "inspect";



export interface SpatialCameraFocusContract {


    cameraId:
        string;



    targetEntityId:
        string;



    focusMode:
        SpatialCameraFocusMode;



    transition:
        "instant"
        | "smooth";



    active:
        boolean;

}
'@ |
Set-Content `
"$root/SpatialCameraFocusContract.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-005.4
 *
 * Spatial Camera Focus Provider
 */


import type {
    SpatialCameraFocusContract
}
from "./SpatialCameraFocusContract";



export interface SpatialCameraFocusRequest {


    cameraId:
        string;



    entityId:
        string;



    mode:
        "orbit"
        | "follow"
        | "inspect";

}





export class SpatialCameraFocusProvider {



    private readonly request:
        SpatialCameraFocusRequest;



    constructor(
        request:
            SpatialCameraFocusRequest
    ){

        this.request =
            request;

    }





    provide():
        SpatialCameraFocusContract {


        return {


            cameraId:
                this.request.cameraId,


            targetEntityId:
                this.request.entityId,


            focusMode:
                this.request.mode,


            transition:
                "smooth",


            active:
                true

        };

    }

}
'@ |
Set-Content `
"$root/SpatialCameraFocusProvider.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-005.4
 *
 * Spatial Camera Focus Provider Test
 */


import {
    SpatialCameraFocusProvider
}
from "../SpatialCameraFocusProvider";



const provider =
new SpatialCameraFocusProvider({

    cameraId:
        "founder-spatial-camera",


    entityId:
        "constitution-core-node",


    mode:
        "inspect"

});



const focus =
provider.provide();



if(
focus.cameraId !==
"founder-spatial-camera"
){

throw new Error(
"Camera identity failed"
);

}



if(
focus.targetEntityId !==
"constitution-core-node"
){

throw new Error(
"Camera target failed"
);

}



if(
focus.focusMode !==
"inspect"
){

throw new Error(
"Camera mode failed"
);

}



if(
focus.active !== true
){

throw new Error(
"Camera activation failed"
);

}



console.log(
"SpatialCameraFocusProviderTest PASS",
focus
);
'@ |
Set-Content `
"$root/tests/SpatialCameraFocusProviderTest.ts" `
-Encoding UTF8



Write-Host "
MCK-SPACE-005.4 Materialization Complete
"