export interface RealityAdaptiveContextState {


    realityId:string;


    memorySnapshots:number;


    awarenessTrend:
        | "STABLE"
        | "INCREASING"
        | "CHANGING";


    adaptiveLevel:number;


}
