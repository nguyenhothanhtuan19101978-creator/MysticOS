export type TempleExperienceEvent =

    | "HOVER"
    | "FOCUS"
    | "CLICK"
    | "LEAVE";



export interface TempleExperienceState {

    surfaceId:string;

    event:TempleExperienceEvent;

    active:boolean;

}
