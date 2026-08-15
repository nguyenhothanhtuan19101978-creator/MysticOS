export type OperationalAdaptiveProposalStatus =
    | "PROPOSED"
    | "REVIEW_REQUIRED";


export interface OperationalAdaptiveProposal {


    proposalId:string;


    routeId:string;


    adaptationType:string;


    proposedChange:string;


    confidence:number;


    reason:string;


    status:OperationalAdaptiveProposalStatus;


}
