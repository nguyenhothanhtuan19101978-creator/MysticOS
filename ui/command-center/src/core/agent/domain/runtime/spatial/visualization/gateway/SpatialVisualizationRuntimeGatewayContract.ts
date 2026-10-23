/**
 * MCK-SPACE-007.5
 *
 * Spatial Visualization Runtime Gateway Contract
 */


export type SpatialVisualizationGatewayState =
    | "ready"
    | "offline";



export interface SpatialVisualizationRuntimeGatewayContract {


    gatewayId:
        string;



    sceneId:
        string;



    renderContextId:
        string;



    activeNodeCount:
        number;



    state:
        SpatialVisualizationGatewayState;



    available:
        boolean;

}
