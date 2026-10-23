/**
 * MCK-SPACE-003.3
 *
 * Spatial Workspace Contract
 *
 * Responsibility:
 * Compose spatial scene and entities
 * into a spatial command environment.
 *
 * Boundary:
 * Workspace represents space.
 * Intelligence remains external.
 */


export type SpatialWorkspaceState =
    | "ready"
    | "loading"
    | "inactive";



export interface SpatialWorkspaceContract {


    workspaceId:
        string;



    state:
        SpatialWorkspaceState;



    sceneId:
        string;



    entityCount:
        number;



    intelligenceBinding:
        string;


}
