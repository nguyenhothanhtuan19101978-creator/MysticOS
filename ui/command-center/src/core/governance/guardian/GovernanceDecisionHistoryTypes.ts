export type GovernanceDecisionStage =

    | "DETECTED"
    | "REVIEWED"
    | "PROPOSED"
    | "APPROVED"
    | "REJECTED"
    | "APPLIED";



export interface GovernanceDecisionHistory {


    id:string;


    actor:string;


    stage:GovernanceDecisionStage;


    decision:string;


    evidenceIds:string[];


    timestamp:number;


}
