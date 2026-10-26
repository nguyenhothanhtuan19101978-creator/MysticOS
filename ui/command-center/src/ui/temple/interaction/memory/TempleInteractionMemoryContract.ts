export type TempleInteractionAction =

    | "OPEN"
    | "FOCUS"
    | "SELECT";



export interface TempleInteractionMemoryRecord {

    surfaceId:string;

    action:TempleInteractionAction;

    timestamp:number;

}
