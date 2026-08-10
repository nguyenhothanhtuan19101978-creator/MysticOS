$root =
"src/core/agent/domain/runtime/spatial/device/gateway"


New-Item `
-ItemType Directory `
-Force `
"$root/tests" |
Out-Null



@'
/**
 * MCK-SPACE-009.5
 *
 * Cross Device Spatial Experience Gateway Contract
 */


export type SpatialExperienceDevice =
    | "desktop"
    | "mobile"
    | "tablet"
    | "xr";



export interface CrossDeviceSpatialExperienceGatewayContract {


    gatewayId:
        string;



    deviceClass:
        SpatialExperienceDevice;



    runtimeMode:
        "adaptive"
        |
        "native";



    inputReady:
        boolean;



    renderingReady:
        boolean;



    state:
        "ready"
        |
        "inactive";

}
'@ |
Set-Content `
"$root/CrossDeviceSpatialExperienceGatewayContract.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-009.5
 *
 * Cross Device Spatial Experience Gateway Provider
 */


import type {
CrossDeviceSpatialExperienceGatewayContract
}
from "./CrossDeviceSpatialExperienceGatewayContract";



export interface CrossDeviceSpatialExperienceRequest {


    deviceClass:
        "desktop"
        |
        "mobile"
        |
        "tablet"
        |
        "xr";

}




export class CrossDeviceSpatialExperienceGatewayProvider {


    private readonly request:
        CrossDeviceSpatialExperienceRequest;



    constructor(
        request:
        CrossDeviceSpatialExperienceRequest
    ){

        this.request =
            request;

    }



    provide():
        CrossDeviceSpatialExperienceGatewayContract {


        return {


            gatewayId:
                "cross-device-spatial-experience-gateway",



            deviceClass:
                this.request.deviceClass,



            runtimeMode:
                "adaptive",



            inputReady:
                true,



            renderingReady:
                true,



            state:
                "ready"


        };

    }

}
'@ |
Set-Content `
"$root/CrossDeviceSpatialExperienceGatewayProvider.ts" `
-Encoding UTF8





@'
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
'@ |
Set-Content `
"$root/tests/CrossDeviceSpatialExperienceGatewayProviderTest.ts" `
-Encoding UTF8



Write-Host "
MCK-SPACE-009.5 Materialization Complete
"