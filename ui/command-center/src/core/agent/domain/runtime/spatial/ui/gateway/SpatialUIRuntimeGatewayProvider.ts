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
