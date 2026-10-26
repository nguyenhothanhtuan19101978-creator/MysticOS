export type TempleInteractionOrchestratorCommand =

    | "OPEN"
    | "FOCUS"
    | "SELECT";



export interface TempleInteractionOrchestratorRequest {

    surfaceId:string;

    command:
    TempleInteractionOrchestratorCommand;

}



export interface TempleInteractionOrchestratorResult {

    surfaceId:string;

    state:string;

    intent:string;

    synchronized:boolean;

    visualBound:boolean;

}
