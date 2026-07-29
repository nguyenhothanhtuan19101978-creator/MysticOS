export type GovernanceFeedbackType =

    | "POSITIVE"

    | "WARNING"

    | "NEGATIVE";




export interface GovernanceFeedback {


    id:string;


    decisionId:string;


    type:GovernanceFeedbackType;


    score:number;


    message:string;


    timestamp:number;


}

