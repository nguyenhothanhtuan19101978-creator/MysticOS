/**
 * MCK-SPACE-005.1
 *
 * Spatial Render Instance Contract
 *
 * Responsibility:
 * Define materialized spatial render object.
 *
 * Boundary:
 * Runtime creates representation.
 * Renderer creates visual output.
 */


export type SpatialRenderInstanceState =
    | "created"
    | "ready"
    | "failed";



export interface SpatialRenderInstanceContract {


    instanceId:
        string;



    compositionId:
        string;



    state:
        SpatialRenderInstanceState;



    entityCount:
        number;



    rendererReady:
        boolean;

}