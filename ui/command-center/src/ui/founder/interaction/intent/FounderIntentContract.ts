export type FounderIntentCommand =

    | "OPEN_FOUNDER"
    | "FOCUS_FOUNDER"
    | "SELECT_FOUNDER";



export interface FounderIntentRequest {

    founderId:string;

    command:FounderIntentCommand;

}
