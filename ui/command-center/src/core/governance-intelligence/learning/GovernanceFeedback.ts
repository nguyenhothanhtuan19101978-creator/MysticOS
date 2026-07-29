export type FeedbackOutcome =

    | "SUCCESS"

    | "FAILED"

    | "IMPROVED";





export interface GovernanceFeedback {


    id:string;



    decisionId:string;



    recommendationId:string;



    outcome:

        FeedbackOutcome;



    comment:string;



    timestamp:number;



}

