/**
 * MCK-SPACE-005.6
 *
 * Spatial Experience State Contract
 */


export type SpatialExperienceStateStatus =
    | "idle"
    | "active"
    | "focused";



export interface SpatialExperienceStateContract {


    stateId:
        string;



    activeEntityId:
        string;



    status:
        SpatialExperienceStateStatus;



    synchronized:
        boolean;

}
