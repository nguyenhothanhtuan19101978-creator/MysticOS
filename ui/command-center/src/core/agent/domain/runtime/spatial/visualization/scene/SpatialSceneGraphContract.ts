/**
 * MCK-SPACE-007.1
 *
 * Spatial Scene Graph Contract
 *
 * Foundation of 3D spatial hierarchy.
 */


export type SpatialSceneGraphNodeType =
    | "root"
    | "entity"
    | "system";



export interface SpatialSceneGraphNode {


    nodeId:
        string;



    type:
        SpatialSceneGraphNodeType;



    children:
        SpatialSceneGraphNode[];

}



export interface SpatialSceneGraphContract {


    sceneId:
        string;



    root:
        SpatialSceneGraphNode;



    nodeCount:
        number;



    state:
        "ready"
        |
        "empty";

}
