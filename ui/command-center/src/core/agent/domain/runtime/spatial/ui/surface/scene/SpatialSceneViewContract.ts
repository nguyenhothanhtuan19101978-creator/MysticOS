/**
 * MCK-SPACE-006.3
 *
 * Spatial Scene View Contract
 *
 * UI representation boundary
 * for spatial scene runtime.
 */


export type SpatialSceneViewState =
    | "ready"
    | "empty";



export interface SpatialSceneViewContract {


    sceneId:
        string;



    title:
        string;



    entityCount:
        number;



    activeEntityId:
        string;



    state:
        SpatialSceneViewState;



    visible:
        boolean;

}
