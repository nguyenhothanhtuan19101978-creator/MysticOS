export type TempleInteractionState =

    | "IDLE"
    | "FOCUS"
    | "ACTIVE"
    | "SELECTED";



export type TempleInteractionEvent =

    | "ENTER"
    | "LEAVE"
    | "OPEN"
    | "SELECT";



export interface TempleStateTransition {

    previous:
    TempleInteractionState;


    event:
    TempleInteractionEvent;


    current:
    TempleInteractionState;

}
