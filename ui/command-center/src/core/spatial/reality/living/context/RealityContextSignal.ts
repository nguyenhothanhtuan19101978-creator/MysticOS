export interface RealityContextSignal {


    signal:
        | "STABLE"
        | "TRANSITION"
        | "EVOLUTION";


    confidence:number;


    timestamp:number;


}
