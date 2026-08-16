export type TempleFeedbackState =

    | "RECEIVED"
    | "PROCESSING"
    | "RESPONDED"
    | "FAILED";



export interface TempleInteractionFeedback {


    surfaceId:string;


    state:

    TempleFeedbackState;


    message:string;


    timestamp:number;


}
