export type TemporalPhase =

    | "past"
    | "present"
    | "future";



export interface RealityTemporalState {


phase:TemporalPhase;


progress:number;


evolution:number;


}

