export type EnvironmentAwarenessStatus =

    | "SLEEPING"
    | "LISTENING"
    | "RESPONDING"
    | "AWAKENED";


export interface EnvironmentAwarenessState {

    status:EnvironmentAwarenessStatus;

    intelligenceInput:number;

    atmosphereEnergy:number;

    spatialSensitivity:number;

}



export const CurrentEnvironmentAwareness:

EnvironmentAwarenessState =

{

status:
"RESPONDING",

intelligenceInput:
97,

atmosphereEnergy:
95,

spatialSensitivity:
92

};
