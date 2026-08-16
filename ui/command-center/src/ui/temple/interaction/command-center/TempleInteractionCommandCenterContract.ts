export type TempleInteractionCommand =

    | "OPEN"
    | "FOCUS"
    | "SELECT";



export interface TempleInteractionCommandRequest {

    surfaceId:string;

    command:TempleInteractionCommand;

}



export interface TempleInteractionCommandResult {

    surfaceId:string;

    state:string;

    accepted:boolean;

}
