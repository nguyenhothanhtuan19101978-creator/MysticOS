export type SecurityResponseAction =


    | "LOG_ONLY"

    | "REQUEST_REVIEW"

    | "LIMIT_ACCESS"

    | "FREEZE_RESOURCE";




export interface SecurityResponsePlan {


    id:string;


    decisionId:string;


    action:SecurityResponseAction;


    reason:string;


    approved:boolean;


    createdAt:number;


}
