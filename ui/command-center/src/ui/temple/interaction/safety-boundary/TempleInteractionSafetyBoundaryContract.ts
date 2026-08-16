export type TempleSafetyDecision =

    | "REQUESTED"
    | "CHECKING"
    | "APPROVED"
    | "BLOCKED";



export interface TempleInteractionSafetyBoundary {


    requestId:string;


    surfaceId:string;


    decision:

    TempleSafetyDecision;


    reason:string;


    timestamp:number;


}
