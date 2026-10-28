$root =
"src/core/agent/domain/runtime/spatial/device/capability"


New-Item `
-ItemType Directory `
-Force `
"$root/tests" |
Out-Null



@'
/**
 * MCK-SPACE-009.1
 *
 * Spatial Device Capability Contract
 */


export type SpatialDeviceClass =
    | "desktop"
    | "mobile"
    | "tablet"
    | "xr";



export type SpatialInputCapability =
    | "mouse"
    | "keyboard"
    | "touch"
    | "gesture"
    | "sensor";



export interface SpatialDeviceCapabilityContract {


    deviceId:
        string;



    deviceClass:
        SpatialDeviceClass;



    inputCapabilities:
        SpatialInputCapability[];



    maxRenderQuality:
        "high"
        |
        "medium"
        |
        "adaptive";



    state:
        "ready"
        |
        "unknown";

}
'@ |
Set-Content `
"$root/SpatialDeviceCapabilityContract.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-009.1
 *
 * Spatial Device Capability Provider
 */


import type {
SpatialDeviceCapabilityContract
}
from "./SpatialDeviceCapabilityContract";



export interface SpatialDeviceCapabilityRequest {


    deviceId:
        string;



    deviceClass:
        "desktop"
        |
        "mobile"
        |
        "tablet"
        |
        "xr";

}




export class SpatialDeviceCapabilityProvider {



    private readonly request:
        SpatialDeviceCapabilityRequest;



    constructor(
        request:
            SpatialDeviceCapabilityRequest
    ){

        this.request =
            request;

    }



    provide():
        SpatialDeviceCapabilityContract {


        if(
            this.request.deviceClass === "mobile"
        ){

            return {


                deviceId:
                    this.request.deviceId,


                deviceClass:
                    "mobile",


                inputCapabilities:
                [
                    "touch",
                    "gesture",
                    "sensor"
                ],


                maxRenderQuality:
                    "adaptive",


                state:
                    "ready"

            };

        }



        return {


            deviceId:
                this.request.deviceId,


            deviceClass:
                this.request.deviceClass,


            inputCapabilities:
            [
                "mouse",
                "keyboard"
            ],


            maxRenderQuality:
                "high",


            state:
                "ready"

        };

    }

}
'@ |
Set-Content `
"$root/SpatialDeviceCapabilityProvider.ts" `
-Encoding UTF8





@'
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
'@ |
Set-Content `
"$root/tests/SpatialDeviceCapabilityProviderTest.ts" `
-Encoding UTF8



Write-Host "
MCK-SPACE-009.1 Materialization Complete
"