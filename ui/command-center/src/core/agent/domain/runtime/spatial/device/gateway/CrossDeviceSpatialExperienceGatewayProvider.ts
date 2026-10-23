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
