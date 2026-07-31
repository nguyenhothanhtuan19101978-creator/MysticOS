export type FreezeDecisionAction =

    | "APPROVED"
    | "REJECTED";




export interface FreezeDecisionHistory {


    id:string;


    proposalId:string;


    approvalId:string;


    reviewer:string;


    action:FreezeDecisionAction;


    reason:string;


    timestamp:number;


}
