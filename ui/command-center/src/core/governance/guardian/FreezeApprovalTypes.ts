export type FreezeApprovalDecision =

    | "APPROVE"
    | "REJECT";




export interface FreezeApprovalRequest {


    id:string;


    proposalId:string;


    reviewer:string;


    decision?:FreezeApprovalDecision;


    reason?:string;


    createdAt:number;


    decidedAt?:number;


}
