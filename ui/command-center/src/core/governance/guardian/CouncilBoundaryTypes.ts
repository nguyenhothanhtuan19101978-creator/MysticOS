export type CouncilBoundaryAction =

    | "READ_POLICY"
    | "REQUEST_REVIEW"
    | "WRITE_EVIDENCE"
    | "CHANGE_AUTHORITY"
    | "CHANGE_MEMORY_RULE";



export type CouncilBoundaryDecision =

    | "ALLOW"
    | "REVIEW_REQUIRED"
    | "DENY";



export interface CouncilBoundaryCheck {


    actor:string;


    action:CouncilBoundaryAction;


    decision:CouncilBoundaryDecision;


    reason:string;


    timestamp:number;


}
