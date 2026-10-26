export type TempleAdaptiveBehavior =

    | "FIRST_VISIT"
    | "RETURNING"
    | "FREQUENT"
    | "FOCUSED"
    | "RESET_REQUIRED";



export interface TempleAdaptiveDecision {


    surfaceId:string;


    behavior:

    TempleAdaptiveBehavior;


    confidence:number;


}
