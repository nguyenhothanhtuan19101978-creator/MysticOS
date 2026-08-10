/**
 * MCK-SPACE-004.4
 *
 * Spatial Lighting Contract
 *
 * Responsibility:
 * Define spatial illumination model.
 *
 * Boundary:
 * Lighting describes illumination.
 * Renderer materializes lighting.
 */


export type SpatialLightType =
    | "ambient"
    | "directional"
    | "point";



export interface SpatialLightColor {


    r:
        number;


    g:
        number;


    b:
        number;

}



export interface SpatialLightingContract {


    lightingId:
        string;



    type:
        SpatialLightType;



    intensity:
        number;



    color:
        SpatialLightColor;



    enabled:
        boolean;

}