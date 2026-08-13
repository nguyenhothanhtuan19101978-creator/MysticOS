export interface RealityLivingEnvironmentState {


    realityId:string;


    memoryDepth:number;


    adaptiveLevel:number;


    evolutionSignal:
        | "STABLE"
        | "CHANGING"
        | "EVOLVING";


}
