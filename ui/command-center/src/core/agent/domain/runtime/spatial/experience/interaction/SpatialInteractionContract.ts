export type SpatialInteractionType =
    | "focus"
    | "select"
    | "inspect";


export type SpatialInteractionState =
    | "ready"
    | "executing"
    | "completed";


export interface SpatialInteractionContract {

    interactionId:
        string;


    type:
        SpatialInteractionType;


    targetEntity:
        string;


    state:
        SpatialInteractionState;


    confidence:
        number;

}
