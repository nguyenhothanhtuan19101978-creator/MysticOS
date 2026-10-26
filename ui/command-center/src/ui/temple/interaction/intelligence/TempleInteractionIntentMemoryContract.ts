export type TempleInteractionIntent =

    | "EXPLORING"
    | "FOCUSING"
    | "ACTIVATING"
    | "IDLE";



export interface TempleIntentMemoryRecord {

    surfaceId:string;

    intent:TempleInteractionIntent;

    command:string;

    timestamp:number;

}
