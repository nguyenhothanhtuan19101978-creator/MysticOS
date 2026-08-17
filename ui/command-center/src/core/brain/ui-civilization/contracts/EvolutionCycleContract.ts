export interface EvolutionCycleContract {

 id:string;

 trigger:string;

 currentState:string;

 targetState:string;

 decision:
  | "WAIT"
  | "PROPOSE"
  | "EVOLVE";

}
