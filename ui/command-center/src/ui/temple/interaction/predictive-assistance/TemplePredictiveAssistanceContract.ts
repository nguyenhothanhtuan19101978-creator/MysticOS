export type TempleAssistanceSuggestion =

    | "OPEN_RELATED_SURFACE"
    | "CONTINUE_TASK"
    | "RESTORE_CONTEXT"
    | "WAIT_FOR_INPUT";



export interface TemplePredictiveAssistance {


    surfaceId:string;


    suggestion:

    TempleAssistanceSuggestion;


    confidence:number;


    timestamp:number;


}
