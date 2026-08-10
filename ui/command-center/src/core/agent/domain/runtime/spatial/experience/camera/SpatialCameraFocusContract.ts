export type SpatialCameraFocusState =
    | "focused"
    | "tracking"
    | "idle";


export interface SpatialCameraFocusContract {


    focusId:
        string;


    cameraId:
        string;


    targetEntity:
        string;


    state:
        SpatialCameraFocusState;


    transitionDuration:
        number;

}
