/**
 * MCK-SPACE-004.2
 *
 * Spatial Scene Rendering Runtime Contract
 */


export type SpatialRenderingRuntimeState =
    | "ready"
    | "waiting"
    | "unavailable";



export interface SpatialSceneRenderingRuntimeContract {


    runtimeId:
        string;



    sceneId:
        string;



    state:
        SpatialRenderingRuntimeState;



    entityCount:
        number;



    renderable:
        boolean;

}