/**
 * MCK-SPACE-009.3
 *
 * Spatial Interaction Intent Contract
 */


export type SpatialGestureType =
    | "tap"
    | "drag"
    | "pinch"
    | "rotate"
    | "swipe";



export interface SpatialInteractionIntentContract {


    intentId:
        string;



    gesture:
        SpatialGestureType;



    targetEntityId:
        string;



    source:
        "touch"
        |
        "gesture";



    state:
        "received"
        |
        "processed";

}
