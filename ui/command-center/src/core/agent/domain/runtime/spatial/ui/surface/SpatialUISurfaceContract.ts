/**
 * MCK-SPACE-006.1
 *
 * Spatial UI Surface Contract
 *
 * Defines the UI materialization boundary
 * exposed from spatial runtime.
 */


export type SpatialUISurfaceState =
    | "ready"
    | "inactive"
    | "unavailable";



export interface SpatialUISurfaceContract {


    surfaceId:
        string;



    experienceId:
        string;



    activeEntityId:
        string;



    state:
        SpatialUISurfaceState;



    visible:
        boolean;

}
