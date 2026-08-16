export type TempleVisualFeedbackState =

    | "IDLE"
    | "FOCUS"
    | "ACTIVE";



export interface TempleVisualFeedback {

    surfaceId:string;

    state:TempleVisualFeedbackState;

    glow:boolean;

}
