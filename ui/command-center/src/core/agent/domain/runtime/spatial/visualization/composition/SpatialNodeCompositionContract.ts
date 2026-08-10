/**
 * MCK-SPACE-007.3
 *
 * Spatial Node Composition Contract
 *
 * Composition of scene node
 * and visual entity.
 */


export interface SpatialNodeCompositionContract {


    nodeId:
        string;



    entityId:
        string;



    sceneId:
        string;



    position:
    {
        x:number;
        y:number;
        z:number;
    };



    visible:
        boolean;



    state:
        "composed"
        |
        "empty";

}
