export type TempleInteractionEventType =

    | "FOCUS"
    | "OPEN"
    | "SELECT"
    | "RESET";



export interface TempleInteractionEvent {


    surfaceId:string;


    type:
    TempleInteractionEventType;


    payload?:unknown;


    timestamp:number;

}
