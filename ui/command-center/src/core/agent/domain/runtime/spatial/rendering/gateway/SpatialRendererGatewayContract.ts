export type SpatialRendererGatewayState =
    | "ready"
    | "degraded"
    | "unavailable";


export interface SpatialRendererGatewayContract {

    gatewayId:
        string;

    runtimeId:
        string;

    sceneId:
        string;

    state:
        SpatialRendererGatewayState;


    renderable:
        boolean;


    entityCount:
        number;

}
