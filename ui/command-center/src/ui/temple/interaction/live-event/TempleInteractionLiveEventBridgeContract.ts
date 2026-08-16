export type TempleLiveEventType =

    | "CLICK"
    | "FOCUS"
    | "SELECT"
    | "COMMAND"
    | "RESET";



export interface TempleLiveInteractionEvent {


    surfaceId:string;


    type:

    TempleLiveEventType;


    payload?:unknown;


    timestamp:number;


}
