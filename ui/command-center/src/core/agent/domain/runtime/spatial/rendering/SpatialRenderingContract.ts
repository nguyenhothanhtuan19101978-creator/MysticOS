/**
 * MCK-SPACE-004.1
 *
 * Spatial Rendering Contract
 *
 * Responsibility:
 * Define rendering boundary.
 *
 * Boundary:
 * Spatial intelligence describes.
 * Rendering materializes.
 */


export type SpatialRenderMode =
    | "2d"
    | "hybrid"
    | "3d";



export type SpatialCameraMode =
    | "fixed"
    | "orbit"
    | "immersive";



export type SpatialLightingMode =
    | "flat"
    | "dynamic";



export interface SpatialRenderingContract {


    sceneId:
        string;



    renderMode:
        SpatialRenderMode;



    cameraMode:
        SpatialCameraMode;



    lightingMode:
        SpatialLightingMode;



    visibleEntities:
        number;

}
