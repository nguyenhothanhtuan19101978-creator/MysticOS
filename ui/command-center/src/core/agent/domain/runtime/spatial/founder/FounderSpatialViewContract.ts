/**
 * MCK-SPACE-003.4
 *
 * Founder Spatial View Contract
 *
 * Responsibility:
 * Define founder observation perspective
 * inside spatial command center.
 *
 * Boundary:
 * View observes.
 * View does not decide.
 */


export type FounderSpatialViewState =
    | "active"
    | "inactive";



export interface FounderSpatialViewContract {


    viewId:
        string;



    state:
        FounderSpatialViewState;



    workspaceId:
        string;



    observationScope:
        string;



    entityCount:
        number;

}
