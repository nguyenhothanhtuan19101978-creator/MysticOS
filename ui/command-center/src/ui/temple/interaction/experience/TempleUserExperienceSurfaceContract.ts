export type TempleExperienceEvent =

    | "ENTER"
    | "CLICK"
    | "FOCUS"
    | "LEAVE";



export interface TempleExperienceRequest {

    surfaceId:string;

    event:TempleExperienceEvent;

}



export interface TempleExperienceResponse {

    accepted:boolean;

    state:string;

}
