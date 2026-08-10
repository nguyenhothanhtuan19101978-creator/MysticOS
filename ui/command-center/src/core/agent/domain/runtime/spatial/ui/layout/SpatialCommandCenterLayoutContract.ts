/**
 * MCK-SPACE-006.4
 *
 * Spatial Command Center Layout Contract
 *
 * Composition boundary between
 * spatial runtime and UI layout.
 */


export type SpatialLayoutState =
    | "ready"
    | "inactive";



export interface SpatialCommandCenterLayoutContract {


    layoutId:
        string;



    surfaceId:
        string;



    sceneId:
        string;



    cameraId:
        string;



    state:
        SpatialLayoutState;



    immersive:
        boolean;

}
