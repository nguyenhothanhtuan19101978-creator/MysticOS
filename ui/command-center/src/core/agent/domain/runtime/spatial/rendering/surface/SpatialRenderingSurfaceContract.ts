export type SpatialRenderingSurfaceState =
    | "ready"
    | "degraded"
    | "unavailable";


export interface SpatialRenderingSurfaceContract {

    surfaceId:
        string;

    gatewayId:
        string;

    sceneId:
        string;

    state:
        SpatialRenderingSurfaceState;

    renderable:
        boolean;

    entityCount:
        number;

}
