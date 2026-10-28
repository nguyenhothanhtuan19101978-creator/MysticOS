$root =
"src/core/agent/domain/runtime/spatial/ui/gateway"


New-Item `
-ItemType Directory `
-Force `
"$root/tests" |
Out-Null



@'
/**
 * MCK-SPACE-006.5
 *
 * Spatial UI Runtime Gateway Contract
 *
 * Runtime boundary exposed to UI.
 */


export type SpatialUIRuntimeGatewayState =
    | "connected"
    | "disconnected";



export interface SpatialUIRuntimeGatewayContract {


    gatewayId:
        string;



    layoutId:
        string;



    sceneId:
        string;



    surfaceId:
        string;



    state:
        SpatialUIRuntimeGatewayState;



    available:
        boolean;

}
'@ |
Set-Content `
"$root/SpatialUIRuntimeGatewayContract.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-006.5
 *
 * Spatial UI Runtime Gateway Provider
 */


import type {
SpatialUIRuntimeGatewayContract
}
from "./SpatialUIRuntimeGatewayContract";



export interface SpatialUIRuntimeGatewayRequest {


    layoutId:
        string;



    sceneId:
        string;



    surfaceId:
        string;

}




export class SpatialUIRuntimeGatewayProvider {



    private readonly request:
        SpatialUIRuntimeGatewayRequest;



    constructor(
        request:
            SpatialUIRuntimeGatewayRequest
    ){

        this.request =
            request;

    }



    provide():
        SpatialUIRuntimeGatewayContract {


        return {


            gatewayId:
                "spatial-ui-runtime-gateway",



            layoutId:
                this.request.layoutId,



            sceneId:
                this.request.sceneId,



            surfaceId:
                this.request.surfaceId,



            state:
                "connected",



            available:
                true


        };

    }

}
'@ |
Set-Content `
"$root/SpatialUIRuntimeGatewayProvider.ts" `
-Encoding UTF8





@'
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
'@ |
Set-Content `
"$root/tests/SpatialUIRuntimeGatewayProviderTest.ts" `
-Encoding UTF8



Write-Host "
MCK-SPACE-006.5 Materialization Complete
"