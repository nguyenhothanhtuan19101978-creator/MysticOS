/**
 * MCK-SPACE-007.2
 *
 * Spatial Visual Entity Contract
 *
 * Defines visual representation
 * of runtime entities.
 */


export interface SpatialVector3 {


    x:
        number;


    y:
        number;


    z:
        number;

}



export type SpatialVisualEntityState =
    | "visible"
    | "hidden";



export interface SpatialVisualEntityContract {


    entityId:
        string;



    position:
        SpatialVector3;



    rotation:
        SpatialVector3;



    scale:
        SpatialVector3;



    state:
        SpatialVisualEntityState;



    interactive:
        boolean;

}
