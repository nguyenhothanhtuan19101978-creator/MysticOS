export type TempleInteractionType =

    | "HOVER"

    | "FOCUS"

    | "ACTIVATE";



export interface TempleInteractionEvent {


    type:
        TempleInteractionType;


    timestamp:
        number;


}