export type TempleAdaptiveResponse =

    | "IDLE"
    | "FOCUS"
    | "ACTIVE"
    | "SELECTED";



export interface TempleAdaptiveResponseState {

    surfaceId:string;

    response:TempleAdaptiveResponse;

    reason:string;

}
