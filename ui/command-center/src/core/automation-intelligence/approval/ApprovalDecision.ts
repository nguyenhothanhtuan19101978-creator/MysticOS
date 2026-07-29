export interface ApprovalDecision {


    decisionId:string;


    status:
        "approved"
        |
        "review"
        |
        "rejected";


    reason:string;


    confidence:number;


    timestamp:number;



}

