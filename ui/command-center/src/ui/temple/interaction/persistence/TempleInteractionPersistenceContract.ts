export type TemplePersistedState =

    | "IDLE"
    | "FOCUS"
    | "ACTIVE"
    | "SELECTED";



export interface TempleInteractionSnapshot {


    surfaceId:string;


    state:TemplePersistedState;


    context?:string;


    updatedAt:number;


}
