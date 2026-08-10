/**
 * MCK-SPACE-010.1
 *
 * Spatial Command Center Contract
 */


export type SpatialCommandCenterState =
    | "ready"
    | "inactive";



export interface SpatialCommandCenterContract {


    commandCenterId:
        string;



    sceneId:
        string;



    cameraId:
        string;



    deviceClass:
        "desktop"
        |
        "mobile"
        |
        "tablet"
        |
        "xr";



    activeZones:
        string[];



    state:
        SpatialCommandCenterState;

}
