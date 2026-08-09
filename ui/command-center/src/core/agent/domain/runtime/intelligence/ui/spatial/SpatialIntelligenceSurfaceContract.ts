/**
 * MCK-UI-004.1
 *
 * Spatial Intelligence Surface Contract
 *
 * Responsibility:
 * - Define read-only observation boundary
 *   between Spatial Intelligence and UI.
 *
 * Boundary:
 * Spatial domain reasons.
 * Surface observes.
 * UI renders.
 */


export type SpatialIntelligenceHealth =
    | "healthy"
    | "warning"
    | "critical";



export interface SpatialSceneObservation {


    sceneId:
        string;


    activeEntities:
        number;


    spatialContext:
        string;


}



export interface SpatialIntelligenceObservation {


    health:
        SpatialIntelligenceHealth;


    confidence:
        number;


    observation:
        string;


}



export interface SpatialIntelligenceSurfaceContract {


    getSceneObservation():
        SpatialSceneObservation;



    getIntelligenceObservation():
        SpatialIntelligenceObservation;


}
