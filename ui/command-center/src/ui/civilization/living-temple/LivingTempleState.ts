export type TempleResponseStatus =

    | "DORMANT"
    | "OBSERVING"
    | "RESPONDING"
    | "AWAKENED";


export interface LivingTempleState {

    status:TempleResponseStatus;

    intelligenceSignal:number;

    lightResponse:number;

    motionResponse:number;

    atmosphereResponse:number;

}



export const CurrentLivingTempleState:

LivingTempleState =

{

status:
"RESPONDING",

intelligenceSignal:
98,

lightResponse:
94,

motionResponse:
91,

atmosphereResponse:
96

};
