export type TempleHumanDecisionState =

    | "PENDING"
    | "CONFIRMED"
    | "REJECTED"
    | "EXPIRED";



export interface TempleHumanDecision {


    requestId:string;


    surfaceId:string;


    suggestion:string;


    state:

    TempleHumanDecisionState;


    timestamp:number;


}
