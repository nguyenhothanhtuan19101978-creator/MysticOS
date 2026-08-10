$root =
"src/core/agent/domain/runtime/spatial/experience/founder-view"


New-Item `
-ItemType Directory `
-Force `
"$root/tests" |
Out-Null



@'
/**
 * MCK-SPACE-010.2
 *
 * Founder Spatial View Contract
 */


export interface FounderSpatialViewContract {


    viewId:
        string;



    founderId:
        string;



    commandCenterId:
        string;



    cameraId:
        string;



    focusMode:
        "overview"
        |
        "inspect";



    state:
        "active"
        |
        "inactive";

}
'@ |
Set-Content `
"$root/FounderSpatialViewContract.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-010.2
 *
 * Founder Spatial View Provider
 */


import type {
FounderSpatialViewContract
}
from "./FounderSpatialViewContract";



export interface FounderSpatialViewRequest {


    focusMode:
        "overview"
        |
        "inspect";

}




export class FounderSpatialViewProvider {


    private readonly request:
        FounderSpatialViewRequest;



    constructor(
        request:
        FounderSpatialViewRequest
    ){

        this.request =
            request;

    }



    provide():
        FounderSpatialViewContract {


        return {


            viewId:
                "founder-spatial-view",



            founderId:
                "founder",



            commandCenterId:
                "founder-spatial-command-center",



            cameraId:
                "founder-spatial-camera",



            focusMode:
                this.request.focusMode,



            state:
                "active"


        };

    }

}
'@ |
Set-Content `
"$root/FounderSpatialViewProvider.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-010.2
 *
 * Founder Spatial View Provider Test
 */


import {
FounderSpatialViewProvider
}
from "../FounderSpatialViewProvider";



const provider =
new FounderSpatialViewProvider({

    focusMode:
        "overview"

});



const view =
provider.provide();



if(
view.viewId !==
"founder-spatial-view"
){

throw new Error(
"View identity failed"
);

}



if(
view.focusMode !==
"overview"
){

throw new Error(
"Focus mode failed"
);

}



if(
view.state !==
"active"
){

throw new Error(
"View state failed"
);

}



console.log(
"FounderSpatialViewProviderTest PASS",
view
);
'@ |
Set-Content `
"$root/tests/FounderSpatialViewProviderTest.ts" `
-Encoding UTF8



Write-Host "
MCK-SPACE-010.2 Materialization Complete
"