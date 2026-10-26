export type TempleContextZone =

    | "TEMPLE"
    | "FOUNDER"
    | "COMMAND"
    | "INTELLIGENCE";


export type TempleContextActivity =

    | "VIEW"
    | "FOCUS"
    | "INTERACT";



export interface TempleInteractionContext {


    surfaceId:string;


    zone:TempleContextZone;


    activity:TempleContextActivity;


    timestamp:number;

}
