export type EvolutionStage =

    | "SEED"
    | "AWAKENING"
    | "EXPANDING"
    | "TRANSCENDENT";


export interface CivilizationEvolutionState {

    stage:EvolutionStage;

    evolutionLevel:number;

    activeRealm:string;

    nextEvolution:string;

}


export const CivilizationEvolutionState:

CivilizationEvolutionState =

{

stage:
"AWAKENING",

evolutionLevel:
65,

activeRealm:
"Living Civilization",

nextEvolution:
"Adaptive Realm Expansion"

};
