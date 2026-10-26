export type TempleCommandTarget =

    | "TEMPLE"
    | "FOUNDER"
    | "INTELLIGENCE"
    | "COMMAND";



export type TempleCommandType =

    | "OPEN"
    | "FOCUS"
    | "SELECT"
    | "RESET";



export interface TempleInteractionCommand {


    source:string;


    target:TempleCommandTarget;


    type:TempleCommandType;


    payload?:unknown;


}
