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
