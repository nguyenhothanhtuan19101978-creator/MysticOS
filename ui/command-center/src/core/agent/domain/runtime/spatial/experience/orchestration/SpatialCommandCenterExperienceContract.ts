/**
 * MCK-SPACE-005.8
 *
 * Spatial Command Center Experience State Contract
 */


export type SpatialCommandCenterExperienceStatus =
    | "initializing"
    | "active"
    | "focused";



export interface SpatialCommandCenterExperienceContract {


    experienceId:
        string;



    activeEntityId:
        string;



    status:
        SpatialCommandCenterExperienceStatus;



    synchronized:
        boolean;

}
