/**
 * MCK-SPACE-007.4
 *
 * Spatial Rendering Context Contract
 *
 * Rendering boundary for future
 * 3D engine integration.
 */


export interface SpatialViewport {


    width:
        number;


    height:
        number;

}



export interface SpatialRenderingContextContract {


    contextId:
        string;



    sceneId:
        string;



    cameraId:
        string;



    viewport:
        SpatialViewport;



    state:
        "ready"
        |
        "inactive";



    renderEnabled:
        boolean;

}
