export interface EvolutionRuntimeState {

 state:
 | "OBSERVING"
 | "ANALYZING"
 | "REVIEWING"
 | "EVOLVING";


lastAction:string;

}
