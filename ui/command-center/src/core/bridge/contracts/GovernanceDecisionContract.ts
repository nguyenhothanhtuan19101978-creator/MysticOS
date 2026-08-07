export type GovernanceStatus =
    | "APPROVED"
    | "REJECTED"
    | "REVIEW";


export interface GovernanceDecisionContract {

    decisionId:string;

    status:GovernanceStatus;

    reason:string;

    evidenceRequired:boolean;

    createdAt:number;

}
