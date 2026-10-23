export type FreezeProposalStatus =

    | "PROPOSED"
    | "UNDER_REVIEW"
    | "APPROVED"
    | "REJECTED"
    | "APPLIED";




export interface EmergencyFreezeProposal {


    id:string;


    target:string;


    reason:string;


    evidenceIds:string[];


    status:FreezeProposalStatus;


    createdAt:number;


    reviewedAt?:number;


}
