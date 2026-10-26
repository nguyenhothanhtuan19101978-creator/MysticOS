export type TempleInteractionSyncState =

    | "IDLE"
    | "FOCUS"
    | "ACTIVE"
    | "SELECTED";



export interface TempleInteractionStateSnapshot {

    surfaceId:string;

    state:TempleInteractionSyncState;

    updatedAt:number;

}
