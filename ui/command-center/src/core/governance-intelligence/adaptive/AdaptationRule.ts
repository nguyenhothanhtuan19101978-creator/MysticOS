export type AdaptationAction =

    | "UPDATE_RULE"

    | "CREATE_RULE"

    | "REVIEW_RULE";





export interface AdaptationRule {


    id:string;



    condition:string;



    action:

        AdaptationAction;



    priority:number;



    timestamp:number;



}

