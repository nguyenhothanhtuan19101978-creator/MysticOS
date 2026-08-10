/**
 * MCK-SPACE-004.5
 *
 * Spatial Material Contract
 *
 * Responsibility:
 * Define spatial surface representation.
 *
 * Boundary:
 * Material describes appearance.
 * Renderer materializes surface.
 */


export type SpatialMaterialType =
    | "solid"
    | "metallic"
    | "transparent";



export interface SpatialMaterialColor {


    r:
        number;


    g:
        number;


    b:
        number;

}



export interface SpatialMaterialContract {


    materialId:
        string;



    type:
        SpatialMaterialType;



    color:
        SpatialMaterialColor;



    roughness:
        number;



    metallic:
        number;



    opacity:
        number;



    transparent:
        boolean;

}