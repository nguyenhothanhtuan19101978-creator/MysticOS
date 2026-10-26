export type TempleIntentMemoryType =

    | "CLICK"
    | "FOCUS"
    | "OPEN"
    | "SELECT"
    | "NAVIGATE"
    | "RESET";



export interface TempleIntentMemoryRecord {


    surfaceId:string;


    intent:
    TempleIntentMemoryType;


    timestamp:number;


}
