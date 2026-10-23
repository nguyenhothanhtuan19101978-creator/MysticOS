/**
 * MCK-SPACE-004.3
 *
 * Spatial Camera Contract
 *
 * Responsibility:
 * Define spatial observation perspective.
 *
 * Boundary:
 * Camera describes view.
 * Renderer materializes view.
 */


export type SpatialCameraMode =
    | "fixed"
    | "orbit"
    | "immersive";



export interface SpatialViewport {


    width:
        number;



    height:
        number;

}



export interface SpatialCameraContract {


    cameraId:
        string;



    mode:
        SpatialCameraMode;



    viewport:
        SpatialViewport;



    position:


    {
        x:
            number;


        y:
            number;


        z:
            number;
    };

}