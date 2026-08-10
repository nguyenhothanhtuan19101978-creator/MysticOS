/**
 * MCK-SPACE-003.1
 *
 * Spatial Scene Runtime Contract
 *
 * Responsibility:
 * Define spatial scene identity and state.
 *
 * Boundary:
 * Scene represents spatial structure.
 * Scene does not own intelligence decisions.
 */

export type SpatialSceneState =
    | "initializing"
    | "active"
    | "inactive";


export interface SpatialSceneContract {

    sceneId:
        string;


    name:
        string;


    state:
        SpatialSceneState;


    entitiesCount:
        number;


    intelligenceBinding:
        string;

}
