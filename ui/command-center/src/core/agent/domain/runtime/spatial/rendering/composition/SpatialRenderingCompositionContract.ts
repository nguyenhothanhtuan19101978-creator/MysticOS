/**
 * MCK-SPACE-004.6
 *
 * Spatial Rendering Composition Contract
 *
 * Responsibility:
 * Define complete spatial rendering assembly.
 *
 * Boundary:
 * Composition assembles runtime elements.
 * Renderer materializes composition.
 */


import type {
    SpatialCameraContract
}
from "../camera/SpatialCameraContract";


import type {
    SpatialLightingContract
}
from "../lighting/SpatialLightingContract";


import type {
    SpatialMaterialContract
}
from "../material/SpatialMaterialContract";



export interface SpatialSceneReference {


    sceneId:
        string;



    entityCount:
        number;

}



export interface SpatialRenderingCompositionContract {


    compositionId:
        string;



    scene:
        SpatialSceneReference;



    camera:
        SpatialCameraContract;



    lighting:
        SpatialLightingContract;



    material:
        SpatialMaterialContract;



    state:
        "ready"
        | "invalid";

}