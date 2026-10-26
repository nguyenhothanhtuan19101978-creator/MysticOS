export type TempleUserIntent =

    | "CLICK"
    | "FOCUS"
    | "OPEN"
    | "SELECT"
    | "NAVIGATE"
    | "RESET"
    | "UNKNOWN";



export interface TempleInteractionIntent {


    intent:
    TempleUserIntent;


    source:
    string;


    confidence:
    number;


}
