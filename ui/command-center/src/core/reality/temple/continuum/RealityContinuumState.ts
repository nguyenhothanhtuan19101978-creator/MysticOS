export type RealityContinuumAwarenessState =
    | "INITIALIZING"
    | "OBSERVING"
    | "EVOLVING"
    | "STABLE";


export interface RealityContinuumState {

    id:string;

    awareness:
        RealityContinuumAwarenessState;


    templeCycleCount:number;


    runtimeCycleCount:number;


    timestamp:number;

}
