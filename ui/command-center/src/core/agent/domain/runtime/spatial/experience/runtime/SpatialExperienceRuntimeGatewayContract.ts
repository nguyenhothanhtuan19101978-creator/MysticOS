/**
 * MCK-SPACE-005.9
 *
 * Spatial Experience Runtime Gateway Contract
 */


export type SpatialRuntimeGatewayState =
    | "connected"
    | "synchronized"
    | "unavailable";



export interface SpatialExperienceRuntimeGatewayContract {


    runtimeGatewayId:
        string;



    experienceId:
        string;



    activeEntityId:
        string;



    state:
        SpatialRuntimeGatewayState;



    ready:
        boolean;

}
