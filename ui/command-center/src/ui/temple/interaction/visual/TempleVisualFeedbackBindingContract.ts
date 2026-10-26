export type TempleVisualInteractionState =

    | "IDLE"
    | "FOCUS"
    | "ACTIVE"
    | "SELECTED";



export interface TempleVisualFeedback {

    state:
    TempleVisualInteractionState;

    glow:string;

    border:string;

    crest:string;

}
