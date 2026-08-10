export type SpatialFounderViewCompositionState =
    | "ready"
    | "degraded"
    | "unavailable";


export interface SpatialFounderViewCompositionContract {


    compositionId:
        string;


    sceneId:
        string;


    cameraId:
        string;


    surfaceId:
        string;


    materialProfile:
        string;


    state:
        SpatialFounderViewCompositionState;


    entityCount:
        number;

}
