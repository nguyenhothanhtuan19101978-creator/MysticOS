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
