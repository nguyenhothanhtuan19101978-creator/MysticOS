/**
 * MCK-SPACE-008.3
 *
 * Spatial Render Frame Contract
 */


export interface SpatialRenderFrameContract {


    frameId:
        string;



    sceneId:
        string;



    cameraId:
        string;



    contextId:
        string;



    nodeCount:
        number;



    state:
        "prepared"
        |
        "empty";

}
