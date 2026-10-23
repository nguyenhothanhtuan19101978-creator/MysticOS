/**
 * MCK-SPACE-005.4
 *
 * Spatial Camera Focus Contract
 *
 * Defines camera focus intent
 * inside spatial experience layer.
 */


export type SpatialCameraFocusMode =
    | "orbit"
    | "follow"
    | "inspect";



export interface SpatialCameraFocusContract {


    cameraId:
        string;



    targetEntityId:
        string;



    focusMode:
        SpatialCameraFocusMode;



    transition:
        "instant"
        | "smooth";



    active:
        boolean;

}
