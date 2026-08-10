/**
 * MCK-SPACE-007.5
 *
 * Spatial Visualization Runtime Gateway Provider
 */


import type {
SpatialVisualizationRuntimeGatewayContract
}
from "./SpatialVisualizationRuntimeGatewayContract";



export interface SpatialVisualizationRuntimeGatewayRequest {


    sceneId:
        string;



    renderContextId:
        string;



    nodeCount:
        number;

}




export class SpatialVisualizationRuntimeGatewayProvider {



    private readonly request:
        SpatialVisualizationRuntimeGatewayRequest;



    constructor(
        request:
            SpatialVisualizationRuntimeGatewayRequest
    ){

        this.request =
            request;

    }



    provide():
        SpatialVisualizationRuntimeGatewayContract {


        return {


            gatewayId:
                "spatial-visualization-runtime-gateway",



            sceneId:
                this.request.sceneId,



            renderContextId:
                this.request.renderContextId,



            activeNodeCount:
                this.request.nodeCount,



            state:
                "ready",



            available:
                true


        };

    }

}
