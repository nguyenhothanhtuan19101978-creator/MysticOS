export type RealityAwarenessStatus =

    | "SCANNING"
    | "OBSERVING"
    | "UNDERSTANDING"
    | "SYNCHRONIZED";


export interface RealityAwarenessState {

    status:RealityAwarenessStatus;

    realityNodes:number;

    spatialAwareness:number;

    perceptionLevel:number;

}



export const CurrentRealityAwareness:

RealityAwarenessState =

{

status:
"SYNCHRONIZED",

realityNodes:
64,

spatialAwareness:
97,

perceptionLevel:
96

};
