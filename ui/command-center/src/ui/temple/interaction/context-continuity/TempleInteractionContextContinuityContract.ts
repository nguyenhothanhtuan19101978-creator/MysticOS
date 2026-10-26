export type TempleContextState =

    | "ACTIVE"
    | "PAUSED"
    | "RESTORED";



export interface TempleInteractionContext {


    surfaceId:string;


    intent:string;


    state:TempleContextState;


    timestamp:number;


}
