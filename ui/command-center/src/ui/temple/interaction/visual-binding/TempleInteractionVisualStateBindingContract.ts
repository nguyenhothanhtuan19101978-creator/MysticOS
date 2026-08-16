export type TempleShellVisualState =

    | "IDLE"
    | "FOCUS"
    | "ACTIVE"
    | "ALERT";



export type TempleInteractionVisualState =

    | "IDLE"
    | "FOCUS"
    | "ACTIVE"
    | "SELECTED";



export interface TempleVisualBinding {


    interactionState:
    TempleInteractionVisualState;


    shellState:
    TempleShellVisualState;


}
