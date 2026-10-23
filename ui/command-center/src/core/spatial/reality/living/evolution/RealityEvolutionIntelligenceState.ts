export interface RealityEvolutionIntelligenceState {


    realityId:string;


    memoryDepth:number;


    adaptiveLevel:number;


    evolutionState:
        | "STABLE"
        | "TRANSITION"
        | "EVOLVING";


    confidence:number;


}
