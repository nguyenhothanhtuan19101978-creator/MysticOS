$root =
"src/core/agent/domain/runtime/spatial/device/quality"


New-Item `
-ItemType Directory `
-Force `
"$root/tests" |
Out-Null



@'
/**
 * MCK-SPACE-009.4
 *
 * Adaptive Spatial Rendering Quality Contract
 */


export type SpatialRenderQuality =
    | "high"
    | "medium"
    | "adaptive";



export type SpatialQualityDeviceClass =
    | "desktop"
    | "mobile"
    | "tablet"
    | "xr";



export interface AdaptiveSpatialQualityContract {


    qualityId:
        string;



    deviceClass:
        SpatialQualityDeviceClass;



    renderQuality:
        SpatialRenderQuality;



    targetFPS:
        number;



    adaptive:
        boolean;



    state:
        "ready"
        |
        "unknown";

}
'@ |
Set-Content `
"$root/AdaptiveSpatialQualityContract.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-009.4
 *
 * Adaptive Spatial Rendering Quality Provider
 */


import type {
AdaptiveSpatialQualityContract
}
from "./AdaptiveSpatialQualityContract";



export interface AdaptiveSpatialQualityRequest {


    deviceClass:
        "desktop"
        |
        "mobile"
        |
        "tablet"
        |
        "xr";

}




export class AdaptiveSpatialQualityProvider {


    private readonly request:
        AdaptiveSpatialQualityRequest;



    constructor(
        request:
        AdaptiveSpatialQualityRequest
    ){

        this.request =
            request;

    }



    provide():
        AdaptiveSpatialQualityContract {


        switch(
            this.request.deviceClass
        ){


            case "mobile":

                return {

                    qualityId:
                        "adaptive-spatial-quality",


                    deviceClass:
                        "mobile",


                    renderQuality:
                        "adaptive",


                    targetFPS:
                        60,


                    adaptive:
                        true,


                    state:
                        "ready"

                };



            case "tablet":

                return {

                    qualityId:
                        "adaptive-spatial-quality",


                    deviceClass:
                        "tablet",


                    renderQuality:
                        "medium",


                    targetFPS:
                        60,


                    adaptive:
                        true,


                    state:
                        "ready"

                };



            default:

                return {

                    qualityId:
                        "adaptive-spatial-quality",


                    deviceClass:
                        this.request.deviceClass,


                    renderQuality:
                        "high",


                    targetFPS:
                        60,


                    adaptive:
                        false,


                    state:
                        "ready"

                };

        }

    }

}
'@ |
Set-Content `
"$root/AdaptiveSpatialQualityProvider.ts" `
-Encoding UTF8





@'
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
'@ |
Set-Content `
"$root/tests/AdaptiveSpatialQualityProviderTest.ts" `
-Encoding UTF8



Write-Host "
MCK-SPACE-009.4 Materialization Complete
"