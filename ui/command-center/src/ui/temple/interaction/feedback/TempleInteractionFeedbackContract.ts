export type TempleFeedbackState =

    | "IDLE"
    | "FOCUS"
    | "ACTIVE"
    | "SELECTED";



export interface TempleVisualFeedbackIntent {


    surfaceId:string;


    state:TempleFeedbackState;


    intensity:number;


    reason:string;


}
