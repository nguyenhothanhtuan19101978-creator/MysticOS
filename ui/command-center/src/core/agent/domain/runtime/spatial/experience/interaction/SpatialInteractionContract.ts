/**
 * MCK-SPACE-005.5
 *
 * Spatial Interaction Contract
 *
 * Defines founder interaction intent
 * inside spatial experience layer.
 */


export type SpatialInteractionType =
    | "select"
    | "focus"
    | "inspect";



export interface SpatialInteractionContract {


    interactionId:
        string;



    entityId:
        string;



    interactionType:
        SpatialInteractionType;



    source:
        "founder-command-center";



    processed:
        boolean;

}
